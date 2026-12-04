// Frame-time measurement (7.5 #3). 60 s per run, viewport 415x923, DPR 2.6.
// Runs: full resolution and 64x64 canvas, each with CPU throttle 4x; plus un-throttled and shader-off runs for context.
import { chromium, VIEWPORT, DPR, pct } from './pw.mjs';
import { startServer } from './serve.mjs';
import fs from 'node:fs';
const SECONDS = Number(process.env.SECONDS ?? 60);
const { server, url } = await startServer();
const browser = await chromium.launch();
const runs = [
  ['full-res, CPU 4x', '?sw=0&stats=1', 4],
  ['64x64 canvas, CPU 4x', '?sw=0&stats=1&canvas=64', 4],
  ['full-res, CPU 1x', '?sw=0&stats=1', 1],
  ['64x64 canvas, CPU 1x', '?sw=0&stats=1&canvas=64', 1],
  ['full-res, shader pass off, CPU 4x', '?sw=0&stats=1&shader=0', 4],
];
const summ = (a) => ({ p50: +pct(a, 50).toFixed(2), p95: +pct(a, 95).toFixed(2), p99: +pct(a, 99).toFixed(2), max: +Math.max(...a).toFixed(2) });
const out = { seconds: SECONDS, viewport: VIEWPORT, dpr: DPR, runs: [] };
for (const [name, qs, rate] of runs) {
  const ctx = await browser.newContext({ viewport: VIEWPORT, deviceScaleFactor: DPR });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate });
  await page.goto(url + qs);
  await page.waitForFunction(() => window.__firstFrame > 0, null, { timeout: 60000 });
  await page.waitForTimeout(SECONDS * 1000);
  const s = await page.evaluate(() => window.__stats);
  const info = await page.evaluate(() => window.__info);
  const step = await page.evaluate(() => window.__step);
  const cpu = s.sim.map((v, i) => v + s.scene[i] + s.render[i]);
  const r = { name, cpu_throttle: rate, frames: s.raf.length, avg_fps: +(s.raf.length / (s.raf.reduce((a, b) => a + b, 0) / 1000)).toFixed(1), sim_steps_reached: step,
    raf_delta_ms: summ(s.raf), raf_over_16_7: s.raf.filter((v) => v > 16.7).length, raf_over_33: s.raf.filter((v) => v > 33.4).length,
    sim_ms: summ(s.sim), scene_rebuild_ms: summ(s.scene), render_submit_ms: summ(s.render), cpu_total_ms: summ(cpu),
    cpu_over_8: cpu.filter((v) => v > 8).length, cpu_over_16_7: cpu.filter((v) => v > 16.7).length, renderer: info.renderer, drawingBuffer: info.drawingBuffer };
  out.runs.push(r);
  console.log(JSON.stringify(r));
  await ctx.close();
}
await browser.close();
server.close();
fs.writeFileSync(new URL('../results-frames.json', import.meta.url), JSON.stringify(out, null, 2) + '\n');
