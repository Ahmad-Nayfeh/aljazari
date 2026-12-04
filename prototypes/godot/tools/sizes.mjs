// Per-file raw / gzip-9 / brotli-11 sizes of the web export; writes <file>.br for the server.
// usage: node tools/sizes.mjs [dir] > sizes.json
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
const dir = path.resolve(process.argv[2] || 'build/web');
const rows = [];
for (const name of fs.readdirSync(dir).sort()) {
  if (name.endsWith('.br')) continue;
  const buf = fs.readFileSync(path.join(dir, name));
  const gz = zlib.gzipSync(buf, { level: 9 }).length;
  const brBuf = zlib.brotliCompressSync(buf, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 11, [zlib.constants.BROTLI_PARAM_LGWIN]: 24, [zlib.constants.BROTLI_PARAM_SIZE_HINT]: buf.length } });
  if (!name.endsWith('.png')) fs.writeFileSync(path.join(dir, name + '.br'), brBuf);
  rows.push({ file: name, raw: buf.length, gzip9: gz, brotli11: brBuf.length });
}
const tot = rows.reduce((a, r) => ({ raw: a.raw + r.raw, gzip9: a.gzip9 + r.gzip9, brotli11: a.brotli11 + r.brotli11 }), { raw: 0, gzip9: 0, brotli11: 0 });
console.log(JSON.stringify({ dir: 'build/web', files: rows, total: tot }, null, 2));
