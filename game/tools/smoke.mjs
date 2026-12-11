// Opens every level in both languages, starts it, and reports any error. node tools/smoke.mjs  (needs the dev server on 5199)
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
const require = createRequire(import.meta.url);
let pw;
try { pw = require('playwright'); } catch { pw = require(execSync('npm root -g').toString().trim() + '/playwright'); }
const b = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
let bad = 0, n = 0;
for (const lang of ['ar', 'en']) {
  const p = await b.newPage({ viewport: { width: +(process.env.W || 390), height: +(process.env.H || 844) } });
  const errs = [];
  p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  p.on('pageerror', (e) => errs.push(String(e)));
  await p.addInitScript((l) => localStorage.setItem('aljazari.v2', JSON.stringify({ lang: l, digits: l === 'ar' ? 'arab' : 'latn', sound: false })), lang);
  await p.goto('http://localhost:5199/');
  await p.waitForSelector('.home');
  const ids = await p.evaluate(() => [...document.querySelectorAll('.machine')].map((m, i) => [...m.querySelectorAll('.lv')].map((_, k) => `${i + 1}.${k + 1}`)).flat());
  for (const id of ids) {
    await p.goto('http://localhost:5199/#level:' + id);
    await p.reload();
    await p.waitForSelector('.level');
    await p.click('.brief .btn.primary');
    await p.click('.controls .btn.primary');
    await p.waitForTimeout(500);
    // texts that fell back to their key (a missing translation) show as bare identifiers
    const raw = await p.evaluate(() => [...document.querySelectorAll('.level h1, .goal, .legend span, .ctl label, .chip, .readouts span, .result')].map((e) => e.textContent).filter((x) => /^[a-z]+[A-Z0-9][A-Za-z0-9.]*$/.test(x.trim()) || /\{[a-z]\}/.test(x)));
    const over = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    n++;
    if (errs.length || raw.length || over > 0) { bad++; console.log(lang, id, 'ERR', errs.splice(0).slice(0, 2), raw, 'overflow', over); }
  }
  await p.goto('http://localhost:5199/');
  for (let m = 1; m <= 12; m++) { await p.goto('http://localhost:5199/#library:m' + m); await p.reload(); await p.waitForSelector('.library, section'); if (errs.length) { bad++; console.log(lang, 'library', m, errs.splice(0)); } }
  await p.close();
}
console.log(`opened ${n} level screens, ${bad} with problems`);
await b.close();
