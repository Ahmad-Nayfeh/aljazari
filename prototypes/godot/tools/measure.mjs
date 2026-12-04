// Playwright measurements for the Godot web export.
// usage: node tools/measure.mjs <cold|warm|frames|det|gl> [args]
// Needs tools/serve.mjs running (brotli precompressed) on :8792.
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'); // global install, resolved via NODE_PATH
const BASE = process.env.URL || 'http://127.0.0.1:8792/index.html';
const mode = process.argv[2];
const median = a => { const s = [...a].sort((x, y) => x - y); const n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
const pct = (a, p) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.ceil(p / 100 * s.length) - 1)]; };
const stats = a => ({ n: a.length, mean: +(a.reduce((x, y) => x + y, 0) / a.length).toFixed(3), p50: +pct(a, 50).toFixed(3), p95: +pct(a, 95).toFixed(3), p99: +pct(a, 99).toFixed(3), max: +Math.max(...a).toFixed(3), over16_7: a.filter(x => x > 16.7).length, over20: a.filter(x => x > 20).length, over33: a.filter(x => x > 33.4).length });

async function open(browser, { vw = 415, vh = 923, dpr = 2.6, cpu = 4, net = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: vw, height: vh }, deviceScaleFactor: dpr, locale: 'ar' });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  if (cpu > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpu });
  if (net) { await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 40, downloadThroughput: 10e6 / 8, uploadThroughput: 10e6 / 8 }); }
  const logs = [];
  page.on('console', m => logs.push(m.text()));
  page.on('pageerror', e => logs.push('PAGEERROR ' + e.message));
  return { ctx, page, cdp, logs };
}
const firstFrame = async page => { await page.waitForFunction(() => window.__firstFrame > 0, null, { timeout: 120000 }); return page.evaluate(() => ({ t: window.__firstFrame, step: window.__firstFrameStep, nav: performance.getEntriesByType('navigation')[0].responseEnd, res: performance.getEntriesByType('resource').map(r => ({ n: r.name.split('/').pop(), end: Math.round(r.responseEnd), xfer: r.transferSize, enc: r.encodedBodySize })) })); };

if (mode === 'cold') {
  // Fresh browser per run (empty HTTP cache, no V8 code cache, no service worker), 10 Mbit/s + 40 ms RTT, CPU 4x.
  const runs = [];
  for (let i = 0; i < 5; i++) {
    const browser = await chromium.launch();
    const { page } = await open(browser, { net: !process.env.NONET });
    await page.goto(BASE, { waitUntil: 'commit' });
    const r = await firstFrame(page);
    r.transferred = r.res.reduce((a, x) => a + (x.xfer || 0), 0);
    runs.push(r); console.error('cold', i, r.t.toFixed(0), 'ms; wasm end', r.res.find(x => x.n.endsWith('.wasm'))?.end, 'transferred', r.transferred);
    await browser.close();
  }
  const out = { mode, conditions: 'fresh browser per run; CDP net 10 Mbit/s down+up, 40 ms latency; CPU throttle 4x; viewport 415x923 DPR 2.6; brotli-11 precompressed', first_frame_ms: runs.map(r => +r.t.toFixed(1)), median_ms: +median(runs.map(r => r.t)).toFixed(1), sim_step_at_first_frame: runs.map(r => r.step), transferred_bytes: runs.map(r => r.transferred), resources_run0: runs[0].res };
  if (process.env.NONET) out.conditions = out.conditions.replace('CDP net 10 Mbit/s down+up, 40 ms latency', 'NO network throttle (localhost)');
  fs.writeFileSync(process.env.NONET ? 'results/cold_nonet.json' : 'results/cold.json', JSON.stringify(out, null, 2)); console.log(JSON.stringify({ median_ms: out.median_ms, runs: out.first_frame_ms }));
}

if (mode === 'warm') {
  // One context: online loads until the service worker controls the page and has cached everything, then offline reloads x5 at CPU 4x.
  const browser = await chromium.launch();
  const { ctx, page, logs } = await open(browser, {});
  const out = { mode, conditions: 'same context; service worker active; context.setOffline(true); CPU 4x; viewport 415x923 DPR 2.6', online_loads: [], offline_after_n_online_loads: null, first_frame_ms: [] };
  let ok = false;
  for (let n = 1; n <= 3 && !ok; n++) {
    if (n === 1) await page.goto(BASE); else await page.reload();
    const r = await firstFrame(page);
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
    await page.waitForTimeout(1500);
    const sw = await page.evaluate(async () => ({ controlled: !!navigator.serviceWorker.controller, caches: await Promise.all((await caches.keys()).map(async k => ({ k, n: (await (await caches.open(k)).keys()).map(q => q.url.split('/').pop()) }))) }));
    out.online_loads.push({ n, first_frame_ms: +r.t.toFixed(1), controlled: sw.controlled, caches: sw.caches });
    // try offline
    await ctx.setOffline(true);
    try { await page.reload({ timeout: 30000 }); await page.waitForFunction(() => window.__firstFrame > 0, null, { timeout: 30000 }); ok = true; out.offline_after_n_online_loads = n; }
    catch (e) { out.online_loads[n - 1].offline_attempt = 'FAILED: ' + String(e.message).split('\n')[0] + ' | title=' + (await page.title().catch(() => '?')); await ctx.setOffline(false); }
  }
  if (ok) {
    for (let i = 0; i < 5; i++) { await page.reload(); const r = await firstFrame(page); out.first_frame_ms.push(+r.t.toFixed(1)); console.error('warm/offline', i, r.t.toFixed(0)); }
    out.median_ms = +median(out.first_frame_ms).toFixed(1);
  }
  out.console_tail = logs.slice(-5);
  fs.writeFileSync('results/warm.json', JSON.stringify(out, null, 2)); console.log(JSON.stringify({ offline_ok: ok, after: out.offline_after_n_online_loads, median_ms: out.median_ms, runs: out.first_frame_ms }));
  await browser.close();
}

if (mode === 'frames') {
  // 60 s of rAF deltas at CPU 4x. variant "full" = 415x923 @2.6, "tiny" = 64x64 @1 (CPU-only isolation).
  const variant = process.argv[3] || 'full', secs = +(process.argv[4] || 60);
  const cpu = +(process.env.CPU || 4);
  const browser = await chromium.launch();
  const { page } = await open(browser, variant === 'tiny' ? { vw: 64, vh: 64, dpr: 1, cpu } : { cpu });
  await page.addInitScript(() => {
    window.__raf = []; window.__cb = [];
    const orig = window.requestAnimationFrame.bind(window);
    // Wrap rAF: the duration of the engine's rAF callback = CPU time of one whole Godot main-loop iteration on the main thread
    // (sim + scripts + canvas culling/batching + GL command submission; GPU-process rasterisation is not included).
    window.requestAnimationFrame = cb => orig(t => { const a = performance.now(); cb(t); if (window.__rec) window.__cb.push(performance.now() - a); });
    let last = 0; const f = t => { if (window.__rec && last) window.__raf.push(t - last); last = t; orig(f); }; orig(f);
  });
  await page.goto(BASE);
  await firstFrame(page);
  await page.waitForTimeout(2000);
  const g0 = await page.evaluate(() => { window.__rec = true; return 0; });
  await page.evaluate(() => { window.__dumpReq = true; }); await page.waitForFunction(() => window.__godotStats, null, { timeout: 30000 });
  const n0 = await page.evaluate(() => { const n = window.__godotStats.delta_ms.length; window.__godotStats = null; return n; });
  await page.waitForTimeout(secs * 1000);
  const { raf, cb } = await page.evaluate(() => { window.__rec = false; return { raf: window.__raf, cb: window.__cb }; });
  await page.evaluate(() => { window.__dumpReq = true; }); await page.waitForFunction(() => window.__godotStats, null, { timeout: 30000 });
  const g = await page.evaluate(() => window.__godotStats);
  const gl = await page.evaluate(() => { const c = document.createElement('canvas'); const x = c.getContext('webgl2'); const e = x.getExtension('WEBGL_debug_renderer_info'); return { renderer: e ? x.getParameter(e.UNMASKED_RENDERER_WEBGL) : x.getParameter(x.RENDERER), vendor: e ? x.getParameter(e.UNMASKED_VENDOR_WEBGL) : x.getParameter(x.VENDOR), version: x.getParameter(x.VERSION), ua: navigator.userAgent, canvas: [document.querySelector('canvas').width, document.querySelector('canvas').height] }; });
  const sl = k => g[k].slice(n0);
  const out = { mode, variant, cpu_throttle: cpu, seconds: secs, webgl: gl, raf_delta_ms: stats(raf), main_loop_callback_ms: stats(cb), fps_mean: +(1000 / (raf.reduce((a, b) => a + b, 0) / raf.length)).toFixed(2),
    godot: { frames: sl('delta_ms').length, process_delta_ms: stats(sl('delta_ms')), time_process_monitor_1s_max_ms: stats(sl('process_ms')), time_physics_process_monitor_1s_max_ms: stats(sl('physics_ms')), sim_ms_per_frame: stats(sl('sim_ms')), gdscript_ms_per_frame: stats(sl('script_ms')), render_cpu_setup_ms: stats(sl('setup_ms')), draw_calls: g.draw_calls, objects: g.objects, video_adapter: g.video_adapter, video_vendor: g.video_vendor, api_version: g.api_version, window_size: g.window_size, sim_step: g.sim_step } };
  fs.writeFileSync(`results/frames_${variant}${cpu === 4 ? '' : '_cpu' + cpu}.json`, JSON.stringify(out, null, 2)); fs.writeFileSync(`results/frames_${variant}${cpu === 4 ? '' : '_cpu' + cpu}_raw.json`, JSON.stringify({ raf, cb })); console.log(JSON.stringify(out));
  await browser.close();
}

if (mode === 'det') {
  // Web export determinism: ?det=1 runs 3 x 100,000 steps inside the wasm build. Two separate page loads.
  const browser = await chromium.launch();
  const loads = [];
  for (let i = 0; i < 2; i++) {
    const { page, ctx } = await open(browser, { cpu: 1 });
    await page.goto(BASE + '?det=1');
    await page.waitForFunction(() => window.__det, null, { timeout: 300000 });
    loads.push(await page.evaluate(() => window.__det));
    await ctx.close();
  }
  const ua = browser.version();
  fs.writeFileSync('results/det_web_raw.json', JSON.stringify({ browser: 'Chromium ' + ua, loads }, null, 2)); console.log('det web ok', ua, loads.map(l => l.runs.map(r => r.hashes[9].hash + ' ' + r.ms.toFixed(0) + 'ms')));
  await browser.close();
}
