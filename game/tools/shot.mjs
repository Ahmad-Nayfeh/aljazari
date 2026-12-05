// node tools/shot.mjs <url-query> <out.png> [waitMs] [width] [height]
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
const require = createRequire(import.meta.url);
let pw;
try { pw = require('playwright'); } catch { pw = require(execSync('npm root -g').toString().trim() + '/playwright'); }
const { chromium } = pw;
const [query = '', out = 'shot.png', wait = '1500', w = '415', h = '923'] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +(process.env.DSF || 1) });
const errs = [];
p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
p.on('pageerror', (e) => errs.push(String(e)));
await p.goto('http://localhost:5199/' + query);
await p.waitForTimeout(+wait);
await p.screenshot({ path: out });
if (errs.length) console.log('ERRORS:', errs.slice(0, 5).join('\n'));
await b.close();
