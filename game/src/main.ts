import 'pixi.js/graphics';
import 'pixi.js/text';
import '@fontsource/amiri/arabic-400.css';
import '@fontsource/amiri/arabic-700.css';
import '@fontsource/amiri/latin-400.css';
import './style.css';
import { Container, WebGLRenderer } from 'pixi.js';
import { BoatScene } from './render/boatScene.ts';
import { Page } from './render/page.ts';
import { BoatSim } from './sim/boat.ts';
import { BOAT_HULL } from './levels/boatLevels.ts';

async function main(): Promise<void> {
  await Promise.all([document.fonts.load('400 20px Amiri', 'ابجد'), document.fonts.load('700 20px Amiri', 'ابجد')]).catch(() => undefined);
  const canvas = document.getElementById('stage') as HTMLCanvasElement;
  const renderer = new WebGLRenderer();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  await renderer.init({ canvas, width: innerWidth, height: innerHeight, resolution: dpr, autoDensity: true, antialias: true, backgroundColor: 0xe3cfa8 });
  const stage = new Container();
  const page = new Page();
  const scene = new BoatScene('Amiri');
  stage.addChild(page.root, scene.root);
  const q = new URLSearchParams(location.search);
  const sim = new BoatSim({ ...BOAT_HULL, hole: Number(q.get('hole') ?? 2.6) / 1000, tubDepth: Number(q.get('depth') ?? 13) / 100, wet: true });
  scene.hole = sim.p.hole;
  const lay = (): void => {
    renderer.resize(innerWidth, innerHeight);
    page.layout(innerWidth, innerHeight);
    scene.layout(0, innerHeight * 0.16, innerWidth, innerHeight * 0.46);
  };
  lay();
  addEventListener('resize', lay);
  sim.launch();
  const warp = Number(q.get('warp') ?? 0);
  for (let i = 0; i < warp; i++) sim.step();
  let last = performance.now();
  const frame = (now: number): void => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    for (let i = 0; i < 2; i++) sim.step();
    scene.update(sim, dt);
    renderer.render(stage);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
void main();
