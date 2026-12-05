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

applyDocument();
setSound(state.sound);
const canvas = document.getElementById('stage') as HTMLCanvasElement;
const ui = document.getElementById('ui') as HTMLElement;

let stage: Stage | null = null;
let cur: Screen | null = null;
let dirty = true;
let want = '';

function go(to: string): void {
  want = to;
  const [name, arg] = to.split(':');
  if (name === 'level' && !stage) { void stageReady.then(() => { if (want === to) go(to); }); return; }
  cur?.dispose?.();
  if (stage) stage.scene.root.visible = name === 'level';
  cur = name === 'level' ? levelScreen(arg, stage!.scene, go) : name === 'settings' ? settingsScreen(go) : name === 'library' ? libraryScreen(go) : homeScreen(go);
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

const first = location.hash.length > 1 ? decodeURIComponent(location.hash.slice(1)) : 'home';
if (!first.startsWith('level')) go(first);
// the drawn page comes after the first paint
const stageReady: Promise<void> = new Promise<void>((r) => setTimeout(r, 30))
  .then(() => import('./stage.ts'))
  .then((m) => m.makeStage(canvas))
  .then((s) => { stage = s; lay(); });
if (first.startsWith('level')) go(first);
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
