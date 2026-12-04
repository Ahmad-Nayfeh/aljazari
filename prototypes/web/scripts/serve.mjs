// Minimal static server for measurements: serves dist/ under a sub-path (default /aljazari/),
// with precompressed brotli (.br built in memory at start, quality 11) when the client accepts it.
// sw.js and index.html are served with Cache-Control: no-cache, hashed assets immutable.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png' };

export function startServer({ dir = path.join(root, 'dist'), prefix = '/aljazari/', port = 0 } = {}) {
  const cache = new Map();
  (function walk(d) {
    for (const f of fs.readdirSync(d)) {
      const p = path.join(d, f);
      if (fs.statSync(p).isDirectory()) walk(p);
      else {
        const raw = fs.readFileSync(p);
        const ext = path.extname(p);
        const br = ext === '.woff2' || ext === '.png' ? null
          : zlib.brotliCompressSync(raw, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 11 } });
        cache.set('/' + path.relative(dir, p).split(path.sep).join('/'), { raw, br, type: TYPES[ext] ?? 'application/octet-stream' });
      }
    }
  })(dir);
  const log = [];
  const server = http.createServer((req, res) => {
    let u = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (!u.startsWith(prefix)) { res.writeHead(404); res.end('outside prefix'); return; }
    u = '/' + u.slice(prefix.length);
    if (u === '/') u = '/index.html';
    const e = cache.get(u);
    if (!e) { res.writeHead(404); res.end('not found'); log.push({ url: u, status: 404, bytes: 0 }); return; }
    const useBr = e.br && /\bbr\b/.test(req.headers['accept-encoding'] ?? '');
    const body = useBr ? e.br : e.raw;
    const h = { 'Content-Type': e.type, 'Content-Length': body.length, 'Cache-Control': u === '/index.html' || u === '/sw.js' ? 'no-cache' : 'public, max-age=31536000, immutable' };
    if (useBr) h['Content-Encoding'] = 'br';
    res.writeHead(200, h);
    res.end(body);
    log.push({ url: u, status: 200, bytes: body.length });
  });
  return new Promise((resolve) => server.listen(port, '127.0.0.1', () => resolve({ server, log, url: `http://127.0.0.1:${server.address().port}${prefix}` })));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const s = await startServer({ port: Number(process.env.PORT ?? 4173) });
  console.log('serving', s.url);
}
