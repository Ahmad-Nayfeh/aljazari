// Static server for build/web. Serves precompressed .br (brotli-11) when present and accepted.
// usage: node tools/serve.mjs [port] [dir]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
const port = +(process.argv[2] || 8792);
const root = path.resolve(process.argv[3] || 'build/web');
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.wasm': 'application/wasm', '.pck': 'application/octet-stream', '.png': 'image/png', '.json': 'application/json', '.svg': 'image/svg+xml' };
http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  const f = path.join(root, p);
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end('nf'); return; }
  const h = { 'Content-Type': mime[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' };
  let file = f;
  if (/\bbr\b/.test(req.headers['accept-encoding'] || '') && fs.existsSync(f + '.br') && !process.env.NO_BR) { file = f + '.br'; h['Content-Encoding'] = 'br'; h['Vary'] = 'Accept-Encoding'; }
  h['Content-Length'] = fs.statSync(file).size;
  res.writeHead(200, h);
  fs.createReadStream(file).pipe(res);
}).listen(port, '127.0.0.1', () => console.log('serving', root, 'on', port));
