// Servidor local: genera el sitio y atiende dist/ y /api/subscribe como en Vercel.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import '../build.mjs';
import { POST } from '../api/subscribe.js';

const root = new URL('../dist/', import.meta.url).pathname;
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.webp': 'image/webp', '.xml': 'application/xml', '.txt': 'text/plain' };
const port = Number(process.env.PORT || 4321);
const { headers: rules } = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url)));
const common = Object.fromEntries(rules[0].headers.map((h) => [h.key, h.value]));

createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${port}`);
  if (url.pathname === '/api/subscribe' && req.method === 'POST') {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const out = await POST(new Request(url, { method: 'POST', headers: req.headers, body: Buffer.concat(chunks) }));
    res.writeHead(out.status, Object.fromEntries(out.headers)).end(await out.text());
    return;
  }
  const path = normalize(decodeURIComponent(url.pathname)).replace(/^\/+|\/+$/g, '');
  for (const file of [path || 'index.html', `${path}.html`, `${path}/index.html`]) {
    if (!extname(file)) continue;
    try {
      const data = await readFile(join(root, file));
      res.writeHead(200, { ...common, 'content-type': TYPES[extname(file)] || 'application/octet-stream' }).end(data);
      return;
    } catch { /* siguiente candidato */ }
  }
  res.writeHead(404, { ...common, 'content-type': TYPES['.html'] }).end(await readFile(join(root, '404.html')));
}).listen(port, () => console.log(`http://localhost:${port}`));
