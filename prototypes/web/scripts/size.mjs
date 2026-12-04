// Build size: raw / gzip-9 / brotli-11 per file and total. Usage: node scripts/size.mjs [dir] [out.json]
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
const dir = process.argv[2] ?? 'dist';
const rows = [];
(function walk(d) {
  for (const f of fs.readdirSync(d).sort()) {
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) walk(p);
    else {
      const b = fs.readFileSync(p);
      rows.push({ file: path.relative(dir, p), raw: b.length, gzip9: zlib.gzipSync(b, { level: 9 }).length,
        brotli11: zlib.brotliCompressSync(b, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 11, [zlib.constants.BROTLI_PARAM_SIZE_HINT]: b.length } }).length });
    }
  }
})(dir);
const total = rows.reduce((a, r) => ({ raw: a.raw + r.raw, gzip9: a.gzip9 + r.gzip9, brotli11: a.brotli11 + r.brotli11 }), { raw: 0, gzip9: 0, brotli11: 0 });
console.log('| File | raw | gzip-9 | brotli-11 |\n|---|---:|---:|---:|');
for (const r of rows) console.log(`| \`${r.file}\` | ${r.raw} | ${r.gzip9} | ${r.brotli11} |`);
console.log(`| **TOTAL** | **${total.raw}** | **${total.gzip9}** | **${total.brotli11}** |`);
if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify({ dir, rows, total }, null, 2) + '\n');
