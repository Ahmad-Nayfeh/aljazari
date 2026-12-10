// Plays a level through the real UI. node tools/play.mjs <level> <chipText|-> <out.png> [shotAt: sim seconds before end | 'end' | 'card']
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
const require = createRequire(import.meta.url);
let pw;
try { pw = require('playwright'); } catch { pw = require(execSync('npm root -g').toString().trim() + '/playwright'); }
const [level = '1.1', chip = '-', out = 'play.png', when = 'card', lang = 'en'] = process.argv.slice(2);
const b = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 415, height: 923 }, deviceScaleFactor: +(process.env.DSF || 1) });
const errs = [];
p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
p.on('pageerror', (e) => errs.push(String(e)));
await p.addInitScript((l) => { if (!localStorage.getItem('aljazari.v2')) localStorage.setItem('aljazari.v2', JSON.stringify({ lang: l, digits: 'latn', sound: false })); }, lang);
await p.goto('http://localhost:5199/#level:' + level);
await p.waitForSelector('.level');
await p.click('.brief .btn.primary');
if (chip !== '-') for (const c of chip.split(',')) { const m = /^(\d):(.*)$/.exec(c); await p.click(m ? `.ctl:nth-child(${m[1]}) .chip:text-is("${m[2]}")` : `.chip:text-is("${c}")`); } // "2:text" = the chip in the second row
await p.click('.controls .btn:not(.primary)'); // skip to the event
const t0 = Date.now();
const again = setInterval(() => { p.click('.controls .btn:not(.primary)').catch(() => undefined); }, 2500);
if (when === 'card') await p.waitForSelector('.card:not([hidden])', { timeout: 400000 });
else if (when === 'end') await p.waitForFunction(() => { const x = document.querySelector('.result')?.textContent; return x && !x.includes('⏭'); }, null, { timeout: 400000 });
else await p.waitForTimeout(+when);
clearInterval(again);
console.log('wall s:', ((Date.now() - t0) / 1000).toFixed(1), '| time:', await p.textContent('.readouts b'), '| result:', await p.textContent('.result'));
await p.screenshot({ path: out });
if (errs.length) console.log('ERRORS:', errs.slice(0, 5).join('\n'));
await b.close();
