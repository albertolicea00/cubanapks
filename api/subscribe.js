import { readFileSync } from 'node:fs';

const slugs = new Set(JSON.parse(readFileSync(new URL('../data/apps.json', import.meta.url))).map((a) => a.slug));
const EMAIL = /^[^\s@<>()[\]\\,;:"]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/i;
// Zona IANA, como America/Havana. Si falta o no es válida, se ignora: no impide apuntarse.
const zone = (value) => {
  if (typeof value !== 'string' || value.length > 64 || !/^[A-Z]/i.test(value)) return '';
  try { new Intl.DateTimeFormat('es', { timeZone: value }); return value; } catch { return ''; }
};
const reply = (status, code) => Response.json({ code }, { status, headers: { 'Cache-Control': 'no-store' } });

const brevo = (path, body) => fetch(`https://api.brevo.com/v3${path}`, {
  method: body ? 'POST' : 'GET',
  headers: { 'api-key': process.env.BREVO_API_KEY, 'content-type': 'application/json', accept: 'application/json' },
  body: body && JSON.stringify(body),
  signal: AbortSignal.timeout(8000),
});

export async function POST(request) {
  const { host } = new URL(request.url);
  const from = request.headers.get('origin');
  const forwarded = request.headers.get('x-forwarded-host') || request.headers.get('host') || host;
  if (!from || !URL.canParse(from) || new URL(from).host !== forwarded) return reply(403, 'origin');

  const text = await request.text();
  if (text.length > 2000) return reply(413, 'size');
  let body;
  try { body = JSON.parse(text); } catch { return reply(400, 'body'); }
  if (!body || typeof body !== 'object') return reply(400, 'body');

  // Campo trampa: una persona no lo ve. Al robot se le responde como si todo fuera bien.
  if (body.website) return reply(200, 'saved');

  const email = String(body.email || '').trim().toLowerCase();
  if (email.length > 254 || !EMAIL.test(email)) return reply(400, 'email');
  if (body.app && !slugs.has(body.app)) return reply(400, 'app');

  const list = Number(process.env.BREVO_LIST_ID);
  if (!process.env.BREVO_API_KEY || !Number.isInteger(list) || list < 1) {
    console.error('Falta BREVO_API_KEY o BREVO_LIST_ID');
    return reply(503, 'config');
  }

  try {
    // El campo CUBANAPKS acumula lo elegido: |mi-moto|boletin|
    const found = await brevo(`/contacts/${encodeURIComponent(email)}?identifierType=email_id`);
    if (!found.ok && found.status !== 404) return await failed(found);
    const before = found.ok ? (await found.json()).attributes?.CUBANAPKS || '' : '';
    const chosen = new Set(before.split('|').filter(Boolean));
    if (body.app) chosen.add(body.app);
    if (!body.app || body.newsletter === true) chosen.add('boletin');

    const timezone = zone(body.timezone);
    const saved = await brevo('/contacts', {
      email,
      listIds: [list],
      attributes: { CUBANAPKS: `|${[...chosen].join('|')}|`, ...(timezone && { CONTACT_TIMEZONE: timezone }) },
      updateEnabled: true,
    });
    return saved.ok ? reply(200, 'saved') : await failed(saved);
  } catch (error) {
    console.error('Brevo no respondió', error.name);
    return reply(502, 'provider');
  }
}

async function failed(response) {
  const { code } = await response.json().catch(() => ({}));
  console.error('Brevo respondió', response.status, code); // Sin el correo, a propósito.
  return reply(502, 'provider');
}
