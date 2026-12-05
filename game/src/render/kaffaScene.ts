// Machine 2 drawn in section: tank, tipping bucket (kaffa), trough and pipe, and the servant on her trolley.
import { Container, Graphics, Text } from 'pixi.js';
import { KAFFA, SERVANT, clip, clipN, waterInWedge, type KaffaSim } from '../sim/kaffa.ts';
import { arc, bez, hash, rect, shape, stroke, type Pt } from './ink.ts';
import { C } from './palette.ts';

const WATER = 0x2c5b82, WINE = 0x8a2f3c;
// world layout (m)
const TANK = { x0: 0.06, x1: 0.30, y0: 0.64, h: 0.12 }, NOZ_X = 0.10;
const BK = { x: 0.07, y: 0.50 }; // vessel frame origin (rear wall, floor)
const TR = { x0: 0.13, x1: 0.37, top: 0.455, bot: 0.41 }, PIPE_X = 0.30, PIPE_END = 0.31;
const FLOOR = { x0: 0.10, y0: 0.065 }, DOOR_X = 0.535, GLASS_H = 0.085, GLASS_W = 0.062;
const tmp = new Float64Array(4);

export class KaffaScene {
  readonly root = new Container();
  private back = new Graphics();
  private dyn = new Graphics();
  private bucket = new Container();
  private bucketG = new Graphics();
  private bucketW = new Graphics();
  private servant = new Container();
  private servantG = new Graphics();
  private glassW = new Graphics();
  private arm = new Graphics();
  private front = new Graphics();
  private labels = new Container();
  private lab: Text[] = [];
  private s = 500; private ox = 0; private oy = 0; private x0 = 0; private y0 = 0;
  private time = 0;
  private font: string;
  /** which part of the cupboard is shown: the upper chamber, or the bucket and the servant below it */
  view: 'top' | 'low' = 'top';
  pivot = 0.03;
  counter = 0.3;
  wine = false;
  private drops: { x: number; y: number; vy: number }[] = [];

  constructor(font: string) {
    this.font = font;
    this.bucket.addChild(this.bucketW, this.bucketG);
    this.servant.addChild(this.glassW, this.servantG, this.arm);
    this.root.addChild(this.back, this.dyn, this.bucket, this.servant, this.front, this.labels);
  }
  private X(m: number): number { return this.ox + (m - this.x0) * this.s; }
  private Y(m: number): number { return this.oy - (m - this.y0) * this.s; }

  layout(x: number, y: number, w: number, h: number): void {
    const v = this.view === 'top' ? { x0: 0.02, x1: 0.44, y0: 0.37, y1: 0.80 } : { x0: 0.03, x1: 0.63, y0: 0.0, y1: 0.655 };
    const ww = v.x1 - v.x0, wh = v.y1 - v.y0;
    this.s = Math.min(w / ww, h / wh);
    this.x0 = v.x0; this.y0 = v.y0;
    this.ox = x + (w - ww * this.s) / 2;
    this.oy = y + h - (h - wh * this.s) / 2;
    this.servant.visible = this.view === 'low';
    this.drawBack();
    this.drawBucket();
    this.drawServant();
    this.labels.removeChildren();
    this.lab = ['ا', 'ب', 'ج', 'د', 'ه'].map((ch) => {
      const t = new Text({ text: ch, style: { fontFamily: this.font, fontSize: Math.max(18, this.s * 0.03), fontWeight: '700', fill: C.vermilion, stroke: { color: 0xebdbb9, width: 3, join: 'round' } } });
      t.anchor.set(0.5);
      this.labels.addChild(t);
      return t;
    });
    const P = (i: number, mx: number, my: number, on = true): void => { this.lab[i].position.set(this.X(mx), this.Y(my)); this.lab[i].visible = on; };
    P(0, TANK.x1 + 0.03, TANK.y0 + 0.06, this.view === 'top');
    P(1, BK.x - 0.028, BK.y + 0.035);
    P(2, TR.x1 + 0.03, TR.top - 0.02);
    P(3, 0.175, 0.285, this.view === 'low');
    P(4, 0.375, 0.105, this.view === 'low');
  }
  reset(): void { this.drops.length = 0; this.drawBucket(); this.drawServant(); }

  private drawBack(): void {
    const g = this.back, s = this.s, X = (m: number): number => this.X(m), Y = (m: number): number => this.Y(m);
    g.clear();
    const wood = (pts: Pt[], seed: number, fill = C.orange): void => shape(g, pts, { fill, line: C.ink, lineWidth: 1.4, seed, waver: 0.35 });
    // tank: a copper box on a shelf
    const t = 0.008;
    if (this.view === 'top') wood([[X(TANK.x0 - t), Y(TANK.y0 + TANK.h)], [X(TANK.x0 - t), Y(TANK.y0 - t)], [X(TANK.x1 + t), Y(TANK.y0 - t)], [X(TANK.x1 + t), Y(TANK.y0 + TANK.h)], [X(TANK.x1), Y(TANK.y0 + TANK.h)], [X(TANK.x1), Y(TANK.y0)], [X(TANK.x0), Y(TANK.y0)], [X(TANK.x0), Y(TANK.y0 + TANK.h)]], 201, C.gold);
    // nozzle with its onyx
    wood([[X(NOZ_X - 0.006), Y(TANK.y0 - t)], [X(NOZ_X + 0.006), Y(TANK.y0 - t)], [X(NOZ_X + 0.003), Y(TANK.y0 - 0.02)], [X(NOZ_X - 0.003), Y(TANK.y0 - 0.02)]], 202, C.verdigris);
    // shelf and the cupboard's back posts
    wood(rect(X(0.035), Y(TANK.y0 - t), (0.40 - 0.035) * s, 0.012 * s), 203, C.vermilion);
    // bucket's axle post and rest
    wood(rect(X(BK.x + this.pivot) - 0.004 * s, Y(BK.y + KAFFA.pivotY), 0.008 * s, 0.075 * s), 204, C.brown);
    wood(rect(X(BK.x - 0.012), Y(BK.y - 0.004), 0.03 * s, 0.008 * s), 205, C.brown);
    // trough, sloping to the pipe
    wood([[X(TR.x0 - t), Y(TR.top + 0.01)], [X(TR.x0 - t), Y(TR.bot + 0.012)], [X(PIPE_X - 0.007), Y(TR.bot - t)], [X(PIPE_X - 0.007), Y(PIPE_END)], [X(PIPE_X - 0.004), Y(PIPE_END)], [X(PIPE_X - 0.004), Y(TR.bot)], [X(TR.x0), Y(TR.bot + 0.02)], [X(TR.x0), Y(TR.top + 0.01)]], 206, C.verdigris);
    wood([[X(TR.x1 + t), Y(TR.top + 0.01)], [X(TR.x1 + t), Y(TR.bot + 0.006)], [X(PIPE_X + 0.007), Y(TR.bot - t)], [X(PIPE_X + 0.007), Y(PIPE_END)], [X(PIPE_X + 0.004), Y(PIPE_END)], [X(PIPE_X + 0.004), Y(TR.bot)], [X(TR.x1), Y(TR.bot + 0.014)], [X(TR.x1), Y(TR.top + 0.01)]], 207, C.verdigris);
    if (this.view === 'low') {
      // sloping channel, cupboard wall and lintel
      const fy = (mx: number): number => FLOOR.y0 - (mx - FLOOR.x0) * SERVANT.slope;
      wood([[X(0.05), Y(fy(0.05))], [X(DOOR_X + 0.07), Y(fy(DOOR_X + 0.07))], [X(DOOR_X + 0.07), Y(fy(DOOR_X + 0.07) - 0.014)], [X(0.05), Y(fy(0.05) - 0.014)]], 208, C.vermilion);
      wood(rect(X(0.035), Y(0.40), 0.014 * s, (0.40 - fy(0.05)) * s), 209, C.vermilion);
      wood(rect(X(DOOR_X - 0.012), Y(0.40), 0.03 * s, 0.04 * s), 210, C.vermilion);
      wood(rect(X(0.035), Y(0.40), (DOOR_X + 0.018 - 0.035) * s, 0.012 * s), 211, C.vermilion);
      // the catch that the hook holds on
      wood(rect(X(0.325), Y(fy(0.325) + 0.012), 0.008 * s, 0.012 * s), 212, C.brown);
    }
  }

  private drawBucket(): void {
    const g = this.bucketG, s = this.s;
    g.clear();
    // vessel frame -> px relative to the axle
    const p = (vx: number, vy: number): Pt => [(vx - this.pivot) * s, -(vy - KAFFA.pivotY) * s];
    const t = 0.004;
    shape(g, [p(-t, KAFFA.H + 0.004), p(-t, -t), p(0.004, -t), p(KAFFA.L + 0.004, KAFFA.H - 0.002), p(KAFFA.L, KAFFA.H + 0.002), p(0, 0.003), p(0, KAFFA.H + 0.004)], { fill: C.gold, line: C.ink, lineWidth: 1.3, seed: 220, waver: 0.3 });
    // tail weight hanging below the axle
    stroke(g, [p(0.004, -t), p(0.012, -0.022)], 1.6, C.ink, 221);
    shape(g, arc(p(0.012, -0.027)[0], p(0.012, -0.027)[1], 0.008 * s, 0.008 * s, 0, Math.PI * 2, 12), { fill: C.brown, line: C.ink, lineWidth: 1.1, seed: 222, waver: 0.2 });
    // axle
    g.circle(0, 0, 0.0045 * s).fill(C.ink);
    g.circle(0, 0, 0.002 * s).fill(C.goldLight);
    this.bucket.position.set(this.X(BK.x + this.pivot), this.Y(BK.y + KAFFA.pivotY));
  }

  private drawServant(): void {
    const g = this.servantG, s = this.s;
    g.clear();
    // drawn about her feet (0,0), y up negative px; she faces right, towards the doors
    const u = (m: number): number => m * s;
    // trolley
    shape(g, rect(u(-0.05), u(-0.022), u(0.10), u(0.008)), { fill: C.brown, line: C.ink, lineWidth: 1.1, seed: 230, waver: 0.2 });
    for (const wx of [-0.034, 0.034]) { g.circle(u(wx), u(-0.009), u(0.009)).fill(C.goldShade).stroke({ color: C.ink, width: 1.1 }); g.circle(u(wx), u(-0.009), 1.2).fill(C.ink); }
    // dress: a bell
    const hem = 0.022, sh = 0.185, wH = 0.042, wS = 0.02;
    const bell: Pt[] = [
      ...bez([u(-wH), u(-hem)], [u(-wH * 0.9), u(-0.11)], [u(-wS * 1.3), u(-sh + 0.02)], [u(-wS), u(-sh)], 8),
      ...bez([u(wS), u(-sh)], [u(wS * 1.3), u(-sh + 0.02)], [u(wH * 0.9), u(-0.11)], [u(wH), u(-hem)], 8),
    ];
    shape(g, bell, { fill: C.verdigris, line: C.ink, lineWidth: 1.5, seed: 231, sheen: C.azurite, waver: 0.4 });
    g.poly([u(-wH), u(-hem), u(wH), u(-hem), u(wH * 0.98), u(-hem - 0.008), u(-wH * 0.98), u(-hem - 0.008)]).fill(C.goldLight);
    stroke(g, [[u(-wS * 1.1), u(-0.12)], [u(wS * 1.5), u(-0.115)]], 2.2, C.goldLight, 232);
    // head with a kerchief
    const hr = 0.019, hy = -sh - hr * 1.05;
    g.rect(u(-0.005), u(-sh - 0.006), u(0.01), u(0.009)).fill(C.skin);
    shape(g, arc(0, u(hy), u(hr * 0.92), u(hr), 0, Math.PI * 2, 18), { fill: C.skin, line: C.ink, lineWidth: 1.2, seed: 233, waver: 0.2 });
    shape(g, [...arc(u(-0.002), u(hy - hr * 0.2), u(hr * 1.1), u(hr * 1.0), Math.PI * 0.75, Math.PI * 1.95, 12), [u(hr * 0.5), u(hy - hr * 0.55)], [u(-hr * 0.9), u(hy + hr * 0.9)]], { fill: C.vermilion, line: C.ink, lineWidth: 1.1, seed: 234, waver: 0.25 });
    g.circle(u(hr * 0.45), u(hy - hr * 0.05), 1).fill(C.ink);
    stroke(g, [[u(hr * 0.15), u(hy - hr * 0.3)], [u(hr * 0.7), u(hy - hr * 0.22)]], 1.0, C.ink, 235);
    stroke(g, [[u(hr * 0.35), u(hy + hr * 0.45)], [u(hr * 0.65), u(hy + hr * 0.42)]], 0.9, C.vermilion, 236);
    // the lower arm reaching forward to push the doors
    stroke(g, bez([u(wS * 0.6), u(-sh + 0.03)], [u(0.05), u(-0.13)], [u(0.07), u(-0.115)], [u(0.10), u(-0.11)], 8), u(0.012), C.verdigris, 237);
    g.circle(u(0.103), u(-0.11), u(0.006)).fill(C.skin).stroke({ color: C.ink, width: 1 });
  }

  update(sim: KaffaSim, dt: number): void {
    this.time += dt;
    const st = sim.s, s = this.s, g = this.dyn, X = (m: number): number => this.X(m), Y = (m: number): number => this.Y(m);
    const col = this.wine ? WINE : WATER;
    g.clear();
    // tank water
    if (st[0] > 0.0005 && this.view === 'top') {
      const yt = Y(TANK.y0 + st[0]) + Math.sin(this.time * 1.4) * 0.5;
      g.rect(X(TANK.x0), yt, (TANK.x1 - TANK.x0) * s, Y(TANK.y0) - yt).fill(col);
      for (let y = yt + 6; y < Y(TANK.y0) - 2; y += 8) {
        g.moveTo(X(TANK.x0) + 3, y);
        for (let x = X(TANK.x0) + 3; x < X(TANK.x1) - 3; x += 4) g.lineTo(x, y + Math.sin((x + this.time * 5 + y) * 0.2) * 1.3);
        g.stroke({ color: C.waterLine, width: 1, alpha: 0.5 });
      }
      g.moveTo(X(TANK.x0), yt).lineTo(X(TANK.x1), yt).stroke({ color: 0xd7e8ee, width: 1.4, alpha: 0.9 });
    }
    // bucket and the water in it
    this.bucket.rotation = st[2];
    const w = this.bucketW;
    w.clear();
    if (st[1] > 2e-6) {
      waterInWedge(st[1], st[2], this.pivot, tmp);
      const pts: number[] = [];
      for (let i = 0; i < clipN; i++) pts.push(clip[2 * i] * s, -clip[2 * i + 1] * s);
      if (pts.length >= 6) { w.poly(pts).fill(col); w.moveTo(-0.2 * s, -tmp[0] * s); }
    }
    w.rotation = -st[2]; // the outline is already in the world's orientation
    // drip: a thread when the flow is strong, separate drops when it is slow
    const nozY = TANK.y0 - 0.02, surfY = BK.y + 0.01;
    if (sim.qDrip > 2.5e-6) {
      const wd = Math.max(1.2, Math.min(3, sim.qDrip * 4e5));
      g.moveTo(X(NOZ_X), Y(nozY));
      for (let i = 1; i <= 8; i++) g.lineTo(X(NOZ_X) + Math.sin(this.time * 11 + i) * 0.5, Y(nozY + ((surfY - nozY) * i) / 8));
      g.stroke({ color: col, width: wd, alpha: 0.95 });
    } else if (sim.qDrip > 0) {
      const every = Math.max(0.12, 5e-8 / sim.qDrip);
      if (this.drops.length === 0 || this.time - this.lastDrop > every) { this.drops.push({ x: NOZ_X, y: nozY, vy: 0 }); this.lastDrop = this.time; }
    }
    for (let i = this.drops.length - 1; i >= 0; i--) {
      const d = this.drops[i];
      d.vy += 9.81 * dt; d.y -= d.vy * dt;
      if (d.y < surfY) { this.drops.splice(i, 1); continue; }
      g.circle(X(d.x), Y(d.y), 2).fill(col);
    }
    // the pour over the lip into the trough
    if (sim.qPour > 1e-6) {
      const c = Math.cos(st[2]), sn = Math.sin(st[2]);
      const lx = BK.x + this.pivot + (KAFFA.L - this.pivot) * c + (KAFFA.H - KAFFA.pivotY) * sn, ly = BK.y + KAFFA.pivotY - (KAFFA.L - this.pivot) * sn + (KAFFA.H - KAFFA.pivotY) * c;
      const wd = Math.max(2, Math.min(9, sim.qPour * 1.2e4));
      g.moveTo(X(lx), Y(ly));
      for (let i = 1; i <= 6; i++) { const f = i / 6; g.lineTo(X(lx + 0.03 * f) + Math.sin(this.time * 17 + i) * 0.8, Y(ly - (ly - TR.bot - 0.01) * f * f)); }
      g.stroke({ color: col, width: wd, alpha: 0.95, cap: 'round' });
    }
    // trough water (drawn as a level over its sloping floor) and the pipe's stream
    if (st[5] > 1e-6) {
      const lev = Math.min(TR.top, TR.bot + Math.sqrt(st[5] / 0.36e-3) * 0.045);
      g.poly([X(TR.x0), Y(lev), X(TR.x1), Y(lev), X(TR.x1), Y(TR.bot + 0.014), X(PIPE_X + 0.004), Y(TR.bot), X(PIPE_X - 0.004), Y(TR.bot), X(TR.x0), Y(TR.bot + 0.02)]).fill(col);
    }
    if (sim.qPipe > 1e-7) {
      const end = this.view === 'low' ? (st[7] < SERVANT.catchR ? 0.21 + GLASS_H * 0.2 : FLOOR.y0 - 0.011) : this.y0;
      g.rect(X(PIPE_X) - 0.004 * s, Y(TR.bot), 0.008 * s, Y(PIPE_END) - Y(TR.bot)).fill(col);
      g.moveTo(X(PIPE_X), Y(PIPE_END));
      for (let i = 1; i <= 8; i++) g.lineTo(X(PIPE_X) + Math.sin(this.time * 13 + i * 1.7) * 0.7, Y(PIPE_END + ((end - PIPE_END) * i) / 8));
      g.stroke({ color: col, width: Math.max(2, 0.006 * s), alpha: 0.95 });
      if (this.view === 'low' && st[7] >= SERVANT.catchR) for (let k = 0; k < 3; k++) g.circle(X(PIPE_X) + (hash(Math.floor(this.time * 30), k) - 0.5) * 22, Y(FLOOR.y0 - 0.011) - hash(Math.floor(this.time * 30), k + 5) * 9, 1.6).fill(col);
    }
    if (this.view !== 'low') { this.front.clear(); return; }
    // servant on the slope
    const sx = st[7];
    const feetX = 0.235 + sx, feetY = FLOOR.y0 - (feetX - FLOOR.x0) * SERVANT.slope + 0.0;
    this.servant.position.set(X(feetX), Y(feetY));
    // the arm with the glass: lowered a little once the glass outweighs the counterweight
    const drop = st[9] === 1 ? 0.012 : 0;
    const a = this.arm, u = (m: number): number => m * s;
    a.clear();
    const hx = PIPE_X - 0.235, hy = 0.125 - drop; // hand, relative to feet (m)
    stroke(a, bez([u(0.012), u(-0.16)], [u(0.03), u(-0.15)], [u(hx - 0.03), u(-hy - 0.004)], [u(hx - 0.012), u(-hy)], 8), u(0.012), C.verdigris, 240);
    // tail of the arm with the counterweight (its size shows the chosen weight)
    stroke(a, [[u(0.012), u(-0.16)], [u(-0.03), u(-0.168 - drop * 0.5)]], 1.6, C.ink, 241);
    const cr = 0.006 + 0.012 * Math.sqrt(this.counter);
    a.circle(u(-0.03), u(-0.168 - drop * 0.5) + u(cr), u(cr)).fill(C.goldShade).stroke({ color: C.ink, width: 1.1 });
    // hook rod from the forearm to the catch
    const hookY = st[9] === 1 ? 0.04 : 0.02;
    stroke(a, [[u(hx - 0.02), u(-hy + 0.008)], [u(0.094), u(-hookY - 0.012)], [u(0.094), u(-hookY)], [u(0.086), u(-hookY)]], 1.5, C.ink, 242);
    // glass
    const gx = u(hx), gy = u(-hy + 0.012);
    const gw = this.glassW;
    gw.clear();
    const fill = Math.min(1, st[6] / SERVANT.glassCap) * (GLASS_H - 0.008);
    if (fill > 0.001) gw.rect(gx - u(GLASS_W / 2) + 1, gy - u(0.004 + fill), u(GLASS_W) - 2, u(fill)).fill(col);
    stroke(a, [[gx - u(GLASS_W / 2), gy - u(GLASS_H)], [gx - u(GLASS_W / 2), gy], [gx + u(GLASS_W / 2), gy], [gx + u(GLASS_W / 2), gy - u(GLASS_H)]], 1.4, C.ink, 243);
    a.circle(u(hx - 0.012), u(-hy), u(0.006)).fill(C.skin).stroke({ color: C.ink, width: 1 });
    // door leaf, seen edge-on: it widens as her hand pushes it open
    const f = this.front;
    f.clear();
    const push = Math.max(0, Math.min(1, (feetX + 0.103 - (DOOR_X - 0.02)) / 0.035));
    const dw = 0.008 + 0.075 * Math.sin(push * 1.4);
    const fy = FLOOR.y0 - (DOOR_X - FLOOR.x0) * SERVANT.slope;
    shape(f, rect(X(DOOR_X), Y(0.36), dw * s, (0.36 - fy) * s), { fill: C.pink, line: C.ink, lineWidth: 1.3, seed: 250, waver: 0.2 });
    if (dw > 0.03) for (const yy of [0.30, 0.20, 0.10]) f.circle(X(DOOR_X + dw / 2), Y(yy), 2.2).fill(C.goldLight).stroke({ color: C.ink, width: 0.8 });
  }
  private lastDrop = 0;
}
