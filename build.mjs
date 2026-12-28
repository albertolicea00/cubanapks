import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { almendron, chismosas, styles as sceneStyles, tendedera } from './escenas/index.mjs';
import site from './data/site.mjs';
import { appPrivacy, appTerms, sitePrivacy, siteTerms } from './data/legal.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const dist = join(root, 'dist');
const apps = JSON.parse(await readFile(join(root, 'data/apps.json'), 'utf8'));
const { clarity } = site;

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const fold = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const icon = (name, cls = '') => `<svg class="icon ${cls}" aria-hidden="true"><use href="/icons.svg#${name}"/></svg>`;
// Icono de cada app: static/iconos/webp/<slug>.webp. El original está en static/iconos/svg.
const appIcon = (app, cls = '') => `<img class="app-icon ${cls}" src="/iconos/webp/${app.slug}.webp" alt="" width="${cls ? 80 : 48}" height="${cls ? 80 : 48}"${cls ? '' : ' loading="lazy"'} decoding="async">`;
const price = (app) => (app.freeFor ? `Gratis o ${app.price} CUP` : app.price ? `${app.price} CUP` : 'Gratis');
const internet = (app) => app.internet || [app.online && `Opcional, para ${app.online.purpose}`, app.price && (app.online ? 'también para la licencia' : 'Solo para la licencia')].filter(Boolean).join('; ') || 'No necesita';
const available = (app) => app.status === 'available';
const pending = (app) => app.status === 'pending';
const status = (app) => (available(app) ? 'Disponible en Apklis' : pending(app) ? 'Pendiente' : 'Próximamente');
const statusTag = (app) => `<span class="status${available(app) ? ' is-live' : pending(app) ? ' is-pending' : ''}">${status(app)}</span>`;
const accent = (app) => `style="--accent:${app.accent}"`;
const legalUrl = (app, kind) => app.legal?.[kind] || `/apps/${app.slug}/${kind}`;
const store = (app) => `https://www.apklis.cu/application/${app.package}`;

await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });
await cp(join(root, 'static'), dist, { recursive: true });

// Capturas de cada app: static/capturas/<slug>/1.webp, 2.webp… Sin carpeta, la sección no sale.
// Las de .workspace/capturas son de prueba: solo se ven en local, porque Git ignora esa carpeta.
const shots = {};
for (const base of ['.workspace', 'static']) {
  for (const { slug } of apps) {
    const from = join(root, base, 'capturas', slug);
    const files = (await readdir(from).catch(() => [])).filter((f) => /\.(webp|png|jpe?g)$/i.test(f));
    if (!files.length) continue;
    shots[slug] = files.sort((a, b) => a.localeCompare(b, 'es', { numeric: true })).map((f) => `/capturas/${slug}/${encodeURIComponent(f)}`);
    if (base === '.workspace') await cp(from, join(dist, 'capturas', slug), { recursive: true });
  }
}

const assets = {};
for (const file of ['styles.css', 'app.js']) {
  const text = await readFile(join(root, 'src', file), 'utf8') + (file === 'styles.css' ? sceneStyles : '');
  assets[file] = `/${file}?v=${createHash('sha256').update(text).digest('hex').slice(0, 8)}`;
  await writeFile(join(dist, file), text);
}

const brand = `<a class="brand" href="/"><span class="brand-name">${site.name} <small>by <b>@${site.owner}</b></small></span></a>`;
const pages = [];
async function page(path, { title, description, body, analytics = true, index = true, attrs = '' }) {
  const url = site.url + (path === '/' ? '' : path);
  const html = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${index ? `<link rel="canonical" href="${url}">` : '<meta name="robots" content="noindex">'}
<meta name="theme-color" content="#000000">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/afacad-flux.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${assets['styles.css']}">
<script src="${assets['app.js']}" defer></script>
</head>
<body${analytics && clarity ? ` data-clarity="${clarity}" data-host="${new URL(site.url).host}"` : ''} ${attrs}>
<a class="skip" href="#contenido">Saltar al contenido</a>
<header class="top"><div class="wrap">
${brand}
<nav aria-label="Principal"><a class="nav-link" href="#redes">${icon('campaign')}Redes</a>
<a class="nav-link" href="/ideas" ${path === '/ideas' ? 'aria-current="page"' : ''}>${icon('lightbulb')}Tu idea</a>
${site.newsletter ? `<a class="nav-link" href="#boletin">${icon('mail')}Boletín</a>` : ''}
<a class="nav-link" href="/#buscador">${icon('search')}Buscar</a></nav>
</div></header>
<main id="contenido" class="wrap">
${body}
</main>
<section class="band follow" id="redes" aria-labelledby="redes-titulo"><div class="wrap">
<h2 id="redes-titulo">Entérate en las redes sociales</h2><p>Hay más de 100 apps en camino. Mira cómo van saliendo.</p>
<nav class="social" aria-label="Redes sociales">${site.social.filter((s) => s.url).map((s) => `<a class="is-${s.icon}" href="${s.url}" target="_blank" rel="noopener">${icon(s.icon)}${s.name}</a>`).join('')}</nav>
${chismosas}
</div></section>
${site.newsletter ? `<section class="band" id="boletin" aria-labelledby="boletin-titulo"><div class="wrap newsletter">
<div><h2 id="boletin-titulo">Boletín de ${site.name}</h2><p>Apúntate para cuando empiece.</p></div>
${form({ id: 'correo-boletin' })}
</div></section>` : ''}
<nav class="rail" aria-label="Redes sociales, acceso rápido">${site.social.filter((s) => s.url).map((s) => `<a class="is-${s.icon}" href="${s.url}" target="_blank" rel="noopener" aria-label="${s.name}" title="${s.name}">${icon(s.icon)}</a>`).join('')}</nav>
<footer class="bottom"><div class="wrap foot">
${brand}
<p>${site.slogan}.</p>
<nav aria-label="Legal"><a href="/terminos">Términos y condiciones</a><a href="/privacidad">Privacidad</a></nav>
</div></footer>
</body>
</html>
`;
  const file = join(dist, path === '/' ? 'index.html' : `${path}.html`);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, html);
  if (index) pages.push(url);
}

const form = ({ app, id }) => `<form class="signup" data-signup data-clarity-mask="true" ${app ? `data-app="${app.slug}" data-name="${esc(app.name)}"` : ''} novalidate>
<div class="fields">
<label ${app ? '' : 'class="only-reader" '}for="${id}">Tu correo</label>
<div class="row"><input id="${id}" name="email" type="email" inputmode="email" autocomplete="email" placeholder="nombre@nauta.cu" aria-describedby="${id}-msg" required maxlength="254">
<button class="btn btn-main" type="submit">${app ? 'Unirme a la lista' : 'Apuntarme'}</button></div>
<p class="msg" id="${id}-msg" role="status"></p>
<div class="trap" aria-hidden="true"><label>No rellenes este campo<input name="website" tabindex="-1" autocomplete="off"></label></div>
${app && site.newsletter ? '<label class="check"><input type="checkbox" name="newsletter"> Apuntarme también al boletín general.</label>' : ''}
</div>
<div class="done" tabindex="-1" hidden>${icon('mark_email_read')}<div><strong class="title"></strong><p></p></div></div>
<noscript><p>Para apuntarte sin JavaScript, escribe a <a href="mailto:${site.email}">${site.email}</a>.</p></noscript>
</form>`;

const card = (app) => `<li data-card data-cat="${app.category}" data-text="${esc(fold([app.name, app.summary, app.category, ...app.does].join(' ')))}">
<a class="card" href="/apps/${app.slug}" ${accent(app)}>
${appIcon(app)}
<span class="card-text"><strong class="title">${esc(app.name)}</strong><span>${esc(app.summary)}</span></span>
<span class="card-foot"><span class="price">${price(app)}</span>${statusTag(app)}</span>
</a></li>`;

// Lo que se puede hacer con la app: descargarla, o esperar a que salga.
function action(app) {
  const web = app.web ? `<p class="links"><a href="${app.web}" rel="noopener">Visitar su web</a></p>` : '';
  const github = app.github ? `<a class="btn btn-github" href="${app.github}/releases/latest" rel="noopener">${icon('github')}Descargar de GitHub</a>` : '';
  const apart = app.separate ? 'La de Apklis y la de GitHub se instalan como dos apps distintas y no comparten tus datos.' : 'Actualízala siempre desde el mismo sitio. Para cambiar de uno a otro tendrías que desinstalarla y perderías sus datos.';
  const note = github ? `<p class="small">${apart}</p>` : '';
  if (available(app)) {
    const text = app.freeFor ? `Es gratis para ${app.freeFor}. La licencia para ${app.paidFor} se compra dentro de la app, una sola vez.`
      : app.price ? 'La licencia se compra dentro de la app, una sola vez.'
      : app.support ? 'Es gratis. Si quieres, puedes apoyar el proyecto desde la versión de Apklis; no desbloquea nada.' : 'Es gratis, sin anuncios ni compras.';
    return `<h2 id="accion">Ya está en Apklis</h2><p>${text}</p><a class="btn btn-apklis" href="${store(app)}" rel="noopener"><img src="/apklis.png" alt="" width="24" height="20">Ver en Apklis</a>${github}${web}${note}`;
  }
  if (pending(app)) {
    return `<h2 id="accion">Pendiente en Apklis</h2><p>Ya está lista y falta que salga en Apklis. ${github ? 'Mientras tanto, puedes descargarla de GitHub.' : 'Apúntate si te interesa. Por ahora no envío correos: cuando salga, lo verás en esta página.'}</p>${github || form({ app, id: 'correo' })}${web}${note}`;
  }
  return `<h2 id="accion">Lista de espera</h2><p>Apúntate si te interesa ${esc(app.name)}. Por ahora no envío correos: cuando salga, lo verás en esta página.</p>${form({ app, id: 'correo' })}`;
}

const many = `+100`;
const live = apps.filter(available).length;

await page('/', {
  title: `${site.name}: ${site.slogan}`,
  description: `${many} apps para resolver, casi todas sin internet. Gratis o de pago único en CUP. Busca la tuya y únete a su lista de espera.`,
  body: `<section class="hero">
${tendedera}
<div><h1>${many} apps cubanas para resolver</h1>
<p class="lead">Gratis o de pago único en CUP. Ligeras, para teléfonos modestos y casi todas sin internet.${live ? ' Algunas ya se pueden descargar; para las demás, únete a su lista de espera.' : ' Las estoy preparando: elige la tuya y únete a su lista de espera.'}</p></div>
<div class="search"><label class="only-reader" for="buscador">Encuentra lo que necesitas</label>
<div class="search-box">${icon('search')}<input id="buscador" type="search" placeholder="Billetes, medicinas, dominó…" autocomplete="off" enterkeyhint="search"></div></div>
<div class="chips" role="group" aria-label="Categorías">${site.categories.map((c) => `<button class="chip" type="button" data-chip="${c}" aria-pressed="false">${c}</button>`).join('')}</div>
</section>
<section aria-labelledby="estante">
<div class="only-reader"><h2 id="estante">Todas las apps</h2><p data-count role="status">${apps.length} apps</p></div>
<ul class="grid">${apps.map(card).join('\n')}</ul>
<div class="empty panel" data-empty hidden><div><h3>No encontramos nada<span data-query></span></h3><p>Prueba con otra palabra u otra categoría. Si esa app no existe, propónmela.</p><div class="empty-actions"><a class="btn btn-main" href="/ideas">${icon('lightbulb')}Proponer una idea</a><button class="btn" type="button" data-clear>Ver todas las apps</button></div></div></div>
<p class="more" data-more>¿No está la app que te hace falta? <a href="/ideas">${icon('lightbulb')}Cuéntame tu idea</a></p>
</section>`,
});

const list = (items, name) => `<ul class="marks marks-${name}">${items.map((t) => `<li>${icon(name)}<span>${esc(t)}</span></li>`).join('')}</ul>`;
for (const app of apps) {
  const related = [...apps.filter((a) => a !== app && a.category === app.category), ...apps.filter((a) => a.category !== app.category)];
  // Empieza después de la propia app para que no salgan siempre las mismas tres.
  const same = related.filter((a) => a.category === app.category).sort((a, b) => (a.slug < b.slug ? -1 : 1));
  const start = same.findIndex((a) => a.slug > app.slug);
  const three = (same.length >= 3 ? [...same.slice(Math.max(start, 0)), ...same] : related).slice(0, 3);
  const permissions = app.permissions?.join('. ') || 'Ninguno especial';
  await page(`/apps/${app.slug}`, {
    title: `${app.name}: app Android ${app.freeFor ? `gratis o por ${app.price} CUP` : app.price ? `por ${app.price} CUP` : 'gratis'} | ${site.name}`,
    description: `${app.summary} ${available(app) ? 'Disponible' : pending(app) ? 'Pendiente de salir' : 'Próximamente'} en Apklis.`,
    attrs: `class="app-page" ${accent(app)}`,
    body: `<p class="crumb"><a href="/">${icon('arrow_back')}Todas las apps</a></p>
<div class="detail"><div class="col">
<section class="app-head">${appIcon(app, 'big')}
<div><h1>${esc(app.name)}</h1><p class="lead">${esc(app.summary)}</p>
<p class="tags"><span class="price">${price(app)}</span>${statusTag(app)}</p></div></section>
${shots[app.slug] ? `<section class="shots" aria-labelledby="capturas"><h2 class="only-reader" id="capturas">Capturas de pantalla</h2>
<ul style="--n:${Math.min(shots[app.slug].length, 4)}">${shots[app.slug].map((src, i, all) => `<li${i > 3 ? ' hidden' : ''}><a href="${src}" data-shot><img src="${src}" alt="Captura ${i + 1} de ${esc(app.name)}" loading="lazy" decoding="async">${i === 3 && all.length > 4 ? `<span class="shot-more">+${all.length - 4}<span class="only-reader"> capturas más</span></span>` : ''}</a></li>`).join('')}</ul></section>` : ''}
<div class="about">
${available(app) || pending(app) ? '' : '<p class="note">Esto es lo previsto para la primera versión. Puede cambiar antes de publicarse.</p>'}
<section class="panel"><h2>Lo que hace</h2>${list(app.does, 'check')}</section>
<section class="panel"><h2>Lo que no hace</h2>${list(app.doesNot, 'close')}</section>
<section class="panel"><h2>Antes de usarla</h2><p>${esc(app.warning)}</p></section>
</div>
</div><div class="col">
<section class="panel action" aria-labelledby="accion">
${action(app)}
</section>
<div class="side">
<section class="panel"><h2>Datos de la app</h2>
<dl><div><dt>Android</dt><dd>${app.android || '8.0 o superior'}</dd></div><div><dt>Internet</dt><dd>${esc(internet(app))}</dd></div><div><dt>Permisos</dt><dd>${esc(permissions)}</dd></div><div><dt>Tus datos</dt><dd>${app.data ? esc(app.data) : app.online ? 'En tu teléfono, salvo lo que uses en línea' : 'Se quedan en tu teléfono'}</dd></div></dl>
<p class="links"><a href="${legalUrl(app, 'terminos')}">Términos</a><a href="${legalUrl(app, 'privacidad')}">Privacidad</a></p></section>
<section><h2>También te puede servir</h2><ul class="related">${three.map((a) => `<li><a href="/apps/${a.slug}" ${accent(a)}>${appIcon(a)}<span class="title">${esc(a.name)}</span><span class="price">${price(a)}</span></a></li>`).join('')}</ul></section>
</div></div></div>`,
  });
  if (app.legal) continue; // Sus textos legales están en su propia web.
  for (const [kind, label, doc] of [['privacidad', 'Privacidad', appPrivacy(app)], ['terminos', 'Términos de uso', appTerms(app)]]) {
    await page(`/apps/${app.slug}/${kind}`, {
      title: `${label} de ${app.name} | ${site.name}`,
      description: doc.summary,
      analytics: false,
      attrs: `class="app-page" ${accent(app)}`,
      body: legal({ doc, label, kind, base: `/apps/${app.slug}`, name: app.name, back: [`/apps/${app.slug}`, `Volver a ${app.name}`], mark: appIcon(app), draft: app.status === 'soon' }),
    });
  }
}

function legal({ doc, label, kind, base, name, back, mark = '', draft }) {
  const tab = (k, text) => `<a href="${base}/${k}" ${k === kind ? 'aria-current="page"' : ''}>${text}</a>`;
  const block = (b) => (Array.isArray(b) ? `<ul>${b.map((t) => `<li>${t}</li>`).join('')}</ul>` : `<p>${b}</p>`);
  return `<p class="crumb"><a href="${back[0]}">${icon('arrow_back')}${esc(back[1])}</a></p>
<div class="legal-head">${mark}<div><h1>${label} de ${esc(name)}</h1><p class="small">Actualizado el ${site.updated}${draft ? '. Se aplicará a la versión 1.0, todavía sin publicar.' : '.'}</p></div>
<nav class="tabs" aria-label="Documentos legales">${tab('privacidad', 'Privacidad')}${tab('terminos', 'Términos')}</nav></div>
<div class="legal"><nav class="panel toc" aria-label="Índice"><h2>Índice</h2><ol>${doc.sections.map(([t], i) => `<li><a href="#s${i + 1}">${t}</a></li>`).join('')}</ol></nav>
<article><div class="panel summary"><h2>En pocas palabras</h2><p>${doc.summary}</p></div>
${doc.sections.map(([t, blocks], i) => `<section id="s${i + 1}"><h2>${i + 1}. ${t}</h2>${blocks.map(block).join('')}</section>`).join('\n')}</article></div>`;
}

for (const [kind, label, doc] of [['privacidad', 'Privacidad', sitePrivacy], ['terminos', 'Términos', siteTerms]]) {
  await page(`/${kind}`, {
    title: `${label} | ${site.name}`, description: doc.summary, analytics: false,
    body: legal({ doc, label, kind, base: '', name: site.name, back: ['/', 'Todas las apps'] }),
  });
}

await page('/ideas', {
  title: `Propón una idea de app | ${site.name}`,
  description: 'Cuéntame qué app te hace falta o qué mejorarías de las que hay.',
  body: `<section class="ideas"><div><h1>¿Qué app te hace falta?</h1>
<p class="lead">Cuéntame tu idea o qué cambiarías de una app. Si resuelve algo del día a día en Cuba, mejor.</p></div>
<form class="panel" data-idea data-clarity-mask="true" novalidate>
<label for="idea">Tu idea</label>
<textarea id="idea" name="idea" rows="6" maxlength="1000" placeholder="Una app para…" aria-describedby="idea-msg"></textarea>
<p class="msg" id="idea-msg" role="status"></p>
<div class="idea-actions"><a class="btn btn-main" href="${site.telegram}" data-send="telegram" target="_blank" rel="noopener">${icon('send')}Enviar por Telegram</a>
<a class="btn" href="mailto:${site.email}" data-send="mail">${icon('mail')}Enviar por correo</a></div>
<p class="small">Se abre Telegram o tu correo con el mensaje escrito y lo envías tú. Esta web no guarda lo que escribes. <a href="/privacidad">Privacidad</a></p>
</form></section>`,
});

await page('/404', {
  title: `Página no encontrada | ${site.name}`, description: 'Esta página no existe.', index: false, analytics: false,
  body: `<section class="message">${almendron}<div><h1>Esta página no existe</h1><p class="lead">El enlace puede estar incompleto o la app cambió de dirección.</p><a class="btn btn-main" href="/">Ver todas las apps</a></div></section>`,
});

await writeFile(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((u) => `<url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`);
await writeFile(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${site.url}/sitemap.xml\n`);
console.log(`${pages.length} páginas en dist/`);
