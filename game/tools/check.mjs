// Release checks on the built app: node tools/check.mjs  (needs `npm run build`; starts its own preview server)
import { createRequire } from 'node:module';
import { execSync, spawn } from 'node:child_process';
const require = createRequire(import.meta.url);
let pw;
try { pw = require('playwright'); } catch { pw = require(execSync('npm root -g').toString().trim() + '/playwright'); }
const srv = spawn('npx', ['vite', 'preview', '--port', '5198', '--strictPort'], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 2500));
const b = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
  const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2 });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(String(e)));
  const t0 = Date.now();
  await p.goto('http://localhost:5198/');
  await p.waitForSelector('.home');
  console.log('cold start to home (ms):', Date.now() - t0);
  // offline after first visit
  await p.evaluate(() => navigator.serviceWorker.ready);
  await p.waitForTimeout(1500);
  await ctx.setOffline(true);
  await p.reload();
  await p.waitForSelector('.home', { timeout: 8000 });
  await p.evaluate(() => { location.hash = '#level:1.1'; location.reload(); });
  await p.waitForSelector('.level', { timeout: 8000 });
  console.log('offline reload: home and level load: OK');
  // frame budget at 4x CPU throttle while the boat fills and founders
  const cdp = await ctx.newCDPSession(p);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await p.evaluate(() => {
    const d = (window.__ft = []);
    const raf = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (cb) => raf((t) => { const a = performance.now(); cb(t); d.push(performance.now() - a); });
  });
  await p.click('.brief .btn.primary');
  await p.click('.controls .btn.primary');
  await p.waitForTimeout(6000);
  const ft = (await p.evaluate(() => window.__ft)).slice(10).sort((x, y) => x - y);
  const q = (f) => ft[Math.floor(ft.length * f)].toFixed(2);
  console.log(`frame script time at 4x throttle, software GL: n=${ft.length} median=${q(0.5)} p95=${q(0.95)} max=${ft[ft.length - 1].toFixed(2)} ms`);
  if (errs.length) console.log('PAGE ERRORS:', errs.join('\n'));
} finally { await b.close(); srv.kill(); }
