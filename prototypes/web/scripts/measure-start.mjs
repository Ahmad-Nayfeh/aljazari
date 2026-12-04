// Cold start and warm/offline start (7.5 #2 and #6).
// Fresh context each repetition; CDP: CPU 4x, network 10 Mbit/s down, 5 Mbit/s up, 40 ms latency.
// Server sends precompressed brotli. Metric: performance.mark('first-interactive-frame').startTime
// (ms since navigation start), emitted after the first rendered frame with the sim loop running.
import { chromium, VIEWPORT, DPR, median } from './pw.mjs';
import { startServer } from './serve.mjs';
import fs from 'node:fs';
const REPS = 5;
const { server, url, log } = await startServer();
const browser = await chromium.launch();
const mark = (page) => page.evaluate(() => performance.getEntriesByName('first-interactive-frame')[0].startTime);
const cold = [], warm = [], coldBytes = [], detail = [];
for (let i = 0; i < REPS; i++) {
  const ctx = await browser.newContext({ viewport: VIEWPORT, deviceScaleFactor: DPR });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 40, downloadThroughput: (10e6 / 8), uploadThroughput: (5e6 / 8) });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  log.length = 0;
  await page.goto(url, { waitUntil: 'commit' });
  await page.waitForFunction(() => performance.getEntriesByName('first-interactive-frame').length > 0, null, { timeout: 60000 });
  const c = await mark(page);
  const nav = await page.evaluate(() => { const n = performance.getEntriesByType('navigation')[0]; return { responseEnd: n.responseEnd, dcl: n.domContentLoadedEventEnd }; });
  const bytesToFirstFrame = log.reduce((a, r) => a + r.bytes, 0);
  // wait for the service worker to be active and controlling, and precache complete
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.waitForFunction(async () => { const ks = await caches.keys(); for (const k of ks) { if ((await (await caches.open(k)).keys()).length >= 8) return true; } return false; }, null, { timeout: 60000 });
  await page.waitForTimeout(500);
  const precacheBytes = log.reduce((a, r) => a + r.bytes, 0);
  // warm + offline: no network at all, reload
  await ctx.setOffline(true);
  await cdp.send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
  const before = log.length;
  await page.reload({ waitUntil: 'commit' });
  await page.waitForFunction(() => performance.getEntriesByName('first-interactive-frame').length > 0, null, { timeout: 60000 });
  const wv = await mark(page);
  const controlled = await page.evaluate(() => !!navigator.serviceWorker.controller);
  const step = await page.evaluate(() => new Promise((r) => setTimeout(() => r(window.__step), 500)));
  cold.push(c); warm.push(wv); coldBytes.push(bytesToFirstFrame);
  detail.push({ rep: i + 1, cold_ms: +c.toFixed(1), responseEnd_ms: +nav.responseEnd.toFixed(1), bytes_before_first_frame: bytesToFirstFrame, bytes_incl_precache: precacheBytes, warm_offline_ms: +wv.toFixed(1), sw_controlled: controlled, server_requests_during_offline_reload: log.length - before, sim_running_after_reload: step > 0 });
  console.log(detail.at(-1));
  await ctx.close();
}
await browser.close();
server.close();
const out = { conditions: 'Playwright Chromium headless, viewport 415x923 DPR 2.6, CPU throttle 4x, network 10 Mbit/s / 40 ms (cold), offline (warm); brotli-11 precompressed; sub-path /aljazari/', reps: REPS, cold_median_ms: +median(cold).toFixed(1), cold_min_ms: +Math.min(...cold).toFixed(1), cold_max_ms: +Math.max(...cold).toFixed(1), warm_offline_median_ms: +median(warm).toFixed(1), warm_min_ms: +Math.min(...warm).toFixed(1), warm_max_ms: +Math.max(...warm).toFixed(1), detail };
fs.writeFileSync(new URL('../results-start.json', import.meta.url), JSON.stringify(out, null, 2) + '\n');
console.log(out.cold_median_ms, out.warm_offline_median_ms);
