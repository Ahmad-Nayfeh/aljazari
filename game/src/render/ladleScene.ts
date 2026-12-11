// Machines 11 drawn from the side: the pool, the stanchions, the lantern wheel and its ladle (with several ladles they stand one
// behind another on parallel axles and are drawn about one centre), the quarter-wheel above it, the two toothed wheels, the
// vertical axle with its lever and the animal on the bank, and the irrigation channel that takes the water away.
import { Container, Graphics, Text } from 'pixi.js';
import { LADLE, type LadleParams, type LadleSim } from '../sim/ladle.ts';
import { rect, shape, stroke, type Pt } from './ink.ts';
import { C } from './palette.ts';

const WATER = 0x2c5b82, JET = 0x5d93b5;
const PX = 2.15, WL = 0.55; // the ladle's axle (x), the pool's surface (y)
const BANK = 1.2; // top of the bank the animal walks on

export class LadleScene {
  readonly root = new Container();
  private back = new Graphics();
  private far = new Graphics();
  private dyn = new Graphics();
  private labels = new Container();
  private s = 100; private ox = 0; private oy = 0;
  private time = 0; private flowing = 0;
  private p: LadleParams = { teeth: 5, rungs: 20, nw: 24, lever: 2.5, ladles: 1, spacing: 90, rest: 60, pull: 300, runFor: 120 };
  private font: string;
  constructor(font: string) { this.font = font; this.root.addChild(this.back, this.far, this.dyn, this.labels); }
  private X(m: number): number { return this.ox + m * this.s; }
  private Y(m: number): number { return this.oy - m * this.s; }
  private P(mx: number, my: number): Pt { return [this.X(mx), this.Y(my)]; }
  private get py(): number { return WL - 0.13 + LADLE.R * Math.sin((this.p.rest * Math.PI) / 180); } // axle height: the scoop rests 13 cm under water
  private get ry(): number { return (this.p.rungs * LADLE.PITCH) / (2 * Math.PI); }
  private get rs(): number { return (4 * this.p.teeth * LADLE.PITCH) / (2 * Math.PI); }

  layout(x: number, y: number, w: number, h: number): void {
    const ww = 4.4, wh = 4.0;
    this.s = Math.min(w / ww, h / wh);
    this.ox = x + (w - ww * this.s) / 2;
    this.oy = y + h - (h - wh * this.s) / 2;
    this.drawBack();
  }
  reset(p: LadleParams): void { this.p = p; this.time = 0; this.flowing = 0; this.drawBack(); }

  private drawBack(): void {
    const g = this.back, s = this.s, P = (x: number, y: number): Pt => this.P(x, y);
    g.clear();
    const ink = (pts: Pt[], fill: number, seed: number, lw = 1.4): void => shape(g, pts, { fill, line: C.ink, lineWidth: lw, seed, waver: 0.4 });
    const py = this.py, ny = py + this.ry + this.rs;
    // pool and its bed, the bank on the right
    ink([P(0.1, WL), P(0.1, 0.08), P(2.5, 0.08), P(2.5, BANK), P(4.35, BANK), P(4.35, 0.02), P(0.02, 0.02), P(0.02, WL)], C.paperStain, 1100, 1.5);
    g.rect(this.X(0.1), this.Y(WL), 2.4 * s, (WL - 0.08) * s).fill(WATER);
    for (let xx = 0.2; xx < 2.4; xx += 0.22) g.rect(this.X(xx), this.Y(WL) + 3, 0.1 * s, 1.2).fill({ color: C.waterLine, alpha: 0.7 });
    // stanchion carrying both axles
    ink(rect(this.X(PX - 0.07), this.Y(ny + 0.12), 0.14 * s, (ny + 0.12 - 0.08) * s), C.brown, 1101, 1.4);
    // irrigation channel from the ladle's axle to the bank and away
    ink([P(PX + 0.1, py - 0.06), P(4.35, py - 0.2), P(4.35, py - 0.32), P(PX + 0.1, py - 0.18)], C.blueGrey, 1102, 1.3);
    for (const lx of [3.0, 4.1]) ink(rect(this.X(lx), this.Y(py - 0.28), 0.07 * s, Math.max(0, py - 0.28 - BANK) * s), C.brown, 1103 + lx, 1.1);
    stroke(g, [P(0.02, 0.02), P(4.38, 0.02)], 1.5, C.ink, 1105);
    this.labels.removeChildren();
    const L = (ch: string, mx: number, my: number): void => {
      const t = new Text({ text: ch, style: { fontFamily: this.font, fontSize: Math.max(17, this.s * 0.2), fontWeight: '700', fill: C.vermilion, stroke: { color: 0xebdbb9, width: 3, join: 'round' } } });
      t.anchor.set(0.5); t.position.set(this.X(mx), this.Y(my));
      this.labels.addChild(t);
    };
    L('ا', 0.45, WL + 0.2); L('ب', PX - 1.25, py - 0.55); L('ج', PX - this.ry - 0.2, py + 0.25); L('د', PX - this.rs - 0.2, ny + 0.2);
    L('ه', PX + 0.8, ny + 0.45); L('و', 4.1, BANK + 1.5); L('ز', 4.15, py + 0.05);
  }

  update(sim: LadleSim, dt: number): void {
    this.time += dt;
    const st = sim.s, s = this.s, p = this.p, g = this.dyn;
    const X = (m: number): number => this.X(m), Y = (m: number): number => this.Y(m);
    g.clear(); this.far.clear();
    const py = this.py, ry = this.ry, rs = this.rs, ny = py + ry + rs;
    const lw = Math.max(1, 0.012 * s);
    // water running in the channel after a pour
    let pouring = 0;
    for (let i = 0; i < p.ladles; i++) if (st[i] > 0 && st[8 + i] > 0) pouring = 1;
    this.flowing += ((pouring ? 1 : 0) - this.flowing) * Math.min(1, dt * (pouring ? 8 : 1.2));
    if (this.flowing > 0.03) g.poly([X(PX + 0.1), Y(py - 0.07), X(4.35), Y(py - 0.21), X(4.35), Y(py - 0.21 - 0.07 * this.flowing), X(PX + 0.1), Y(py - 0.07 - 0.07 * this.flowing)]).fill({ color: JET, alpha: 0.9 });
    // ladles, the farthest first
    for (let i = p.ladles - 1; i >= 0; i--) {
      const a = st[i], ca = Math.cos(a), sa = Math.sin(a), far = i > 0 ? 0.55 : 1;
      const tip: [number, number] = [PX - LADLE.R * ca, py + LADLE.R * sa];
      const N = (along: number, off: number): [number, number] => [X(PX - along * ca - off * sa), Y(py + along * sa - off * ca)];
      // the hollow stem, then the scoop
      g.poly([...N(0, -0.05), ...N(LADLE.R - 0.2, -0.05), ...N(LADLE.R - 0.2, 0.05), ...N(0, 0.05)]).fill({ color: C.goldShade, alpha: far }).stroke({ color: C.ink, width: 1.2, alpha: far });
      g.poly([...N(LADLE.R - 0.28, -0.05), ...N(LADLE.R + 0.2, -0.05), ...N(LADLE.R + 0.16, 0.26), ...N(LADLE.R - 0.24, 0.26)]).fill({ color: C.orange, alpha: far }).stroke({ color: C.ink, width: 1.3, alpha: far });
      const fill = st[8 + i] / LADLE.cap;
      if (fill > 0.02 && (st[12 + i] === 1 || a > -p.rest * 0.0174)) g.poly([...N(LADLE.R - 0.25, 0.25 - 0.22 * fill), ...N(LADLE.R + 0.17, 0.25 - 0.22 * fill), ...N(LADLE.R + 0.15, 0.25), ...N(LADLE.R - 0.23, 0.25)]).fill({ color: WATER, alpha: far });
      if (a > 0 && st[8 + i] > 0) g.poly([...N(0.05, -0.02), ...N(LADLE.R - 0.25, -0.02), ...N(LADLE.R - 0.25, 0.02), ...N(0.05, 0.02)]).fill({ color: JET, alpha: far });
      void tip;
    }
    // lantern wheel with its rungs (it turns with the first ladle)
    g.circle(X(PX), Y(py), ry * s).stroke({ color: C.ink, width: lw + 2 });
    g.circle(X(PX), Y(py), ry * s).stroke({ color: C.gold, width: lw });
    for (let k = 0; k < p.rungs; k++) { const a = -st[0] + (k * 2 * Math.PI) / p.rungs; g.circle(X(PX + ry * Math.cos(a)), Y(py + ry * Math.sin(a)), Math.max(2, 0.035 * s)).fill(C.brown).stroke({ color: C.ink, width: 0.8 }); }
    g.circle(X(PX), Y(py), Math.max(3, 0.06 * s)).fill(C.ink);
    // quarter-wheels on the upper axle: a sector with teeth on its rim; it turns the opposite way to the lantern wheel
    for (let i = p.ladles - 1; i >= 0; i--) {
      const ph = st[20] - (i * p.spacing * Math.PI) / 180, far = i > 0 ? 0.5 : 1;
      const a0 = -Math.PI / 2 + ph, pts: number[] = [X(PX), Y(ny)];
      for (let k = 0; k <= 10; k++) { const a = a0 - (k / 10) * (Math.PI / 2); pts.push(X(PX + rs * 0.92 * Math.cos(a)), Y(ny + rs * 0.92 * Math.sin(a))); }
      g.poly(pts).fill({ color: C.verdigris, alpha: far }).stroke({ color: C.ink, width: 1.3, alpha: far });
      for (let k = 0; k < p.teeth; k++) { const a = a0 - ((k + 0.5) / p.teeth) * (Math.PI / 2); g.moveTo(X(PX + rs * 0.9 * Math.cos(a)), Y(ny + rs * 0.9 * Math.sin(a))).lineTo(X(PX + (rs + 0.06) * Math.cos(a)), Y(ny + (rs + 0.06) * Math.sin(a))).stroke({ color: C.ink, width: Math.max(2.5, 0.05 * s), alpha: far, cap: 'round' }); }
    }
    // the toothed wheel on the same axle, the animal's wheel seen on edge, the vertical axle
    const rx = 0.3, rw = (rx * p.nw) / LADLE.NX, wx = PX + rx + rw, wy = ny + 0.02;
    g.circle(X(PX), Y(ny), rx * s).fill({ color: C.gold, alpha: 0.9 }).stroke({ color: C.ink, width: 1.2 });
    for (let k = 0; k < 12; k++) { const a = -st[20] + (k * Math.PI) / 6; g.moveTo(X(PX + rx * 0.8 * Math.cos(a)), Y(ny + rx * 0.8 * Math.sin(a))).lineTo(X(PX + (rx + 0.04) * Math.cos(a)), Y(ny + (rx + 0.04) * Math.sin(a))).stroke({ color: C.ink, width: Math.max(1.5, 0.025 * s) }); }
    g.circle(X(PX), Y(ny), Math.max(3, 0.05 * s)).fill(C.ink);
    g.rect(X(wx - rw), Y(wy + 0.06), 2 * rw * s, 0.12 * s).fill(C.gold).stroke({ color: C.ink, width: 1.2 });
    for (let k = 0; k < 9; k++) { const u = ((k / 9 + st[29] / (2 * Math.PI)) % 1) * 2 - 1; g.moveTo(X(wx + u * rw), Y(wy + 0.06)).lineTo(X(wx + u * rw), Y(wy - 0.06)).stroke({ color: C.ink, width: 1 }); }
    g.rect(X(wx - 0.04), Y(wy + 0.7), 0.08 * s, (wy + 0.7 - BANK) * s).fill(C.brown).stroke({ color: C.ink, width: 1.2 });
    // lever and animal: the circle is seen on edge, so the animal goes right, comes back behind, and so on
    const ca = Math.cos(st[29]), sa = Math.sin(st[29]), reach = 0.3 + p.lever * 0.15;
    const ex = wx + reach * ca, ly = BANK + 0.95, near = sa <= 0, G2 = near ? g : this.far;
    G2.moveTo(X(wx), Y(ly)).lineTo(X(ex), Y(ly)).stroke({ color: C.brown, width: Math.max(3, 0.05 * s), cap: 'round' });
    const k = near ? 0.72 : 0.6, dir = (near ? -1 : 1) * (sa === 0 ? 1 : 1) * (ca >= 0 ? 1 : 1) * (near ? 1 : 1);
    const face = -sa * 1 >= 0 ? 1 : -1; // walking toward +x when nearer
    void dir;
    const bx = ex, by = BANK, col = near ? C.blueGrey : 0x8f939c, step = Math.sin(st[29] * p.lever * 6) * 0.06 * (st[24] === 1 ? 0 : 1);
    for (const lg of [-0.28, -0.2, 0.2, 0.28]) G2.rect(X(bx + (lg + (lg < 0 ? step : -step)) * k) - 0.03 * s * k, Y(by + 0.42 * k), 0.06 * s * k, 0.42 * s * k).fill(col).stroke({ color: C.ink, width: 1 });
    G2.ellipse(X(bx), Y(by + 0.6 * k), 0.42 * s * k, 0.2 * s * k).fill(col).stroke({ color: C.ink, width: 1.2 });
    G2.poly([X(bx + face * 0.3 * k), Y(by + 0.7 * k), X(bx + face * 0.52 * k), Y(by + 1.0 * k), X(bx + face * 0.72 * k), Y(by + 0.9 * k), X(bx + face * 0.66 * k), Y(by + 0.76 * k), X(bx + face * 0.42 * k), Y(by + 0.56 * k)]).fill(col).stroke({ color: C.ink, width: 1.2 });
    G2.poly([X(bx + face * 0.5 * k), Y(by + 1.0 * k), X(bx + face * 0.46 * k), Y(by + 1.2 * k), X(bx + face * 0.56 * k), Y(by + 1.02 * k)]).fill(col).stroke({ color: C.ink, width: 1 });
    G2.moveTo(X(bx - face * 0.42 * k), Y(by + 0.62 * k)).lineTo(X(bx - face * 0.5 * k), Y(by + 0.3 * k)).stroke({ color: C.ink, width: 1.5 });
    G2.moveTo(X(bx), Y(by + 0.8 * k)).lineTo(X(ex), Y(ly)).stroke({ color: C.ink, width: 1.2 });
    // splash where a ladle has just come down
    for (let i = 0; i < p.ladles; i++) if (st[16 + i] < 0.35 && sim.t > 0.5) {
      const r = st[16 + i] / 0.35, sx = PX - LADLE.R * Math.cos((p.rest * Math.PI) / 180);
      for (const d of [-1, 1]) g.moveTo(X(sx + d * 0.1), Y(WL)).lineTo(X(sx + d * (0.2 + 0.3 * r)), Y(WL + 0.35 * (1 - r) + 0.1)).stroke({ color: C.waterLine, width: Math.max(1.5, 0.02 * s), alpha: 1 - r });
    }
  }
}
