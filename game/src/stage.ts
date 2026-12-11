// The drawn page (WebGL). Loaded after the first screen is on display, so the home screen appears at once.
import 'pixi.js/graphics';
import 'pixi.js/text';
import { Container, Graphics, WebGLRenderer } from 'pixi.js';
import { clip } from './render/clip.ts';
import { BeakerScene } from './render/beakerScene.ts';
import { CandleScene } from './render/candleScene.ts';
import { LadleScene } from './render/ladleScene.ts';
import { PitcherScene } from './render/pitcherScene.ts';
import { FluteScene } from './render/fluteScene.ts';
import { CastleScene } from './render/castleScene.ts';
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
  castle: CastleScene;
  flute: FluteScene;
  candle: CandleScene;
  ladle: LadleScene;
  pitcher: PitcherScene;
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
  const castle = new CastleScene('Amiri');
  const flute = new FluteScene('Amiri');
  const candle = new CandleScene('Amiri');
  const ladle = new LadleScene('Amiri');
  const pitcher = new PitcherScene('Amiri');
  const roots: Record<string, Container> = { m1: scene.root, m2: kaffa.root, m3: elephant.root, m4: fountain.root, m5: pump.root, m6: peacock.root, m7: beaker.root, m8: castle.root, m9: flute.root, m10: candle.root, m11: ladle.root, m12: pitcher.root };
  stage.addChild(page.root);
  const machines = new Container();
  const window_ = new Graphics();
  stage.addChild(machines, window_);
  for (const k in roots) { roots[k].visible = false; machines.addChild(roots[k]); }
  let clipped = '';
  const applyClip = (): void => {
    const key = clip.rect ? clip.rect.join(',') : '';
    if (key === clipped) return;
    clipped = key;
    window_.clear();
    if (clip.rect) { window_.rect(clip.rect[0], clip.rect[1], clip.rect[2], clip.rect[3]).fill(0xffffff); machines.mask = window_; }
    else machines.mask = null;
  };
  const resize = (): void => { renderer.resize(innerWidth, innerHeight); page.layout(innerWidth, innerHeight); };
  resize();
  return { boat: scene, kaffa, elephant, fountain, pump, peacock, beaker, castle, flute, candle, ladle, pitcher, show: (m) => { for (const k in roots) roots[k].visible = k === m; }, resize, render: () => { applyClip(); renderer.render(stage); } };
}
