import 'pixi.js/graphics';
import 'pixi.js/text';
import '@fontsource/amiri/arabic-400.css';
import '@fontsource/amiri/arabic-700.css';
import '@fontsource/amiri/latin-400.css';
import '@fontsource/amiri/latin-700.css';
import '@fontsource-variable/noto-naskh-arabic/wght.css';
import './style.css';
import { Container, WebGLRenderer } from 'pixi.js';
import { setSound } from './audio/audio.ts';
import { BoatScene } from './render/boatScene.ts';
import { Page } from './render/page.ts';
import { applyDocument, state } from './store.ts';
import type { Screen } from './ui/dom.ts';
import { homeScreen, libraryScreen, settingsScreen } from './ui/home.ts';
import { levelScreen } from './ui/level.ts';

async function main(): Promise<void> {
  applyDocument();
  setSound(state.sound);
  await Promise.all([document.fonts.load('400 20px Amiri', 'ابجد'), document.fonts.load('700 20px Amiri', 'ابجد')]).catch(() => undefined);
  const canvas = document.getElementById('stage') as HTMLCanvasElement;
  const ui = document.getElementById('ui') as HTMLElement;
  const renderer = new WebGLRenderer();
  const dpr = state.lowQuality ? 1 : Math.min(window.devicePixelRatio || 1, 2);
  await renderer.init({ canvas, width: innerWidth, height: innerHeight, resolution: dpr, autoDensity: true, antialias: !state.lowQuality, backgroundColor: 0xe3cfa8 });
  const stage = new Container();
  const page = new Page();
  const scene = new BoatScene('Amiri');
  stage.addChild(page.root, scene.root);

  let cur: Screen | null = null;
  let dirty = true;
  const go = (to: string): void => {
    cur?.dispose?.();
    const [name, arg] = to.split(':');
    scene.root.visible = name === 'level';
    cur = name === 'level' ? levelScreen(arg, scene, go) : name === 'settings' ? settingsScreen(go) : name === 'library' ? libraryScreen(go) : homeScreen(go);
    ui.replaceChildren(cur.el);
    ui.scrollTop = 0;
    history.replaceState(null, '', '#' + to);
    lay();
  };
  const lay = (): void => {
    renderer.resize(innerWidth, innerHeight);
    page.layout(innerWidth, innerHeight);
    cur?.layout?.();
    dirty = true;
  };
  addEventListener('resize', lay);
  go(location.hash.length > 1 ? decodeURIComponent(location.hash.slice(1)) : 'home');
  document.fonts.ready.then(lay).catch(() => undefined);

  let last = performance.now();
  const frame = (now: number): void => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (cur?.frame) { cur.frame(dt); dirty = true; }
    if (dirty) { renderer.render(stage); dirty = false; }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  // offline after the first visit (the APK build carries its files and needs no service worker)
  if (!__NO_SW__ && !import.meta.env.DEV && 'serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => undefined);
}
void main();
