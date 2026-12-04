import 'pixi.js/graphics';
import 'pixi.js/text';
import 'pixi.js/filters';
import { WebGLRenderer } from 'pixi.js';
import { DT, IV1, A1, NSTATE, initState, step, valveOpen, runDeterminism, hashState } from './sim/sim.ts';
import { loadFonts, FONT_FAMILY, FALLBACK_STACK, type FontMode } from './font.ts';
import { Scene } from './scene.ts';

const q = new URLSearchParams(location.search);
const canvasOverride = Number(q.get('canvas') ?? 0); // e.g. ?canvas=64 -> 64x64 drawing buffer (CPU isolation run)
const warp = Number(q.get('warp') ?? 0); // pre-run N sim steps before the first frame
const fontMode = (q.get('font') ?? 'ok') as FontMode;
const collect = q.get('stats') === '1';
const shader = q.get('shader') !== '0';

interface Stats { raf: number[]; sim: number[]; scene: number[]; render: number[]; steps: number[] }
const stats: Stats = { raf: [], sim: [], scene: [], render: [], steps: [] };
const w = window as unknown as Record<string, unknown>;
w.__stats = stats;
w.__runDeterminism = runDeterminism; // same code path as Node
w.__info = {};

async function main(): Promise<void> {
  const font = await loadFonts(fontMode);
  document.documentElement.dataset.font = font.status;

  const canvas = document.getElementById('stage') as HTMLCanvasElement;
  const W = window.innerWidth, H = window.innerHeight;
  const dpr = canvasOverride ? 1 : window.devicePixelRatio || 1;
  const rw = canvasOverride || W, rh = canvasOverride || H;

  const renderer = new WebGLRenderer();
  await renderer.init({
    canvas, width: rw, height: rh, resolution: dpr, autoDensity: true,
    antialias: true, backgroundColor: 0xe3cfa8, powerPreference: 'high-performance',
  });
  if (canvasOverride) { canvas.style.width = rw + 'px'; canvas.style.height = rh + 'px'; }

  const scene = new Scene({ W, H, pixelW: canvas.width, pixelH: canvas.height, resolution: canvasOverride ? 1 : dpr, fontFamily: font.family, shader });
  if (canvasOverride) scene.root.scale.set(rw / W, rh / H);
  if (font.status === 'fallback') {
    void font.late.then((ok) => {
      if (ok) { scene.setFontFamily(`${FONT_FAMILY}, ${FALLBACK_STACK}`); document.documentElement.dataset.font = 'loaded-late'; }
    });
  }

  const gl = renderer.gl;
  const dbg = gl.getExtension('WEBGL_debug_renderer_info');
  w.__info = {
    webgl: gl.getParameter(gl.VERSION),
    vendor: dbg ? gl.getParameter(dbg.UNMASKED_VENDOR_WEBGL) : 'n/a',
    renderer: dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : 'n/a',
    drawingBuffer: [gl.drawingBufferWidth, gl.drawingBufferHeight],
    dpr: window.devicePixelRatio, shapes: scene.shapeCount, font: font.status,
  };

  // ---- fixed-step loop with render interpolation ----
  const prev = new Float64Array(NSTATE), cur = new Float64Array(NSTATE), draw = new Float64Array(NSTATE);
  initState(cur);
  let n = 0;
  for (; n < warp; n++) step(cur, n);
  prev.set(cur);
  let acc = 0, last = -1, first = true;
  const hud = document.getElementById('hud')!;
  let hudT = 0;

  function frame(now: number): void {
    const rafDelta = last < 0 ? 0 : now - last;
    last = now;
    const t0 = performance.now();
    acc += Math.min(rafDelta / 1000, 0.25);
    let k = 0;
    while (acc >= DT && k < 30) { prev.set(cur); step(cur, n); n++; acc -= DT; k++; }
    if (k === 30) acc = 0;
    const t1 = performance.now();
    const a = acc / DT;
    for (let i = 0; i < NSTATE; i++) draw[i] = prev[i] + (cur[i] - prev[i]) * a;
    scene.update(draw, valveOpen(n) && cur[IV1] > 0, now / 1000);
    const t2 = performance.now();
    renderer.render(scene.root);
    const t3 = performance.now();
    if (collect && !first) { stats.raf.push(rafDelta); stats.sim.push(t1 - t0); stats.scene.push(t2 - t1); stats.render.push(t3 - t2); stats.steps.push(k); }
    if (first) { first = false; performance.mark('first-interactive-frame'); w.__firstFrame = performance.now(); setTimeout(registerSW, 0); }
    if (now - hudT > 500) { hudT = now; hud.textContent = `step ${n}  h1 ${(cur[IV1] / A1 * 100).toFixed(2)} cm  ${hashState(cur).slice(0, 8)}`; }
    w.__step = n;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

}

function registerSW(): void {
  // called after the first frame so that precaching never competes with start-up
  if (!__NO_SW__ && q.get('sw') !== '0' && 'serviceWorker' in navigator && !('Capacitor' in window)) {
    navigator.serviceWorker.register('./sw.js').catch((e) => console.warn('sw', e));
  }
}

main().catch((e) => { console.error(e); w.__error = String(e); });
