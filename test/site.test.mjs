import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import '../build.mjs';

const dist = new URL('../dist/', import.meta.url).pathname;
const apps = JSON.parse(readFileSync(new URL('../data/apps.json', import.meta.url)));
const files = readdirSync(dist, { recursive: true }).filter((f) => f.endsWith('.html'));
const read = (f) => readFileSync(dist + f, 'utf8');

test('hay 60 apps y cada una tiene página, términos y privacidad', () => {
  assert.equal(apps.length, 60);
  assert.equal(new Set(apps.map((a) => a.package)).size, 60);
  const home = read('index.html');
  for (const { slug } of apps) {
    assert.ok(home.includes(`href="/apps/${slug}"`), slug);
    for (const f of [`apps/${slug}.html`, `apps/${slug}/terminos.html`, `apps/${slug}/privacidad.html`]) assert.ok(existsSync(dist + f), f);
  }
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
