import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import '../build.mjs';

const dist = new URL('../dist/', import.meta.url).pathname;
const apps = JSON.parse(readFileSync(new URL('../data/apps.json', import.meta.url)));
const files = readdirSync(dist, { recursive: true }).filter((f) => f.endsWith('.html'));
const read = (f) => readFileSync(dist + f, 'utf8');

test('hay 110 apps y cada una tiene página, términos y privacidad', () => {
  assert.equal(apps.length, 110);
  for (const { slug } of apps) assert.ok(existsSync(`${dist}iconos/webp/${slug}.webp`) && existsSync(`${dist}iconos/svg/${slug}.svg`), slug);
  assert.equal(new Set(apps.map((a) => a.package)).size, 110);
  const home = read('index.html');
  for (const { slug, legal } of apps) {
    assert.ok(home.includes(`href="/apps/${slug}"`), slug);
    assert.ok(existsSync(`${dist}apps/${slug}.html`), slug);
    for (const kind of ['terminos', 'privacidad']) {
      if (legal) assert.ok(read(`apps/${slug}.html`).includes(`href="${legal[kind]}"`), slug);
      else assert.ok(existsSync(`${dist}apps/${slug}/${kind}.html`), slug);
    }
  }
});

test('las apps con función en línea no prometen que nada sale del teléfono', () => {
  for (const { slug, online } of apps.filter((a) => !a.github && !a.legal)) {
    const page = read(`apps/${slug}/privacidad.html`);
    assert.equal(/no recibimos lo que escribes|no tiene servidor propio|no envía tus datos a ninguna parte/.test(page), !online, slug);
  }
});

test('las publicadas y pendientes salen primero y enlazan solo a lo que existe', () => {
  assert.deepEqual(apps.slice(0, 6).map((a) => a.slug), ['qvacell', 'llama-con-99', 'doodleshooter', 'casero', '4gforce', 'sms-exporter']);
  for (const { slug, package: id, github, web, status } of apps) {
    const html = read(`apps/${slug}.html`);
    assert.equal(html.includes(`href="https://www.apklis.cu/application/${id}"`), status === 'available', slug);
    assert.ok( html.includes('/releases/latest"') === Boolean(github), slug);
    if (github) assert.ok(html.includes(`href="${github}/releases/latest"`), slug);
    if (web) assert.ok(html.includes(`href="${web}"`), slug);
  }
});

test('cada categoría tiene su botón en la portada', () => {
  const buttons = [...read('index.html').matchAll(/data-chip="([^"]+)"/g)].map(([, c]) => c);
  assert.deepEqual([...buttons].sort(), [...new Set(apps.map((a) => a.category))].sort());
});

test('todos los enlaces internos, anclas e iconos existen', () => {
  const icons = read('icons.svg');
  for (const file of files) {
    const html = read(file);
    assert.ok(!/undefined|\[object|NaN/.test(html), file);
    for (const [, href] of html.matchAll(/(?:href|src)="([/#][^"]*)"/g)) {
      const [path, hash] = href.split('?')[0].split('#');
      const target = path === '' ? file : path === '/' ? 'index.html' : [path.slice(1), `${path.slice(1)}.html`].find((f) => existsSync(dist + f) && /\.\w+$/.test(f));
      assert.ok(target && existsSync(dist + target), `${file}: ${href}`);
      if (hash) assert.ok((target === 'icons.svg' ? icons : read(target)).includes(`id="${hash}"`), `${file}: ${href}`);
    }
  }
});
