import assert from 'node:assert/strict';
import { beforeEach, mock, test } from 'node:test';
import { POST } from '../api/subscribe.js';

let calls;
const send = (body, origin = 'https://cubanapks.test') => POST(new Request('https://cubanapks.test/api/subscribe', {
  method: 'POST', headers: { ...(origin && { origin }), host: 'cubanapks.test' }, body: typeof body === 'string' ? body : JSON.stringify(body),
}));
const result = async (response) => [response.status, (await response.json()).code];
const brevo = (get, post = () => Response.json({ id: 1 }, { status: 201 })) => {
  globalThis.fetch = async (url, init) => { calls.push([url, init]); return init.method === 'GET' ? get() : post(); };
};
const missing = () => Response.json({ code: 'document_not_found' }, { status: 404 });
const saved = () => JSON.parse(calls.at(-1)[1].body);

beforeEach(() => {
  calls = [];
  process.env.BREVO_API_KEY = 'clave-de-prueba'; // pragma: allowlist secret
  process.env.BREVO_LIST_ID = '17';
  brevo(missing);
  mock.method(console, 'error', () => {});
});

test('guarda la app en la lista 17 y el boletín solo si se pide', async () => {
  assert.deepEqual(await result(await send({ email: ' Ana@Nauta.cu ', app: 'mi-moto' })), [200, 'saved']);
  assert.deepEqual(calls.map(([url]) => new URL(url).host), ['api.brevo.com', 'api.brevo.com']);
  assert.deepEqual(saved(), { email: 'ana@nauta.cu', listIds: [17], attributes: { CUBANAPKS: '|mi-moto|' }, updateEnabled: true });
  await send({ email: 'ana@nauta.cu', app: 'mi-moto', newsletter: true });
  assert.equal(saved().attributes.CUBANAPKS, '|mi-moto|boletin|');
  await send({ email: 'ana@nauta.cu' });
  assert.equal(saved().attributes.CUBANAPKS, '|boletin|');
});

test('conserva las apps que la persona ya había elegido', async () => {
  brevo(() => Response.json({ attributes: { CUBANAPKS: '|el-fiado|mi-moto|' } }), () => new Response(null, { status: 204 }));
  assert.deepEqual(await result(await send({ email: 'ana@nauta.cu', app: 'colores' })), [200, 'saved']);
  assert.equal(saved().attributes.CUBANAPKS, '|el-fiado|mi-moto|colores|');
});

test('guarda la zona horaria válida e ignora la que falta o no lo es', async () => {
  await send({ email: 'ana@nauta.cu', app: 'mi-moto', timezone: 'America/Havana' });
  assert.deepEqual(saved().attributes, { CUBANAPKS: '|mi-moto|', CONTACT_TIMEZONE: 'America/Havana' });
  for (const timezone of [undefined, null, '', 5, {}, 'Cuba/NoExiste', '+05:00', 'x'.repeat(65)]) {
    assert.deepEqual(await result(await send({ email: 'ana@nauta.cu', app: 'mi-moto', timezone })), [200, 'saved']);
    assert.deepEqual(saved().attributes, { CUBANAPKS: '|mi-moto|' });
  }
});

test('rechaza entradas no válidas sin llamar a Brevo', async () => {
  for (const email of ['', 'ana', 'ana@nauta', 'a b@nauta.cu', null, {}]) assert.deepEqual(await result(await send({ email })), [400, 'email']);
  for (const app of ['no-existe', 'constructor', {}, 'mi-moto|x']) assert.deepEqual(await result(await send({ email: 'ana@nauta.cu', app })), [400, 'app']);
  for (const body of ['{', 'null', '5']) assert.deepEqual(await result(await send(body)), [400, 'body']);
  assert.deepEqual(await result(await send('x'.repeat(2001))), [413, 'size']);
  for (const origin of [null, 'null', 'https://otro.test']) assert.deepEqual(await result(await send({ email: 'ana@nauta.cu' }, origin)), [403, 'origin']);
  assert.deepEqual(await result(await send({ email: 'ana@nauta.cu', website: 'x' })), [200, 'saved']);
  assert.equal(calls.length, 0);
});

test('avisa si falta la clave o la lista, o si falla Brevo, sin registrar el correo', async () => {
  brevo(() => Response.json({ code: 'unauthorized' }, { status: 401 }));
  assert.deepEqual(await result(await send({ email: 'ana@nauta.cu' })), [502, 'provider']);
  assert.equal(calls.length, 1); // Sin saber qué había, no se sobrescribe.
  brevo(missing, () => Response.json({ code: 'invalid_parameter' }, { status: 400 }));
  assert.deepEqual(await result(await send({ email: 'ana@nauta.cu' })), [502, 'provider']);
  brevo(() => { throw new TypeError('sin red'); });
  assert.deepEqual(await result(await send({ email: 'ana@nauta.cu' })), [502, 'provider']);
  for (const id of ['', 'x', '0']) {
    process.env.BREVO_LIST_ID = id;
    assert.deepEqual(await result(await send({ email: 'ana@nauta.cu' })), [503, 'config']);
  }
  process.env.BREVO_LIST_ID = '17';
  delete process.env.BREVO_API_KEY;
  assert.deepEqual(await result(await send({ email: 'ana@nauta.cu' })), [503, 'config']);
  assert.ok(!JSON.stringify(console.error.mock.calls.map((c) => c.arguments)).includes('ana@'));
});
