// Screenshots at 415x923 DPR 2.6. usage: node tools/shot.mjs [waitMs] [suffix]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'); // global install, resolved via NODE_PATH
const wait = +(process.argv[2] || 9000), suf = process.argv[3] || '';
const url = process.env.URL || 'http://127.0.0.1:8792/index.html';
const browser = await chromium.launch({ args: (process.env.CHROME_ARGS || '').split(' ').filter(Boolean) });
const ctx = await browser.newContext({ viewport: { width: 415, height: 923 }, deviceScaleFactor: 2.6, locale: 'ar' });
const page = await ctx.newPage();
page.on('console', m => console.log('[console]', m.text().slice(0, 300)));
page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.goto(url);
await page.waitForFunction(() => window.__firstFrame > 0, null, { timeout: 60000 });
await page.waitForTimeout(wait);
await page.screenshot({ path: `screens/full${suf}.png` });
await page.screenshot({ path: `screens/labels${suf}.png`, clip: { x: 150, y: 20, width: 265, height: 210 } });
await page.screenshot({ path: `screens/title${suf}.png`, clip: { x: 40, y: 24, width: 335, height: 80 } });
await page.screenshot({ path: `screens/labels_small${suf}.png`, clip: { x: 215, y: 350, width: 200, height: 470 } });
console.log(await page.evaluate(() => { const c = document.querySelector('canvas'); return JSON.stringify({ w: c.width, h: c.height, dpr: devicePixelRatio, title: document.title, step: window.__firstFrameStep, ff: window.__firstFrame }); }));
await browser.close();
