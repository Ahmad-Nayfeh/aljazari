import '@fontsource/amiri/arabic-400.css';
import '@fontsource/amiri/arabic-700.css';
import '@fontsource/amiri/latin-400.css';
import '@fontsource/amiri/latin-700.css';
import '@fontsource-variable/noto-naskh-arabic/wght.css';
import './style.css';
import { setSound } from './audio/audio.ts';
import type { Stage } from './stage.ts';
import { applyDocument, state } from './store.ts';
import type { Screen } from './ui/dom.ts';
import { homeScreen, libraryScreen, settingsScreen } from './ui/home.ts';
import { levelScreen } from './ui/level.ts';
import { boatLevel } from './levels/m1.ts';
import { kaffaLevel } from './levels/m2.ts';
import { clockLevel } from './levels/m3.ts';
import { fountainLevel } from './levels/m4.ts';
import { pumpLevel } from './levels/m5.ts';
import { peacockLevel } from './levels/m6.ts';
import { beakerLevel } from './levels/m7.ts';
import { castleLevel } from './levels/m8.ts';
import { fluteLevel } from './levels/m9.ts';
import { candleLevel } from './levels/m10.ts';
import { ladleLevel } from './levels/m11.ts';
import { pitcherLevel } from './levels/m12.ts';
import { MACHINES } from './levels/machines.ts';

function openLevel(id: string, st: Stage): Screen {
  const m = 'm' + id.split('.')[0], ids = MACHINES.find((x) => x.id === m)?.levels ?? [];
  const next = ids[ids.indexOf(id) + 1] ?? null;
  if (m === 'm4') return levelScreen(fountainLevel(id, st.fountain), next, m, go);
  if (m === 'm7') return levelScreen(beakerLevel(id, st.beaker), next, m, go);
  if (m === 'm8') return levelScreen(castleLevel(id, st.castle), next, m, go);
  if (m === 'm9') return levelScreen(fluteLevel(id, st.flute), next, m, go);
  if (m === 'm10') return levelScreen(candleLevel(id, st.candle), next, m, go);
  if (m === 'm11') return levelScreen(ladleLevel(id, st.ladle), next, m, go);
  if (m === 'm12') return levelScreen(pitcherLevel(id, st.pitcher), next, m, go);
  if (m === 'm6') return levelScreen(peacockLevel(id, st.peacock), next, m, go);
  if (m === 'm5') return levelScreen(pumpLevel(id, st.pump), next, m, go);
  if (m === 'm3') return levelScreen(clockLevel(id, st.elephant), next, m, go);
  return m === 'm2' ? levelScreen(kaffaLevel(id, st.kaffa), next, m, go) : levelScreen(boatLevel(id, st.boat), next, m, go);
}

applyDocument();
setSound(state.sound);
const canvas = document.getElementById('stage') as HTMLCanvasElement;
const ui = document.getElementById('ui') as HTMLElement;

let stage: Stage | null = null;
let cur: Screen | null = null;
let dirty = true;
let want = '';

/** The drawn page (WebGL) is costly to start, so it starts when first needed: at the first touch or key, or when a level opens. */
let stageReady: Promise<void> | null = null;
function wantStage(): Promise<void> {
  stageReady ??= import('./stage.ts')
    .then((m) => m.makeStage(canvas))
    .then((s) => { stage = s; document.body.classList.add('staged'); stage.show(want.startsWith('level:') ? 'm' + want.split(':')[1].split('.')[0] : ''); lay(); });
  return stageReady;
}
function go(to: string): void {
  want = to;
  const [name, arg] = to.split(':');
  if (name === 'level' && !stage) { void wantStage().then(() => { if (want === to) go(to); }); return; }
  cur?.dispose?.();
  stage?.show(name === 'level' ? 'm' + arg.split('.')[0] : '');
  cur = name === 'level' ? openLevel(arg, stage!) : name === 'settings' ? settingsScreen(go) : name === 'library' ? libraryScreen(arg ?? 'm1', go) : homeScreen(go);
  ui.replaceChildren(cur.el);
  ui.scrollTop = 0;
  history.replaceState(null, '', '#' + to);
  lay();
}
function lay(): void {
  stage?.resize();
  cur?.layout?.();
  dirty = true;
}
addEventListener('resize', lay);
// on a short screen the level page scrolls: the drawing lives on a fixed canvas, so it is laid out again to follow its slot
let scrolling = false;
ui.addEventListener('scroll', () => {
  if (scrolling) return;
  scrolling = true;
  requestAnimationFrame(() => { scrolling = false; cur?.layout?.(); dirty = true; });
}, { passive: true });

const first = location.hash.length > 1 ? decodeURIComponent(location.hash.slice(1)) : 'home';
go(first);
for (const ev of ['pointerdown', 'keydown'] as const) addEventListener(ev, () => void wantStage(), { once: true, passive: true });
void document.fonts.ready.then(lay);

let last = performance.now();
function frame(now: number): void {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (cur?.frame) { cur.frame(dt); dirty = true; }
  if (dirty && stage) { stage.render(); dirty = false; }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// offline after the first visit (the APK build carries its files and needs no service worker)
if (!__NO_SW__ && !import.meta.env.DEV && 'serviceWorker' in navigator) addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(() => undefined); });

// Android app: the system back button returns to the home screen, and leaves the app from there
if (__NO_SW__) void import('@capacitor/app').then(({ App }) => App.addListener('backButton', () => { if (want !== 'home') go('home'); else void App.exitApp(); })).catch(() => undefined);
