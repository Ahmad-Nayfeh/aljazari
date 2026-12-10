// Machine 6 drawn as one page, cut open: the hollow pedestal with its two floats, the basin, the hollow columns,
// the castle with its two doors, and on its roof the peacock: tail tank, ring and valve, body tank, and the siphon in the neck.
import { Container, Graphics, Text } from 'pixi.js';
import { PEACOCK, type PeacockSim } from '../sim/peacock.ts';
import { arc, bez, rect, shape, stroke, type Pt } from './ink.ts';
import { C } from './palette.ts';

const WATER = 0x2c5b82, JET = 0x5d93b5;
const PED = { x0: 0.29, x1: 0.71, floor: 0.04, top: 0.30 };
const BASIN = { x0: 0.08, x1: 0.92, rim: 0.42, bot: 0.31, flat: 0.2 };
const COLS = [0.38, 0.62], CASTLE = { x0: 0.27, x1: 0.73, y0: 0.60, y1: 0.82 }, ROOF = 0.85;
const TANK = { x0: 0.44, x1: 0.64, floor: 0.90, top: 1.17 };
const BEND: Pt = [0.27, TANK.floor + PEACOCK.hb], TIP: Pt = [0.212, TANK.floor - PEACOCK.drop];
const TAIL = { x0: 0.47, x1: 0.80, floor: 1.19, top: 1.26 }, VALVE_X = 0.54;

export class PeacockScene {
  readonly root = new Container();
  private back = new Graphics();
  private dyn = new Graphics();
  private front = new Graphics();
  private labels = new Container();
  private s = 300; private ox = 0; private oy = 0;
  private time = 0;
  private font: string;
  constructor(font: string) { this.font = font; this.root.addChild(this.back, this.dyn, this.front, this.labels); }
  private X(m: number): number { return this.ox + m * this.s; }
  private Y(m: number): number { return this.oy - m * this.s; }
  private P(mx: number, my: number): Pt { return [this.X(mx), this.Y(my)]; }

  layout(x: number, y: number, w: number, h: number): void {
    const ww = 1.0, wh = 1.5;
    this.s = Math.min(w / ww, h / wh);
    this.ox = x + (w - ww * this.s) / 2;
    this.oy = y + h - (h - wh * this.s) / 2;
    this.drawBack();
    this.labels.removeChildren();
    const L = (ch: string, mx: number, my: number): void => {
      const t = new Text({ text: ch, style: { fontFamily: this.font, fontSize: Math.max(17, this.s * 0.055), fontWeight: '700', fill: C.vermilion, stroke: { color: 0xebdbb9, width: 3, join: 'round' } } });
      t.anchor.set(0.5); t.position.set(this.X(mx), this.Y(my));
      this.labels.addChild(t);
    };
    L('ا', TAIL.x1 + 0.06, 1.3); L('ب', VALVE_X - 0.07, 1.36); L('ج', 0.3, 1.14);
    L('د', 0.06, 0.48); L('ه', PED.x1 + 0.06, 0.16); L('و', CASTLE.x1 + 0.06, 0.71);
  }
  reset(_big = false): void { this.time = 0; }

  /** the siphon's path: from the floor of the body, up the neck, over the bend, down the beak */
  private neck(): Pt[] {
    const a: Pt = [TANK.x0 + 0.015, TANK.floor + 0.012];
    return [...bez(this.P(a[0], a[1]), this.P(0.40, 0.93), this.P(0.35, 1.06), this.P(BEND[0] + 0.02, BEND[1]), 12),
      ...bez(this.P(BEND[0] + 0.02, BEND[1]), this.P(0.245, 1.065), this.P(0.225, 1.0), this.P(TIP[0], TIP[1]), 10)];
  }

  private drawBack(): void {
    const g = this.back, s = this.s, P = (x: number, y: number): Pt => this.P(x, y);
    g.clear();
    const ink = (pts: Pt[], fill: number, seed: number, lw = 1.4): void => shape(g, pts, { fill, line: C.ink, lineWidth: lw, seed, waver: 0.4 });
    stroke(g, [P(0.02, 0.025), P(0.98, 0.025)], 1.5, C.ink, 600);
    // pedestal (hollow)
    ink(rect(this.X(PED.x0), this.Y(PED.top), (PED.x1 - PED.x0) * s, (PED.top - 0.025) * s), C.orange, 601, 1.5);
    g.rect(this.X(PED.x0 + 0.015), this.Y(PED.top - 0.01), (PED.x1 - PED.x0 - 0.03) * s, (PED.top - 0.01 - PED.floor) * s).fill(C.paperLight);
    // basin: a wide dish
    const fl = BASIN.flat;
    ink([P(BASIN.x0, BASIN.rim), P(0.5 - fl, BASIN.bot), P(0.5 + fl, BASIN.bot), P(BASIN.x1, BASIN.rim), P(BASIN.x1 - 0.03, BASIN.rim), P(0.5 + fl - 0.01, BASIN.bot + 0.014), P(0.5 - fl + 0.01, BASIN.bot + 0.014), P(BASIN.x0 + 0.03, BASIN.rim)], C.gold, 602, 1.5);
    // hollow columns
    for (const cx of COLS) {
      ink(rect(this.X(cx - 0.022), this.Y(CASTLE.y0), 0.044 * s, (CASTLE.y0 - BASIN.bot - 0.014) * s), C.pink, 603 + cx, 1.2);
      g.rect(this.X(cx - 0.008), this.Y(CASTLE.y0), 0.016 * s, (CASTLE.y0 - BASIN.bot - 0.014) * s).fill(C.paperLight);
      ink(rect(this.X(cx - 0.032), this.Y(BASIN.bot + 0.034), 0.064 * s, 0.02 * s), C.goldShade, 605 + cx, 1);
    }
    // castle: wall, doorways (dark), battlements
    ink(rect(this.X(CASTLE.x0), this.Y(CASTLE.y1), (CASTLE.x1 - CASTLE.x0) * s, (CASTLE.y1 - CASTLE.y0) * s), C.paperLight, 607, 1.5);
    stroke(g, [P(CASTLE.x0 - 0.015, CASTLE.y0), P(CASTLE.x1 + 0.015, CASTLE.y0)], 0.02 * s, C.vermilion, 608);
    for (let i = 0; i < 8; i++) { const bx = CASTLE.x0 + (i * (CASTLE.x1 - CASTLE.x0)) / 8; ink(rect(this.X(bx + 0.006), this.Y(ROOF), ((CASTLE.x1 - CASTLE.x0) / 8 - 0.012) * s, (ROOF - CASTLE.y1) * s), C.lapis, 610 + i, 1); }
    for (const cx of COLS) {
      const w = 0.065;
      g.poly([this.X(cx - w), this.Y(CASTLE.y0 + 0.012), this.X(cx - w), this.Y(0.755), this.X(cx), this.Y(0.795), this.X(cx + w), this.Y(0.755), this.X(cx + w), this.Y(CASTLE.y0 + 0.012)]).fill(C.brown);
    }
    // peacock: legs, body tank (cut open), neck
    for (const lx of [0.5, 0.57]) stroke(g, [P(lx, TANK.floor), P(lx, ROOF)], Math.max(2, 0.012 * s), C.goldShade, 620 + lx);
    stroke(g, this.neck(), Math.max(7, 0.04 * s), C.lapis, 622);
    ink(arc(this.X(BEND[0] + 0.005), this.Y(BEND[1] + 0.004), 0.034 * s, 0.03 * s, 0, Math.PI * 2, 14), C.lapis, 623, 1.2);
    ink([P(BEND[0] - 0.02, BEND[1] - 0.012), P(TIP[0] - 0.012, TIP[1] + 0.03), P(TIP[0] + 0.012, TIP[1] + 0.03), P(BEND[0] + 0.004, BEND[1] - 0.026)], C.orpiment, 624, 1);
    g.circle(this.X(BEND[0] - 0.002), this.Y(BEND[1] + 0.01), Math.max(1.3, 0.006 * s)).fill(C.paperLight);
    for (const k of [-1, 0, 1]) { stroke(g, [P(BEND[0] + 0.01, BEND[1] + 0.03), P(BEND[0] + 0.012 + k * 0.016, BEND[1] + 0.07)], 1, C.ink, 625 + k); g.circle(this.X(BEND[0] + 0.012 + k * 0.016), this.Y(BEND[1] + 0.073), Math.max(1.4, 0.006 * s)).fill(C.vermilion); }
    ink([P(TANK.x0, TANK.floor), P(TANK.x1 - 0.02, TANK.floor), P(TANK.x1 + 0.03, TANK.floor + 0.1), P(TANK.x1 + 0.03, TANK.top), P(TANK.x0 + 0.04, TANK.top), P(TANK.x0 - 0.012, TANK.floor + 0.08)], C.azurite, 630, 1.5);
    // tail tank (a shallow tray) and the fan of feathers above it
    for (let i = 0; i < 9; i++) {
      const a = 0.25 + (i * (Math.PI - 0.5)) / 8, cx = (TAIL.x0 + TAIL.x1) / 2, r = 0.2;
      const tip = P(cx + Math.cos(a) * r, TAIL.top + Math.sin(a) * r);
      stroke(g, [P(cx + Math.cos(a) * 0.05, TAIL.top), tip], Math.max(2, 0.012 * s), C.verdigris, 640 + i);
      g.circle(tip[0], tip[1], Math.max(3, 0.02 * s)).fill(C.lapis).stroke({ color: C.ink, width: 1 });
      g.circle(tip[0], tip[1], Math.max(1.3, 0.008 * s)).fill(C.orpiment);
    }
    ink(rect(this.X(TAIL.x0), this.Y(TAIL.top), (TAIL.x1 - TAIL.x0) * s, (TAIL.top - TANK.top) * s), C.verdigris, 650, 1.4);
  }

  update(sim: PeacockSim, dt: number): void {
    this.time += dt;
    const st = sim.s, s = this.s, g = this.dyn, f = this.front;
    const X = (m: number): number => this.X(m), Y = (m: number): number => this.Y(m), P = (x: number, y: number): Pt => this.P(x, y);
    g.clear(); f.clear();
    const v = sim.p.vessel;
    // inside of the tail tray, and its water
    g.rect(X(TAIL.x0 + 0.01), Y(TAIL.top - 0.004), (TAIL.x1 - TAIL.x0 - 0.02) * s, (TAIL.top - 0.004 - TAIL.floor) * s).fill(C.paperLight);
    if (st[0] > 0.0005) g.rect(X(TAIL.x0 + 0.01), Y(TAIL.floor + st[0]), (TAIL.x1 - TAIL.x0 - 0.02) * s, st[0] * s).fill(WATER);
    // inside of the body, and its water (drawn to scale: the bend is as high above the floor as in the model)
    const inner: Pt[] = [P(TANK.x0 + 0.012, TANK.floor + 0.01), P(TANK.x1 - 0.026, TANK.floor + 0.01), P(TANK.x1 + 0.018, TANK.floor + 0.1), P(TANK.x1 + 0.018, TANK.top - 0.01), P(TANK.x0 + 0.045, TANK.top - 0.01), P(TANK.x0 + 0.002, TANK.floor + 0.08)];
    g.poly(inner.flat()).fill(C.paperLight);
    const lv = Math.min(st[1], TANK.top - TANK.floor - 0.012);
    if (lv > 0.012) {
      const yl = TANK.floor + lv, xl = yl < TANK.floor + 0.08 ? TANK.x0 + 0.012 - 0.01 * ((yl - TANK.floor - 0.01) / 0.07) : TANK.x0 + 0.002 + 0.043 * ((yl - TANK.floor - 0.08) / (TANK.top - 0.01 - TANK.floor - 0.08));
      const xr = yl < TANK.floor + 0.1 ? TANK.x1 - 0.026 + 0.044 * ((yl - TANK.floor - 0.01) / 0.09) : TANK.x1 + 0.018;
      const pts: Pt[] = [P(TANK.x0 + 0.012, TANK.floor + 0.01), P(TANK.x1 - 0.026, TANK.floor + 0.01)];
      if (yl > TANK.floor + 0.1) pts.push(P(TANK.x1 + 0.018, TANK.floor + 0.1));
      pts.push(P(xr, yl), P(xl, yl));
      if (yl > TANK.floor + 0.08) pts.push(P(TANK.x0 + 0.002, TANK.floor + 0.08));
      g.poly(pts.flat()).fill(WATER);
    }
    // a dashed line across the body at the height of the bend
    for (let xx = TANK.x0 + 0.01; xx < TANK.x1 + 0.01; xx += 0.022) g.moveTo(X(xx), Y(BEND[1])).lineTo(X(xx + 0.011), Y(BEND[1])).stroke({ color: C.vermilion, width: 1, alpha: 0.8 });
    // valve and ring: the plug lifts when the ring is pulled
    const open = sim.t > 0 ? Math.min(1, sim.t * 4) : 0, lift = open * 0.022;
    if (st[0] > 0 && open > 0) g.moveTo(X(VALVE_X), Y(TAIL.floor)).lineTo(X(VALVE_X), Y(TANK.floor + Math.max(st[1], 0.012))).stroke({ color: JET, width: Math.max(1.5, 0.008 * s) });
    f.moveTo(X(VALVE_X), Y(TAIL.floor + lift)).lineTo(X(VALVE_X), Y(1.31 + lift)).stroke({ color: C.ink, width: 1.4 });
    f.poly([X(VALVE_X - 0.012), Y(TAIL.floor + 0.012 + lift), X(VALVE_X + 0.012), Y(TAIL.floor + 0.012 + lift), X(VALVE_X + 0.006), Y(TAIL.floor - 0.006 + lift), X(VALVE_X - 0.006), Y(TAIL.floor - 0.006 + lift)]).fill(C.vermilion).stroke({ color: C.ink, width: 1 });
    f.circle(X(VALVE_X), Y(1.33 + lift), Math.max(3, 0.018 * s)).stroke({ color: C.goldShade, width: Math.max(1.6, 0.007 * s) });
    // the siphon tube inside the neck: light when empty, blue as far as the water has come
    const path = this.neck();
    f.moveTo(path[0][0], path[0][1]); for (const q of path) f.lineTo(q[0], q[1]);
    f.stroke({ color: C.paperLight, width: Math.max(2.5, 0.014 * s) });
    const flowing = sim.q > 0;
    const yTop = TANK.floor + Math.min(st[1], PEACOCK.hb);
    f.moveTo(path[0][0], path[0][1]);
    for (const q of path) { if (!flowing && q[1] < Y(yTop)) break; f.lineTo(q[0], q[1]); if (!flowing && q[0] < X(BEND[0] + 0.02)) break; }
    f.stroke({ color: JET, width: Math.max(2, 0.011 * s) });
    // the stream from the beak into the basin
    const bx = TIP[0], by = BASIN.bot + ((BASIN.rim - BASIN.bot) * (0.5 - BASIN.flat - bx)) / (0.5 - BASIN.flat - BASIN.x0) + 0.016;
    if (flowing) {
      const full = st[2] === 1, w = full ? Math.max(1.6, sim.p.bore * s * 1.6) : 1;
      if (full) g.moveTo(X(bx), Y(TIP[1])).lineTo(X(bx + Math.sin(this.time * 9) * 0.002), Y(by)).stroke({ color: JET, width: w });
      else for (let i = 0; i < 4; i++) { const yy = TIP[1] - (((this.time * 0.9 + i * 0.25) % 1) * (TIP[1] - by)); g.circle(X(bx), Y(yy), 1.5).fill(JET); }
      g.moveTo(X(bx), Y(by)).lineTo(X(0.5 - BASIN.flat), Y(BASIN.bot + 0.018)).lineTo(X(0.5), Y(BASIN.bot + 0.018)).stroke({ color: JET, width: Math.max(1, w * 0.6), alpha: 0.9 });
    }
    // waste water: a puddle in the basin, a thread down into the pedestal, the water standing there
    if (st[3] > 1e-6) {
      const d = Math.min(0.03, 0.004 + st[3] / PEACOCK.basin);
      g.rect(X(0.5 - BASIN.flat + 0.012), Y(BASIN.bot + 0.014 + d), (2 * BASIN.flat - 0.024) * s, d * s).fill(WATER);
      g.moveTo(X(0.5), Y(BASIN.bot)).lineTo(X(0.5), Y(PED.floor + sim.pedestal)).stroke({ color: JET, width: Math.max(1.5, 0.008 * s) });
    }
    const hp = Math.min(sim.pedestal, PED.top - PED.floor - 0.012);
    if (hp > 0.001) g.rect(X(PED.x0 + 0.015), Y(PED.floor + hp), (PED.x1 - PED.x0 - 0.03) * s, hp * s).fill(WATER);
    // floats, rods, slaves and doors
    for (let i = 0; i < 2; i++) {
      const cx = COLS[i], fh = i === 0 ? sim.p.float1 : sim.p.float2, out = st[8 + i];
      if (fh > 0) {
        const up = out * 0.03, fy = PED.floor + fh + up;
        f.rect(X(cx - 0.035), Y(fy), 0.07 * s, 0.022 * s).fill(C.orpiment).stroke({ color: C.ink, width: 1.1 });
        f.moveTo(X(cx), Y(fy)).lineTo(X(cx), Y(CASTLE.y0 + 0.02 + up)).stroke({ color: C.ink, width: 1.2 });
        // the mark that shows where this float waits
        g.moveTo(X(PED.x1 - 0.015), Y(PED.floor + fh)).lineTo(X(PED.x1 - 0.045), Y(PED.floor + fh)).stroke({ color: C.vermilion, width: 1.2 });
      }
      if (out > 0.02) {
        // the slave: robe, head, and what is carried
        const y0 = CASTLE.y0 + 0.014, robe = i === 0 ? C.vermilion : C.verdigris;
        g.poly([X(cx - 0.04), Y(y0), X(cx + 0.04), Y(y0), X(cx + 0.022), Y(y0 + 0.105), X(cx - 0.022), Y(y0 + 0.105)]).fill(robe).stroke({ color: C.ink, width: 1.1 });
        g.circle(X(cx), Y(y0 + 0.125), 0.02 * s).fill(C.skin).stroke({ color: C.ink, width: 1 });
        g.rect(X(cx - 0.022), Y(y0 + 0.15), 0.044 * s, 0.012 * s).fill(C.paperLight).stroke({ color: C.ink, width: 0.8 });
        if (i === 0) { g.poly([X(cx - 0.03), Y(y0 + 0.075), X(cx + 0.03), Y(y0 + 0.075), X(cx + 0.018), Y(y0 + 0.05), X(cx - 0.018), Y(y0 + 0.05)]).fill(C.goldLight).stroke({ color: C.ink, width: 1 }); g.ellipse(X(cx), Y(y0 + 0.078), 0.022 * s, 0.007 * s).fill(C.olive); }
        else g.poly([X(cx - 0.034), Y(y0 + 0.085), X(cx + 0.034), Y(y0 + 0.085), X(cx + 0.034), Y(y0 + 0.03), X(cx + 0.012), Y(y0 + 0.03), X(cx + 0.012), Y(y0 + 0.07), X(cx - 0.034), Y(y0 + 0.07)]).fill(C.paperLight).stroke({ color: C.ink, width: 1 });
      }
      // two door leaves, swinging open
      const w = 0.065 * (1 - out * 0.86);
      for (const sd of [-1, 1]) f.rect(X(sd === -1 ? cx - 0.065 : cx + 0.065 - w), Y(0.755), w * s, (0.755 - CASTLE.y0 - 0.012) * s).fill(C.gold).stroke({ color: C.ink, width: 1.1 });
    }
    void v;
  }
}
