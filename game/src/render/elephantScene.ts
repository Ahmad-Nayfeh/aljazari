// Machine 3 drawn as one page: the elephant with a window cut in its side to show the tank and the bowl,
// the scribe and his scale, the castle with its bird, hour dial and Balance, two falcons, two serpents on their axles,
// two vases and the mahout. The left-hand set mirrors the right-hand one about the castle's centre line.
import { Container, Graphics, Text } from 'pixi.js';
import { CLOCK, ClockPhase, type ElephantSim } from '../sim/elephant.ts';
import { arc, bez, rect, shape, stroke, type Pt } from './ink.ts';
import { C } from './palette.ts';

const WATER = 0x2c5b82;
const TANK = { x0: 0.53, x1: 0.87, bot: 0.29, top: 0.63, level: 0.56 }, BOWL_X = 0.70;
const AXLE = { x: 0.86, y: 1.10 }, FLOOR_Y = 0.82, VASE = { x: 1.01, y: 0.74 }, SCRIBE = { x: 0.585, y: 0.855 };
const BEAK = { x: 1.053, y: 1.375 }, BIRD = { x: 0.71, y: 1.745 }, MAHOUT = { x: 1.16, y: 0.80 };
const MID = 0.71, BAL = { x: 0.71, y: 1.505 }, DIAL = { x: 0.71, y: 1.612, r: 0.092 };

export class ElephantScene {
  readonly root = new Container();
  private inner = new Container();
  private clipG = new Graphics();
  private frameG = new Graphics();
  private back = new Graphics();
  private dyn = new Graphics();
  private serpent = new Graphics();
  private serpentL = new Graphics();
  private front = new Graphics();
  private labels = new Container();
  private s = 300; private ox = 0; private oy = 0; private x0 = 0; private y0 = 0;
  private time = 0; private seen = 0;
  private ring = 9; private spin = 9; private sing = 9; private strike = 9;
  private font: string;
  view: 'low' | 'all' = 'all';
  tail = 0.04;
  /** lead ball of the Balance (kg): drawn larger when heavier */
  lead = 0.015;

  constructor(font: string) {
    this.font = font;
    this.inner.addChild(this.back, this.dyn, this.serpentL, this.serpent, this.front, this.labels);
    this.root.addChild(this.inner, this.clipG, this.frameG);
  }
  private X(m: number): number { return this.ox + (m - this.x0) * this.s; }
  private Y(m: number): number { return this.oy - (m - this.y0) * this.s; }
  private P(mx: number, my: number): Pt { return [this.X(mx), this.Y(my)]; }

  layout(x: number, y: number, w: number, h: number): void {
    const v = this.view === 'low' ? { x0: 0.26, x1: 1.14, y0: 0.22, y1: 1.08 } : { x0: 0.14, x1: 1.5, y0: -0.03, y1: 1.84 };
    const ww = v.x1 - v.x0, wh = v.y1 - v.y0;
    this.s = Math.min(w / ww, h / wh);
    this.x0 = v.x0; this.y0 = v.y0;
    this.ox = x + (w - ww * this.s) / 2;
    this.oy = y + h - (h - wh * this.s) / 2;
    // the detail view is a window onto the page: clip it and rule a frame round it
    this.clipG.clear(); this.frameG.clear();
    if (this.view === 'low') {
      const fw = ww * this.s, fh = wh * this.s, fx = this.ox, fy = this.oy - fh;
      this.clipG.rect(fx, fy, fw, fh).fill(0xffffff);
      this.inner.mask = this.clipG;
      stroke(this.frameG, [[fx, fy], [fx + fw, fy], [fx + fw, fy + fh], [fx, fy + fh]], 1.6, C.ink, 399, true);
    } else this.inner.mask = null;
    this.drawBack();
    this.drawSerpent();
    this.labels.removeChildren();
    const all = this.view === 'all';
    const L = (ch: string, mx: number, my: number, on: boolean): void => {
      if (!on) return;
      const t = new Text({ text: ch, style: { fontFamily: this.font, fontSize: Math.max(17, this.s * 0.05), fontWeight: '700', fill: C.vermilion, stroke: { color: 0xebdbb9, width: 3, join: 'round' } } });
      t.anchor.set(0.5); t.position.set(this.X(mx), this.Y(my));
      this.labels.addChild(t);
    };
    L('ا', TANK.x0 - 0.045, 0.45, true);
    L('ب', SCRIBE.x - 0.13, 0.93, true);
    L('ج', AXLE.x + 0.06, 1.1, all);
    L('د', 1.13, 1.5, all);
    L('ه', 1.03, 0.9, all);
    L('و', MID, 1.405, all);
  }
  reset(): void { this.seen = 0; this.ring = this.spin = this.sing = this.strike = 9; this.drawSerpent(); }

  private drawBack(): void {
    const g = this.back, s = this.s, P = (x: number, y: number): Pt => this.P(x, y);
    g.clear();
    const ink = (pts: Pt[], fill: number, seed: number, lw = 1.5): void => shape(g, pts, { fill, line: C.ink, lineWidth: lw, seed, waver: 0.5 });
    const grey = C.blueGrey;
    // ground
    stroke(g, [P(0.1, 0), P(1.55, 0)], 1.6, C.ink, 300);
    // tail, far legs, body, near legs
    stroke(g, bez(P(0.27, 0.62), P(0.2, 0.6), P(0.19, 0.42), P(0.22, 0.3), 10), 0.022 * s, grey, 301);
    stroke(g, bez(P(0.27, 0.62), P(0.2, 0.6), P(0.19, 0.42), P(0.22, 0.3), 10), 1.2, C.ink, 302);
    for (const lx of [0.46, 0.98]) ink([P(lx - 0.055, 0.4), P(lx - 0.06, 0.02), P(lx - 0.07, 0), P(lx + 0.07, 0), P(lx + 0.06, 0.02), P(lx + 0.055, 0.4)], 0x5f6470, 303 + lx);
    ink(arc(this.X(0.7), this.Y(0.53), 0.46 * s, 0.3 * s, 0, Math.PI * 2, 30), grey, 305, 1.7);
    for (const lx of [0.36, 0.88]) {
      ink([P(lx - 0.06, 0.42), P(lx - 0.065, 0.02), P(lx - 0.075, 0), P(lx + 0.075, 0), P(lx + 0.065, 0.02), P(lx + 0.06, 0.42)], grey, 306 + lx);
      for (const tx of [-0.045, -0.015, 0.015, 0.045]) g.ellipse(this.X(lx + tx), this.Y(0.012), 0.011 * s, 0.009 * s).fill(C.paperLight).stroke({ color: C.ink, width: 0.8 });
    }
    // head, trunk, tusk, ear, eye
    stroke(g, bez(P(1.33, 0.6), P(1.44, 0.5), P(1.36, 0.28), P(1.43, 0.14), 12), 0.075 * s, grey, 310);
    stroke(g, bez(P(1.365, 0.6), P(1.48, 0.5), P(1.4, 0.28), P(1.47, 0.13), 12), 1.3, C.ink, 311);
    stroke(g, bez(P(1.295, 0.58), P(1.4, 0.48), P(1.32, 0.28), P(1.39, 0.14), 12), 1.3, C.ink, 312);
    ink(arc(this.X(1.2), this.Y(0.63), 0.17 * s, 0.17 * s, 0, Math.PI * 2, 24), grey, 313, 1.6);
    ink([...bez(P(1.27, 0.52), P(1.34, 0.46), P(1.42, 0.5), P(1.46, 0.58), 8), ...bez(P(1.45, 0.56), P(1.4, 0.5), P(1.34, 0.5), P(1.29, 0.55), 8)], C.paperLight, 314, 1.1);
    ink(arc(this.X(1.1), this.Y(0.64), 0.085 * s, 0.13 * s, 0, Math.PI * 2, 18), 0x7d828e, 315, 1.3);
    g.circle(this.X(1.265), this.Y(0.68), 0.012 * s).fill(C.paperLight).stroke({ color: C.ink, width: 1 });
    g.circle(this.X(1.268), this.Y(0.68), 0.005 * s).fill(C.ink);
    // saddle cloth over the back
    ink([...arc(this.X(0.7), this.Y(0.53), 0.43 * s, 0.3 * s, Math.PI * 1.13, Math.PI * 1.87, 16), P(1.03, 0.66), P(0.37, 0.66)], C.vermilion, 320, 1.4);
    stroke(g, [P(0.37, 0.665), P(1.03, 0.665)], 0.016 * s, C.goldLight, 321);
    for (let x = 0.4; x < 1.02; x += 0.045) g.circle(this.X(x), this.Y(0.642), 0.006 * s).fill(C.gold);
    // the window cut in the elephant's side: the tank
    g.roundRect(this.X(TANK.x0 - 0.02), this.Y(TANK.top + 0.005), (TANK.x1 - TANK.x0 + 0.04) * s, (TANK.top - TANK.bot + 0.03) * s, 6).fill(C.paperLight).stroke({ color: C.ink, width: 1.4 });
    ink([P(TANK.x0 - 0.008, TANK.top - 0.02), P(TANK.x0 - 0.008, TANK.bot - 0.008), P(TANK.x1 + 0.008, TANK.bot - 0.008), P(TANK.x1 + 0.008, TANK.top - 0.02), P(TANK.x1, TANK.top - 0.02), P(TANK.x1, TANK.bot), P(TANK.x0, TANK.bot), P(TANK.x0, TANK.top - 0.02)], C.gold, 322, 1.2);
    // platform
    ink(rect(this.X(0.35), this.Y(FLOOR_Y + 0.028), 0.72 * s, 0.028 * s), C.orange, 330, 1.4);
    if (this.view === 'all') {
      // pillars, castle, dome
      for (const px of [0.445, 0.975]) { ink(rect(this.X(px - 0.016), this.Y(1.42), 0.032 * s, (1.42 - FLOOR_Y - 0.028) * s), C.gold, 331 + px, 1.2); ink(rect(this.X(px - 0.028), this.Y(1.42), 0.056 * s, 0.022 * s), C.goldShade, 333 + px, 1); }
      ink(rect(this.X(0.39), this.Y(1.6), 0.65 * s, 0.18 * s), C.vermilion, 335, 1.5);
      for (let x = 0.45; x < 1.0; x += 0.11) ink([P(x - 0.032, 1.44), P(x - 0.032, 1.52), ...arc(this.X(x), this.Y(1.52), 0.032 * s, 0.035 * s, Math.PI, Math.PI * 2, 8), P(x + 0.032, 1.44)], C.lapis, 336 + x, 1);
      stroke(g, [P(0.39, 1.6), P(1.04, 1.6)], 0.014 * s, C.goldLight, 340);
      ink([...arc(this.X(0.71), this.Y(1.61), 0.13 * s, 0.12 * s, Math.PI, Math.PI * 2, 14)], C.lapis, 341, 1.4);
      // falcon's head under the castle's corner
      for (const sd of [1, -1]) {
        const Q = (x: number, y: number): Pt => P(MID + sd * (x - MID), y);
        ink([Q(1.01, 1.44), Q(1.06, 1.44), Q(1.072, 1.41), Q(BEAK.x + 0.012, BEAK.y + 0.012), Q(BEAK.x, BEAK.y - 0.012), Q(1.025, 1.4)], C.brown, 342 + sd, 1.2);
        g.circle(Q(1.045, 1.422)[0], Q(1.045, 1.422)[1], 0.006 * s).fill(C.goldLight).stroke({ color: C.ink, width: 0.8 });
        // vase with the cymbal inside
        ink([Q(VASE.x - 0.035, VASE.y + 0.07), Q(VASE.x - 0.05, VASE.y), Q(VASE.x - 0.03, VASE.y - 0.07), Q(VASE.x + 0.03, VASE.y - 0.07), Q(VASE.x + 0.05, VASE.y), Q(VASE.x + 0.035, VASE.y + 0.07)], C.verdigris, 343 + sd, 1.3);
        stroke(g, [Q(VASE.x - 0.03, VASE.y - 0.03), Q(VASE.x + 0.03, VASE.y - 0.03)], 2.2, C.goldLight, 344 + sd);
        // axle post of the serpent
        const ax = Q(AXLE.x, AXLE.y);
        ink(rect(ax[0] - 0.012 * s, ax[1], 0.024 * s, (AXLE.y - FLOOR_Y - 0.028) * s), C.goldShade, 345 + sd, 1.1);
      }
      // the hour dial on the dome: fifteen holes (their filling is drawn each frame)
      stroke(g, arc(this.X(DIAL.x), this.Y(DIAL.y), (DIAL.r + 0.016) * s, (DIAL.r + 0.016) * s * 0.92, Math.PI, Math.PI * 2, 18), 1, C.goldLight, 346);
      // the Balance behind an opening in the castle wall
      g.roundRect(this.X(BAL.x - 0.085), this.Y(BAL.y + 0.055), 0.17 * s, 0.1 * s, 4).fill(C.paperLight).stroke({ color: C.ink, width: 1.2 });
    }
    // scribe: seated, with his scale of 7.5 divisions before him
    const sx = SCRIBE.x, sy = SCRIBE.y;
    ink([...bez(P(sx - 0.06, sy), P(sx - 0.055, sy + 0.07), P(sx - 0.03, sy + 0.11), P(sx - 0.018, sy + 0.115), 6), ...bez(P(sx + 0.018, sy + 0.115), P(sx + 0.03, sy + 0.11), P(sx + 0.055, sy + 0.07), P(sx + 0.07, sy), 6)], C.lapis, 350, 1.3);
    ink(arc(this.X(sx), this.Y(sy + 0.14), 0.026 * s, 0.028 * s, 0, Math.PI * 2, 14), C.skin, 351, 1.1);
    ink([...arc(this.X(sx), this.Y(sy + 0.152), 0.031 * s, 0.024 * s, Math.PI, Math.PI * 2, 10)], C.paperLight, 352, 1.1);
    g.circle(this.X(sx + 0.012), this.Y(sy + 0.14), 1).fill(C.ink);
    const cx = sx + 0.17, cy = sy + 0.005, r = 0.095;
    stroke(g, arc(this.X(cx), this.Y(cy), r * s, r * s, Math.PI, Math.PI * 2, 20), 1.4, C.ink, 353);
    for (let i = 0; i <= 15; i++) {
      const a = Math.PI - (i / 15) * Math.PI, r1 = i % 2 ? r * 0.93 : r * 0.86;
      g.moveTo(this.X(cx + r * Math.cos(a)), this.Y(cy + r * Math.sin(a))).lineTo(this.X(cx + r1 * Math.cos(a)), this.Y(cy + r1 * Math.sin(a))).stroke({ color: C.ink, width: i % 2 ? 0.8 : 1.3 });
    }
    // mahout on the neck
    const mx = MAHOUT.x, my = MAHOUT.y;
    ink([...bez(P(mx - 0.05, my), P(mx - 0.045, my + 0.07), P(mx - 0.025, my + 0.115), P(mx - 0.016, my + 0.12), 6), ...bez(P(mx + 0.016, my + 0.12), P(mx + 0.028, my + 0.11), P(mx + 0.05, my + 0.07), P(mx + 0.055, my), 6)], C.orpiment, 360, 1.3);
    ink(arc(this.X(mx), this.Y(my + 0.146), 0.026 * s, 0.028 * s, 0, Math.PI * 2, 14), C.skin, 361, 1.1);
    ink([...arc(this.X(mx), this.Y(my + 0.158), 0.031 * s, 0.026 * s, Math.PI, Math.PI * 2, 10)], C.vermilion, 362, 1.1);
    g.circle(this.X(mx + 0.012), this.Y(my + 0.146), 1).fill(C.ink);
  }

  private drawSerpent(): void {
    this.drawOneSerpent(this.serpent, 1);
    this.drawOneSerpent(this.serpentL, -1);
  }
  private drawOneSerpent(g: Graphics, sd: number): void {
    const s = this.s;
    g.clear();
    if (this.view !== 'all') return;
    // local frame at the axle, at rest (head up to the right, 50 deg); y up is negative px
    const c = Math.cos(CLOCK.rest), sn = Math.sin(CLOCK.rest);
    const at = (along: number, side: number): Pt => [(along * c - side * sn) * s, -(along * sn + side * c) * s];
    const body: Pt[] = [];
    for (let i = 0; i <= 26; i++) { const u = -CLOCK.tailArm + ((CLOCK.arm + CLOCK.tailArm) * i) / 26; body.push(at(u, 0.028 * Math.sin(u * 22) * (1 - Math.abs(u) / 0.5))); }
    stroke(g, body, 0.034 * s, C.verdigris, 370);
    stroke(g, body.map(([x, y]) => [x, y] as Pt), 1.1, C.ink, 371, false, 0.55);
    for (let i = 3; i < 24; i += 2) g.circle(body[i][0], body[i][1], 0.006 * s).fill(C.orpiment);
    // head: open jaws
    shape(g, [at(CLOCK.arm - 0.035, 0.022), at(CLOCK.arm + 0.035, 0.034), at(CLOCK.arm + 0.005, 0.004), at(CLOCK.arm + 0.035, -0.03), at(CLOCK.arm - 0.035, -0.022)], { fill: C.verdigris, line: C.ink, lineWidth: 1.3, seed: 372, waver: 0.3 });
    g.circle(at(CLOCK.arm - 0.012, 0.012)[0], at(CLOCK.arm - 0.012, 0.012)[1], 0.006 * s).fill(C.goldLight).stroke({ color: C.ink, width: 0.8 });
    // tail weight: its size shows the chosen weight
    const tw = at(-CLOCK.tailArm, 0), tr = (0.008 + 0.05 * Math.sqrt(this.tail)) * s;
    g.circle(tw[0], tw[1], tr).fill(C.goldShade).stroke({ color: C.ink, width: 1.2 });
    g.circle(0, 0, 0.012 * s).fill(C.ink);
    g.circle(0, 0, 0.005 * s).fill(C.goldLight);
    g.position.set(this.X(MID + sd * (AXLE.x - MID)), this.Y(AXLE.y));
    g.scale.x = sd;
  }

  update(sim: ElephantSim, dt: number): void {
    this.time += dt; this.ring += dt; this.spin += dt; this.sing += dt; this.strike += dt;
    for (; this.seen < sim.events.length; this.seen++) {
      const k = sim.events[this.seen].kind;
      if (k === 'founder') this.sing = 0;
      else if (k === 'release') this.spin = 0;
      else if (k === 'cymbal') { this.ring = 0; this.strike = 0; }
    }
    const st = sim.s, s = this.s, g = this.dyn, X = (m: number): number => this.X(m), Y = (m: number): number => this.Y(m);
    const all = this.view === 'all';
    g.clear();
    // tank water
    const yw = Y(TANK.level) + Math.sin(this.time * 1.3) * 0.5;
    g.rect(X(TANK.x0), yw, (TANK.x1 - TANK.x0) * s, Y(TANK.bot) - yw).fill(WATER);
    for (let y = yw + 6; y < Y(TANK.bot) - 2; y += 8) {
      g.moveTo(X(TANK.x0) + 3, y);
      for (let x = X(TANK.x0) + 3; x < X(TANK.x1) - 3; x += 4) g.lineTo(x, y + Math.sin((x + this.time * 5 + y) * 0.2) * 1.2);
      g.stroke({ color: C.waterLine, width: 1, alpha: 0.5 });
    }
    // the bowl: floating, going down, lying sunk, or tilted up and emptied by the chain
    const R = CLOCK.R, ph = st[3];
    const lift = st[8] === 1 ? 1 : Math.max(0, Math.min(1, (st[5] - CLOCK.slack) / (CLOCK.swing - CLOCK.slack)));
    let bottom = TANK.level - st[1];
    if (ph === ClockPhase.Sinking) bottom = TANK.level - R - (TANK.level - R - TANK.bot) * Math.min(1, st[4] / CLOCK.tSink);
    else if (ph !== ClockPhase.Float) bottom = TANK.bot + lift * (TANK.level - R * 0.4 - TANK.bot);
    const tilt = ph === ClockPhase.Float || ph === ClockPhase.Sinking ? 0 : lift * 1.35;
    const cxp = X(BOWL_X), cyp = Y(bottom + R);
    const rot = (a: number): Pt => [cxp + Math.cos(a + tilt) * R * s, cyp + Math.sin(a + tilt) * R * s];
    const hemi: Pt[] = [];
    for (let i = 0; i <= 18; i++) hemi.push(rot((i / 18) * Math.PI));
    // water inside the bowl (level z above its bottom), hidden once tilted
    if (st[2] > 0.002 && tilt < 0.3) {
      const z = Math.min(st[2], R), half = Math.sqrt(Math.max(0, R * R - (R - z) * (R - z)));
      const a0 = Math.acos(Math.min(1, half / R));
      const pts: number[] = [];
      for (let i = 0; i <= 12; i++) { const a = a0 + ((Math.PI - 2 * a0) * i) / 12; pts.push(cxp + Math.cos(a) * R * s, cyp + Math.sin(a) * R * s); }
      g.poly(pts).fill(0x356a92);
    }
    stroke(g, hemi, 2.6, C.goldShade, 380);
    stroke(g, hemi, 1.0, C.ink, 381, false, 0.6);
    g.circle(rot(Math.PI / 2)[0], rot(Math.PI / 2)[1], 2.2).fill(C.ink); // the onyx
    if (lift > 0.25 && lift < 1 && st[7] === 1) { const e = rot(0); g.moveTo(e[0], e[1]).lineTo(e[0] + 4, Y(TANK.level)).stroke({ color: WATER, width: 3, alpha: 0.9 }); }
    // string to the scribe and chain to the serpent
    const rim = rot(Math.PI);
    g.moveTo(rot(0)[0], rot(0)[1]).lineTo(X(SCRIBE.x + 0.17), Y(FLOOR_Y)).stroke({ color: C.ink, width: 0.8, alpha: 0.7 });
    if (all) {
      const side = st[11];
      for (const sd of [1, -1]) {
        // the chain of the working serpent hauls; the other hangs slack
        const ax = X(MID + sd * (AXLE.x - 0.02 - MID)), ay = Y(AXLE.y - 0.02), slackness = ph === ClockPhase.Float || sd !== side ? 10 : (1 - lift) * 3;
        g.moveTo(rim[0], rim[1]).quadraticCurveTo((rim[0] + ax) / 2 - slackness * sd, (rim[1] + ay) / 2 + slackness, ax, ay).stroke({ color: C.ink, width: 1.1 });
      }
      // centre chain up through the floor to the ball release in the castle
      g.moveTo(cxp, cyp - R * s * 0.2).lineTo(X(MID - 0.005), Y(1.42)).stroke({ color: C.ink, width: 0.8, alpha: 0.6 });
    }
    // the scribe's pen
    const pcx = SCRIBE.x + 0.17, pcy = SCRIBE.y + 0.005, pa = Math.PI - (sim.pen / 7.5) * Math.PI;
    g.moveTo(X(pcx), Y(pcy)).lineTo(X(pcx + 0.085 * Math.cos(pa)), Y(pcy + 0.085 * Math.sin(pa))).stroke({ color: C.vermilion, width: 2.2 });
    g.circle(X(pcx), Y(pcy), 3).fill(C.ink);
    stroke(g, [[X(SCRIBE.x + 0.02), Y(SCRIBE.y + 0.085)], [X(pcx - 0.01), Y(pcy + 0.01)]], 0.014 * s, C.lapis, 382);
    const f = this.front;
    f.clear();
    if (!all) return;
    const side = st[11], mx = (x: number): number => X(MID + side * (x - MID));
    this.serpent.rotation = side === 1 ? st[5] : 0;
    this.serpentL.rotation = side === -1 ? -st[5] : 0;
    // hour dial: one hole whitens for each full hour (two balls)
    for (let i = 0; i < 15; i++) {
      const a = Math.PI - ((i + 0.5) / 15) * Math.PI, full = st[9] >= 2 * (i + 1), half = !full && st[9] >= 2 * i + 1;
      f.circle(X(DIAL.x + DIAL.r * Math.cos(a)), Y(DIAL.y + DIAL.r * 0.92 * Math.sin(a)), Math.max(1.6, 0.0075 * s)).fill(full ? C.paperLight : half ? C.goldLight : C.ink).stroke({ color: C.ink, width: 0.7 });
    }
    // the Balance: a V-shaped channel on an axle, leaning to the side the next ball will take; the lead ball lies at its low end
    const lean = st[12] * 0.32, bc = Math.cos(lean), bs = Math.sin(lean), bw = 0.06;
    const B = (u: number, v: number): Pt => [X(BAL.x + u * bc + v * bs), Y(BAL.y - u * bs + v * bc)];
    stroke(f, [B(-bw, 0.018), B(0, 0), B(bw, 0.018)], 2.4, C.goldShade, 393);
    stroke(f, [B(-bw, 0.018), B(0, 0), B(bw, 0.018)], 0.9, C.ink, 394);
    const lb = B(st[12] * (bw - 0.012), -0.012);
    f.circle(lb[0], lb[1], Math.max(2, (0.004 + 0.022 * Math.sqrt(this.lead)) * s)).fill(0x5f6470).stroke({ color: C.ink, width: 0.9 });
    f.circle(B(0, 0)[0], B(0, 0)[1], 2).fill(C.ink);
    // the ball
    let bx = -1, by = 0;
    if (ph === ClockPhase.BallFalling) { const u = st[4] / CLOCK.tFall; bx = MID + 0.06 + (BEAK.x - MID - 0.06) * Math.min(1, u * 1.6); by = u < 0.6 ? 1.5 - 0.1 * (u / 0.6) : BEAK.y + 0.025 - (u - 0.6) * 0.14; }
    else if (st[7] === 1) { const a = CLOCK.rest - st[5]; bx = AXLE.x + (CLOCK.arm + 0.005) * Math.cos(a); by = AXLE.y + (CLOCK.arm + 0.005) * Math.sin(a); }
    else if (st[10] >= 0) { const u = st[10] / CLOCK.tVase, a = CLOCK.rest - CLOCK.ballOut; bx = AXLE.x + CLOCK.arm * Math.cos(a) + (VASE.x - AXLE.x - CLOCK.arm * Math.cos(a)) * u; by = AXLE.y + CLOCK.arm * Math.sin(a) - (AXLE.y + CLOCK.arm * Math.sin(a) - VASE.y) * u * u; }
    if (bx > 0) f.circle(mx(bx), Y(by), Math.max(3, 0.016 * s)).fill(C.goldLight).stroke({ color: C.ink, width: 1.1 });
    // cymbal rings
    if (this.ring < 0.9) for (let k = 0; k < 3; k++) { const rr = (0.03 + this.ring * 0.12 + k * 0.025) * s; f.arc(mx(VASE.x), Y(VASE.y), rr, Math.PI * 1.15, Math.PI * 1.85).stroke({ color: C.vermilion, width: 1.3, alpha: Math.max(0, 1 - this.ring / 0.9) }); f.moveTo(0, 0); }
    // mahout's arm and mallet: strikes when the cymbal sounds
    const up = this.strike < 0.35 ? this.strike / 0.35 : 1, ang = 2.2 - 1.3 * (1 - up) * (this.strike < 0.35 ? 1 : 0) - (this.strike < 0.35 ? 0 : 0);
    const hx = MAHOUT.x - 0.02 + 0.1 * Math.cos(ang), hy = MAHOUT.y + 0.09 + 0.1 * Math.sin(ang);
    stroke(f, [[X(MAHOUT.x - 0.015), Y(MAHOUT.y + 0.095)], [X(hx), Y(hy)]], 0.014 * s, C.orpiment, 390);
    stroke(f, [[X(hx), Y(hy)], [X(hx - 0.05 * Math.sin(ang)), Y(hy + 0.05 * Math.cos(ang))]], 2, C.ink, 391);
    // bird on the dome: turns when a ball is released, sings when the bowl founders
    const turn = this.spin < 1.5 ? Math.cos(this.spin * 9) : 1;
    shape(f, [[X(BIRD.x - 0.05 * turn), Y(BIRD.y + 0.01)], [X(BIRD.x - 0.01 * turn), Y(BIRD.y + 0.045)], [X(BIRD.x + 0.035 * turn), Y(BIRD.y + 0.05)], [X(BIRD.x + 0.06 * turn), Y(BIRD.y + 0.035)], [X(BIRD.x + 0.035 * turn), Y(BIRD.y + 0.02)], [X(BIRD.x + 0.01 * turn), Y(BIRD.y - 0.01)]], { fill: C.orpiment, line: C.ink, lineWidth: 1.2, seed: 392, waver: 0.2 });
    f.moveTo(X(BIRD.x), Y(BIRD.y - 0.01)).lineTo(X(BIRD.x), Y(1.73)).stroke({ color: C.ink, width: 1.2 });
    if (this.sing < 1.2) for (let k = 0; k < 3; k++) { const rr = (0.05 + ((this.sing * 1.5 + k / 3) % 1) * 0.09) * s; f.arc(X(BIRD.x + 0.06), Y(BIRD.y + 0.04), rr, -0.7, 0.5).stroke({ color: C.vermilion, width: 1.3, alpha: 0.8 }); f.moveTo(0, 0); }
  }
}
