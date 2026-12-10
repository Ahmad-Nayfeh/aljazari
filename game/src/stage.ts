// The drawn page (WebGL). Loaded after the first screen is on display, so the home screen appears at once.
import 'pixi.js/graphics';
import 'pixi.js/text';
import { Container, WebGLRenderer } from 'pixi.js';
import { BeakerScene } from './render/beakerScene.ts';
import { BoatScene } from './render/boatScene.ts';
import { ElephantScene } from './render/elephantScene.ts';
import { FountainScene } from './render/fountainScene.ts';
import { KaffaScene } from './render/kaffaScene.ts';
import { PeacockScene } from './render/peacockScene.ts';
import { PumpScene } from './render/pumpScene.ts';
import { Page } from './render/page.ts';
import { state } from './store.ts';

const pause = (): Promise<void> => new Promise((r) => setTimeout(r, 0));

export interface Stage {
  boat: BoatScene;
  kaffa: KaffaScene;
  elephant: ElephantScene;
  fountain: FountainScene;
  pump: PumpScene;
  peacock: PeacockScene;
  beaker: BeakerScene;
  /** show one machine's drawing, or none */
  show(m: string): void;
  resize(): void;
  render(): void;
}
export async function makeStage(canvas: HTMLCanvasElement): Promise<Stage> {
  await Promise.all([document.fonts.load('400 20px Amiri', 'ابجد'), document.fonts.load('700 20px Amiri', 'ابجد')]).catch(() => undefined);
  const renderer = new WebGLRenderer();
  const dpr = state.lowQuality ? 1 : Math.min(window.devicePixelRatio || 1, 2);
  await renderer.init({ canvas, width: innerWidth, height: innerHeight, resolution: dpr, autoDensity: true, antialias: !state.lowQuality, backgroundColor: 0xe3cfa8 });
  await pause();
  const stage = new Container();
  const page = new Page();
  await pause();
  const scene = new BoatScene('Amiri');
  const kaffa = new KaffaScene('Amiri');
  const elephant = new ElephantScene('Amiri');
  const fountain = new FountainScene('Amiri');
  const pump = new PumpScene('Amiri');
  const peacock = new PeacockScene('Amiri');
  const beaker = new BeakerScene('Amiri');
  const roots: Record<string, Container> = { m1: scene.root, m2: kaffa.root, m3: elephant.root, m4: fountain.root, m5: pump.root, m6: peacock.root, m7: beaker.root };
  stage.addChild(page.root);
  for (const k in roots) { roots[k].visible = false; stage.addChild(roots[k]); }
  const resize = (): void => { renderer.resize(innerWidth, innerHeight); page.layout(innerWidth, innerHeight); };
  resize();
  return { boat: scene, kaffa, elephant, fountain, pump, peacock, beaker, show: (m) => { for (const k in roots) roots[k].visible = k === m; }, resize, render: () => renderer.render(stage) };
}
