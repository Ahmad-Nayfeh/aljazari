// Machine 8 drawn as one page: the reservoir on its stand with the turnip float, the tap, the float chamber with its plug,
// the upright disc of the flow regulator with the onyx on it, and above them the screen of twelve doors with the crescent.
// The chamber and the disc are drawn larger than life beside the reservoir, as a manuscript enlarges what matters.
import { Container, Graphics, Text } from 'pixi.js';
import { CASTLE, type CastleParams, type CastleSim } from '../sim/castle.ts';
import { arc, rect, shape, stroke, type Pt } from './ink.ts';
import { C } from './palette.ts';

const WATER = 0x2c5b82, JET = 0x5d93b5, NIGHT = 0x1b2f4d;
const RES = { x0: 0.10, x1: 0.36, y0: 0.70, y1: 1.20 }, WORK = 0.42; // the working water is drawn WORK high
const CH = { x0: 0.46, x1: 0.58, y0: 0.50, y1: 0.70, level: 0.675 };
const DISC = { x: 0.96, y: 0.36, r: 0.25, real: 0.19 }; // a disc 1 1/2 spans across
const SCREEN = { x0: 0.06, x1: 1.26, y0: 1.29, y1: 1.45 };
const TROUGH = { x0: 0.66, x1: 1.26, y0: 0.03, y1: 0.075 };

export class CastleScene {
  readonly root = new Container();
  private back = new Graphics();
  private dyn = new Graphics();
  private front = new Graphics();
  private labels = new Container();
  private s = 300; private ox = 0; private oy = 0;
  private time = 0;
  private p: CastleParams = { valve: true, onyx: 0.0017, r: 0.09, top: CASTLE.top, angDay: 0, angNight: -1, dayHours: 14.5 };
  private font: string;
  constructor(font: string) { this.font = font; this.root.addChild(this.back, this.dyn, this.front, this.labels); }
  private X(m: number): number { return this.ox + m * this.s; }
  private Y(m: number): number { return this.oy - m * this.s; }
  private P(mx: number, my: number): Pt { return [this.X(mx), this.Y(my)]; }

  layout(x: number, y: number, w: number, h: number): void {
    const ww = 1.32, wh = 1.52;
    this.s = Math.min(w / ww, h / wh);
    this.ox = x + (w - ww * this.s) / 2;
    this.oy = y + h - (h - wh * this.s) / 2;
    this.drawBack();
  }
  reset(p: CastleParams): void { this.p = p; this.time = 0; this.drawBack(); }

  /** where the onyx stands on the drawn disc for a pointer angle (degrees from the top, clockwise) */
  private onyxAt(deg: number): Pt {
    const a = (deg * Math.PI) / 180, rr = (this.p.r / DISC.real) * DISC.r;
    return [DISC.x + Math.sin(a) * rr, DISC.y + Math.cos(a) * rr];
  }

  private drawBack(): void {
    const g = this.back, s = this.s, p = this.p, P = (x: number, y: number): Pt => this.P(x, y);
    g.clear();
    const ink = (pts: Pt[], fill: number, seed: number, lw = 1.4): void => shape(g, pts, { fill, line: C.ink, lineWidth: lw, seed, waver: 0.4 });
    stroke(g, [P(0.03, 0.025), P(1.29, 0.025)], 1.5, C.ink, 800);
    // stand of the reservoir
    for (const x of [RES.x0 + 0.02, RES.x1 - 0.045]) ink(rect(this.X(x), this.Y(RES.y0 - 0.03), 0.025 * s, (RES.y0 - 0.055) * s), C.brown, 801 + x * 10, 1.2);
    ink(rect(this.X(RES.x0 - 0.03), this.Y(RES.y0 - 0.005), (RES.x1 - RES.x0 + 0.06) * s, 0.03 * s), C.brown, 803, 1.3);
    // reservoir: four hammered rings
    ink(rect(this.X(RES.x0 - 0.014), this.Y(RES.y1), (RES.x1 - RES.x0 + 0.028) * s, (RES.y1 - RES.y0 + 0.014) * s), C.orange, 804, 1.6);
    g.rect(this.X(RES.x0), this.Y(RES.y1), (RES.x1 - RES.x0) * s, (RES.y1 - RES.y0) * s).fill(C.paperLight);
    for (let i = 1; i < 4; i++) { const yy = RES.y0 + ((RES.y1 - RES.y0) * i) / 4; g.rect(this.X(RES.x0 - 0.02), this.Y(yy + 0.006), 0.02 * s, 0.012 * s).fill(C.goldShade); g.rect(this.X(RES.x1), this.Y(yy + 0.006), 0.02 * s, 0.012 * s).fill(C.goldShade); }
    // tap: a pipe out of the reservoir's foot, a cock on it, its end bent down
    const ty = RES.y0 + 0.045, tx = (CH.x0 + CH.x1) / 2;
    if (p.valve) {
      ink([P(RES.x1, ty + 0.012), P(tx + 0.02, ty + 0.012), P(tx + 0.02, CH.y1 + 0.012), P(tx + 0.03, CH.y1 - 0.005), P(tx - 0.03, CH.y1 - 0.005), P(tx - 0.02, CH.y1 + 0.012), P(tx - 0.02, ty - 0.012), P(RES.x1, ty - 0.012)], C.gold, 805, 1.2);
      // float chamber, and the pipe from its foot to the back of the disc
      ink(rect(this.X(CH.x0 - 0.012), this.Y(CH.y1), (CH.x1 - CH.x0 + 0.024) * s, (CH.y1 - CH.y0 + 0.012) * s), C.orange, 806, 1.5);
      g.rect(this.X(CH.x0), this.Y(CH.y1), (CH.x1 - CH.x0) * s, (CH.y1 - CH.y0) * s).fill(C.paperLight);
      ink([P(CH.x1, CH.y0 + 0.03), P(CH.x1 + 0.07, CH.y0 + 0.03), P(DISC.x - 0.02, DISC.y + 0.012), P(DISC.x, DISC.y + 0.012), P(DISC.x, DISC.y - 0.012), P(DISC.x - 0.03, DISC.y - 0.012), P(CH.x1 + 0.06, CH.y0 + 0.006), P(CH.x1, CH.y0 + 0.006)], C.gold, 807, 1.1);
    } else {
      // the plain outflow clock: the pipe runs from the reservoir straight to the disc
      ink([P(RES.x1, ty + 0.012), P(RES.x1 + 0.16, ty + 0.012), P(DISC.x - 0.02, DISC.y + 0.012), P(DISC.x, DISC.y + 0.012), P(DISC.x, DISC.y - 0.012), P(DISC.x - 0.03, DISC.y - 0.012), P(RES.x1 + 0.15, ty - 0.012), P(RES.x1, ty - 0.012)], C.gold, 805, 1.2);
    }
    g.circle(this.X(RES.x1 + 0.05), this.Y(ty), 0.02 * s).fill(C.goldLight).stroke({ color: C.ink, width: 1.2 });
    g.rect(this.X(RES.x1 + 0.044), this.Y(ty + 0.05), 0.012 * s, 0.035 * s).fill(C.goldShade).stroke({ color: C.ink, width: 1 });
    // the regulator: a fixed ring with the twelve signs marked off, and its footing
    ink([P(DISC.x - 0.09, 0.075), P(DISC.x + 0.09, 0.075), P(DISC.x + 0.035, DISC.y - DISC.r), P(DISC.x - 0.035, DISC.y - DISC.r)], C.goldShade, 808, 1.2);
    ink(arc(this.X(DISC.x), this.Y(DISC.y), (DISC.r + 0.035) * s, (DISC.r + 0.035) * s, 0, Math.PI * 2, 48), C.gold, 809, 1.6);
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6, r0 = DISC.r + 0.004, r1 = DISC.r + 0.033;
      g.moveTo(this.X(DISC.x + Math.sin(a) * r0), this.Y(DISC.y + Math.cos(a) * r0)).lineTo(this.X(DISC.x + Math.sin(a) * r1), this.Y(DISC.y + Math.cos(a) * r1)).stroke({ color: C.ink, width: i % 3 === 0 ? 2 : 1 });
    }
    // trough under the disc
    ink(rect(this.X(TROUGH.x0), this.Y(TROUGH.y1), (TROUGH.x1 - TROUGH.x0) * s, (TROUGH.y1 - TROUGH.y0) * s), C.blueGrey, 810, 1.2);
    // the screen
    ink(rect(this.X(SCREEN.x0 - 0.015), this.Y(SCREEN.y1 + 0.015), (SCREEN.x1 - SCREEN.x0 + 0.03) * s, (SCREEN.y1 - SCREEN.y0 + 0.03) * s), C.lapis, 811, 1.6);
    // pulley over the reservoir
    g.circle(this.X((RES.x0 + RES.x1) / 2), this.Y(RES.y1 + 0.045), 0.022 * s).fill(C.goldLight).stroke({ color: C.ink, width: 1.2 });
    this.labels.removeChildren();
    const L = (ch: string, mx: number, my: number): void => {
      const t = new Text({ text: ch, style: { fontFamily: this.font, fontSize: Math.max(17, this.s * 0.06), fontWeight: '700', fill: C.vermilion, stroke: { color: 0xebdbb9, width: 3, join: 'round' } } });
      t.anchor.set(0.5); t.position.set(this.X(mx), this.Y(my));
      this.labels.addChild(t);
    };
    L('ا', RES.x0 - 0.06, 1.0); L('ب', RES.x1 + 0.05, ty + 0.13);
    if (p.valve) L('ج', CH.x1 + 0.055, CH.y1 - 0.04);
    L('د', DISC.x + DISC.r + 0.04, DISC.y - DISC.r + 0.02); L('ه', DISC.x + 0.075, DISC.y + 0.15); L('و', SCREEN.x0 + 0.02, SCREEN.y0 - 0.06);
  }

  update(sim: CastleSim, dt: number): void {
    this.time += dt;
    const st = sim.s, s = this.s, p = this.p, g = this.dyn, f = this.front;
    const X = (m: number): number => this.X(m), Y = (m: number): number => this.Y(m);
    g.clear(); f.clear();
    const night = st[3] === 2 || (st[3] === 3 && p.angNight >= 0);
    const running = st[3] < 3 && st[2] < 12;
    // water in the reservoir: a little dead water under the working six spans
    const lvl = RES.y0 + 0.05 + (st[0] / CASTLE.H) * WORK;
    g.rect(X(RES.x0), Y(lvl), (RES.x1 - RES.x0) * s, (lvl - RES.y0) * s).fill(WATER);
    for (let xx = X(RES.x0) + 4; xx < X(RES.x1) - 4; xx += 6) g.rect(xx, Y(lvl) + 2 + Math.sin((xx + this.time * 10) * 0.2), 3, 1).fill({ color: C.waterLine, alpha: 0.6 });
    // the turnip float and its string over the pulley to the crescent
    const fx = (RES.x0 + RES.x1) / 2;
    f.ellipse(X(fx), Y(lvl + 0.012), 0.07 * s, 0.03 * s).fill(C.orpiment).stroke({ color: C.ink, width: 1.2 });
    f.moveTo(X(fx), Y(lvl + 0.042)).lineTo(X(fx), Y(RES.y1 + 0.045)).stroke({ color: C.ink, width: 1 });
    const done = 1 - st[0] / CASTLE.H;
    const dw = (SCREEN.x1 - SCREEN.x0) / 12;
    const cx = SCREEN.x0 + done * (SCREEN.x1 - SCREEN.x0);
    f.moveTo(X(fx), Y(RES.y1 + 0.067)).lineTo(X(fx), Y(SCREEN.y1 + 0.04)).lineTo(X(Math.max(fx, cx)), Y(SCREEN.y1 + 0.04)).stroke({ color: C.ink, width: 0.9, alpha: 0.7 });
    // the screen: sky, twelve doors, the crescent travelling above them
    g.rect(X(SCREEN.x0), Y(SCREEN.y1), (SCREEN.x1 - SCREEN.x0) * s, (SCREEN.y1 - SCREEN.y0) * s).fill(night ? NIGHT : C.paperLight);
    for (let i = 0; i < 12; i++) {
      const x0 = SCREEN.x0 + i * dw + dw * 0.14, w = dw * 0.72, open = i < st[2];
      if (open) {
        f.rect(X(x0), Y(SCREEN.y1 - 0.03), w * s, (SCREEN.y1 - SCREEN.y0 - 0.03) * s).fill(night ? C.orpiment : C.paper).stroke({ color: C.ink, width: 1 });
        // a figure standing in the open door
        f.poly([X(x0 + w * 0.25), Y(SCREEN.y0), X(x0 + w * 0.75), Y(SCREEN.y0), X(x0 + w * 0.62), Y(SCREEN.y0 + 0.075), X(x0 + w * 0.38), Y(SCREEN.y0 + 0.075)]).fill(i % 2 ? C.vermilion : C.verdigris);
        f.circle(X(x0 + w / 2), Y(SCREEN.y0 + 0.092), 0.016 * s).fill(C.skin).stroke({ color: C.ink, width: 0.8 });
      } else {
        f.rect(X(x0), Y(SCREEN.y1 - 0.03), w * s, (SCREEN.y1 - SCREEN.y0 - 0.03) * s).fill(C.vermilion).stroke({ color: C.ink, width: 1 });
        f.moveTo(X(x0 + w / 2), Y(SCREEN.y1 - 0.03)).lineTo(X(x0 + w / 2), Y(SCREEN.y0)).stroke({ color: C.ink, width: 0.8 });
      }
    }
    const cy = SCREEN.y1 + 0.04;
    f.circle(X(cx), Y(cy), 0.03 * s).fill(C.orpiment).stroke({ color: C.ink, width: 1 });
    f.circle(X(cx + 0.012), Y(cy + 0.006), 0.024 * s).fill(C.paper);
    // sun or moon at the end of the screen
    if (night) { f.circle(X(SCREEN.x1 - 0.005), Y(SCREEN.y1 + 0.02), 0.012 * s).fill(C.paperLight); }
    // the float chamber: water, float, conical plug under the tap's mouth
    const disc = this.onyxAt(sim.angle);
    if (p.valve) {
      const tx = (CH.x0 + CH.x1) / 2, z = CH.level + st[1] * 20; // the tiny fall of the level, drawn twenty times over
      g.rect(X(CH.x0), Y(z), (CH.x1 - CH.x0) * s, (z - CH.y0) * s).fill(WATER);
      f.ellipse(X(tx), Y(z - 0.012), 0.045 * s, 0.022 * s).fill(C.orpiment).stroke({ color: C.ink, width: 1.1 });
      f.poly([X(tx - 0.02), Y(z + 0.008), X(tx + 0.02), Y(z + 0.008), X(tx + 0.006), Y(z + 0.036), X(tx - 0.006), Y(z + 0.036)]).fill(C.goldShade).stroke({ color: C.ink, width: 1 });
      if (running && st[10] > 0) g.rect(X(tx - 0.004), Y(CH.y1 - 0.005), 0.008 * s, (CH.y1 - 0.005 - z) * s).fill({ color: JET, alpha: 0.5 });
      // the level of the chamber carried across to the disc, and the head on the onyx marked in red
      for (let xx = CH.x1 + 0.02; xx < DISC.x + DISC.r + 0.03; xx += 0.03) f.moveTo(X(xx), Y(CH.level)).lineTo(X(xx + 0.015), Y(CH.level)).stroke({ color: WATER, width: 1.2, alpha: 0.8 });
      f.moveTo(X(disc[0]), Y(CH.level)).lineTo(X(disc[0]), Y(disc[1])).stroke({ color: C.vermilion, width: Math.max(1.6, 0.006 * s) });
      f.moveTo(X(disc[0] - 0.012), Y(CH.level)).lineTo(X(disc[0] + 0.012), Y(CH.level)).stroke({ color: C.vermilion, width: 1.6 });
    }
    // the disc itself, turned to its mark: the channel from the centre to the onyx, the pointer on the rim
    g.circle(X(DISC.x), Y(DISC.y), DISC.r * s).fill(C.goldLight).stroke({ color: C.ink, width: 1.4 });
    const a = (sim.angle * Math.PI) / 180;
    g.moveTo(X(DISC.x), Y(DISC.y)).lineTo(X(disc[0]), Y(disc[1])).stroke({ color: C.goldShade, width: Math.max(3, 0.014 * s), cap: 'round' });
    g.circle(X(DISC.x), Y(DISC.y), 0.018 * s).fill(C.goldShade).stroke({ color: C.ink, width: 1 });
    const tip: Pt = [DISC.x + Math.sin(a) * (DISC.r + 0.002), DISC.y + Math.cos(a) * (DISC.r + 0.002)], b0: Pt = [DISC.x + Math.sin(a - 0.07) * (DISC.r - 0.045), DISC.y + Math.cos(a - 0.07) * (DISC.r - 0.045)], b1: Pt = [DISC.x + Math.sin(a + 0.07) * (DISC.r - 0.045), DISC.y + Math.cos(a + 0.07) * (DISC.r - 0.045)];
    g.poly([X(tip[0]), Y(tip[1]), X(b0[0]), Y(b0[1]), X(b1[0]), Y(b1[1])]).fill(C.vermilion).stroke({ color: C.ink, width: 0.8 });
    // the jet from the onyx into the trough: thicker when the flow is stronger
    if (running && st[10] > 0) {
      const w = Math.max(1.2, Math.min(5, (st[10] / 2.3e-6) * 0.006 * s));
      f.moveTo(X(disc[0]), Y(disc[1])).lineTo(X(disc[0] + 0.004 * Math.sin(this.time * 9)), Y(TROUGH.y1 - 0.01)).stroke({ color: JET, width: w });
    }
    f.circle(X(disc[0]), Y(disc[1]), Math.max(2.5, 0.012 * s)).fill(C.vermilion).stroke({ color: C.ink, width: 1 });
    const tr = Math.min(TROUGH.y1 - TROUGH.y0 - 0.012, (st[8] / CASTLE.charge) * (TROUGH.y1 - TROUGH.y0 - 0.012));
    if (tr > 0.001) g.rect(X(TROUGH.x0 + 0.008), Y(TROUGH.y0 + 0.006 + tr), (TROUGH.x1 - TROUGH.x0 - 0.016) * s, tr * s).fill(WATER);
  }
}
