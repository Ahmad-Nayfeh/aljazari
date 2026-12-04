// Arabic rendering screenshots at DPR 2.6. Output: screens/*.png
import { chromium, VIEWPORT, DPR } from './pw.mjs';
import { startServer } from './serve.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const out = path.join(path.dirname(path.dirname(fileURLToPath(import.meta.url))), 'screens');
const { server, url } = await startServer();
const browser = await chromium.launch();
const shots = [
  ['scene-start', '?sw=0', 600],
  ['scene-step1900', '?sw=0&warp=1900', 600],
  ['scene-step7000', '?sw=0&warp=7000', 600],
  ['scene-font-fail-guarded', '?sw=0&warp=1900&font=fail', 600],
  // the two below get the font files delayed by 1500 ms (page.route) to make the race visible
  ['scene-font-slow-guarded', '?sw=0&warp=5200', 600, 1500],
  ['scene-font-slow-noguard', '?sw=0&warp=5200&font=noguard', 4000, 1500],
];
const result = {};
for (const [name, qs, wait, fontDelay] of shots) {
  const ctx = await browser.newContext({ viewport: VIEWPORT, deviceScaleFactor: DPR, locale: 'ar' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  if (fontDelay) await page.route('**/*.woff2', async (route) => { await new Promise((r) => setTimeout(r, fontDelay)); await route.continue(); });
  await page.goto(url + qs);
  await page.waitForFunction(() => window.__firstFrame > 0, null, { timeout: 20000 });
  const firstFrameMs = await page.evaluate(() => window.__firstFrame);
  await page.waitForTimeout(wait);
  await page.screenshot({ path: path.join(out, name + '.png') });
  // label region: tank A top + read-out, and the DOM title
  await page.screenshot({ path: path.join(out, name + '-labels.png'), clip: { x: 20, y: 0, width: 375, height: 330 } });
  result[name] = { firstFrameMs: Math.round(firstFrameMs), info: await page.evaluate(() => window.__info), fontAttr: await page.evaluate(() => document.documentElement.dataset.font), errors };
  await ctx.close();
}
// DOM reference: the same strings as plain DOM text in the same font, for visual comparison
{
  const ctx = await browser.newContext({ viewport: VIEWPORT, deviceScaleFactor: DPR, locale: 'ar' });
  const page = await ctx.newPage();
  await page.goto(url + '?sw=0');
  await page.waitForFunction(() => window.__firstFrame > 0);
  await page.evaluate(() => {
    const d = document.createElement('div');
    d.id = 'ref';
    d.dir = 'rtl';
    d.style.cssText = 'position:fixed;inset:0;background:#E3CFA8;z-index:9;padding:20px;color:#4a2c17;font-family:Amiri,serif';
    d.innerHTML = '<p style="font:700 22px Amiri">خزّان الماء</p><p style="font:400 20px Amiri">المنسوب: ٤٨٫٤ سم</p><p style="font:400 18px Amiri">الأسطوانة</p>';
    document.body.appendChild(d);
  });
  await page.screenshot({ path: path.join(out, 'dom-reference.png'), clip: { x: 150, y: 0, width: 265, height: 180 } });
  await ctx.close();
}
await browser.close();
server.close();
console.log(JSON.stringify(result, null, 2));
