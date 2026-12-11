// Machine 10 drawn as one page: the candle-holder, the sheath cut open to show the candle on its dish, the lead weight and
// its strings over the pulleys, the channel of balls beside the candle, the cap and the flame, the falcon at the foot and the
// swordsman on his bracket. Heights are to one scale; widths are drawn generously so the inside can be read.
import { Container, Graphics, Text } from 'pixi.js';
import type { CandleParams, CandleSim } from '../sim/candle.ts';
import { rect, shape, stroke, type Pt } from './ink.ts';
import { C } from './palette.ts';

const SC = 1.1; // view units for a metre of height
const CX = 0.5, FLOOR = 0.1, TOP = 1.2, HALF = 0.115; // sheath: centre, inside floor, top (under the cap), half width
const PED = 0.5; // top of the pedestal

export class CandleScene {
  readonly root = new Container();
  private back = new Graphics();
  private dyn = new Graphics();
  private labels = new Container();
  private s = 300; private ox = 0; private oy = 0;
  private time = 0; private swing = 0; private fall = 9; private lastBalls = 0;
  private p: CandleParams = { dia: 0.041, wick: 2, chamber: 0.0237, lead: 1.2, counter: 0.024, ball: 0.036, hours: 14 };
  private moving: Record<string, Text> = {};
  private font: string;
  constructor(font: string) { this.font = font; this.root.addChild(this.back, this.dyn, this.labels); }
  private X(m: number): number { return this.ox + m * this.s; }
  private Y(m: number): number { return this.oy - m * this.s; }
  private P(mx: number, my: number): Pt { return [this.X(mx), this.Y(my)]; }

  layout(x: number, y: number, w: number, h: number): void {
    const ww = 1.0, wh = 1.5;
    this.s = Math.min(w / ww, h / wh);
    this.ox = x + (w - ww * this.s) / 2;
    this.oy = y + h - (h - wh * this.s) / 2;
    this.drawBack();
  }
  reset(p: CandleParams): void { this.p = p; this.time = 0; this.swing = 0; this.fall = 9; this.lastBalls = 0; this.drawBack(); }

  private drawBack(): void {
    const g = this.back, s = this.s, P = (x: number, y: number): Pt => this.P(x, y);
    g.clear();
    const ink = (pts: Pt[], fill: number, seed: number, lw = 1.4): void => shape(g, pts, { fill, line: C.ink, lineWidth: lw, seed, waver: 0.4 });
    stroke(g, [P(0.04, 0.03), P(0.96, 0.03)], 1.5, C.ink, 1000);
    // the candle-holder: a wide foot with a raised rim (the balls gather on it), a waisted stem
    ink([P(0.1, 0.035), P(0.9, 0.035), P(0.86, 0.1), P(0.66, 0.14), P(0.62, PED - 0.04), P(0.66, PED), P(0.34, PED), P(0.38, PED - 0.04), P(0.34, 0.14), P(0.14, 0.1)], C.gold, 1001, 1.6);
    stroke(g, [P(0.16, 0.1), P(0.84, 0.1)], 1, C.goldShade, 1002);
    stroke(g, [P(0.37, PED - 0.04), P(0.63, PED - 0.04)], 1, C.goldShade, 1003);
    // the sheath, cut open
    ink(rect(this.X(CX - HALF - 0.012), this.Y(TOP), (HALF * 2 + 0.024) * s, (TOP - FLOOR + 0.012) * s), C.orange, 1004, 1.6);
    g.rect(this.X(CX - HALF), this.Y(TOP), HALF * 2 * s, (TOP - FLOOR) * s).fill(C.paperLight);
    // the bracket for the swordsman, a small span below the top
    ink([P(CX + HALF + 0.012, TOP - 0.3), P(CX + HALF + 0.04, TOP - 0.3), P(CX + HALF + 0.04, TOP - 0.16), P(CX + HALF + 0.3, TOP - 0.16), P(CX + HALF + 0.3, TOP - 0.135), P(CX + HALF + 0.012, TOP - 0.135)], C.goldShade, 1005, 1.2);
    // the falcon's perch on the stem
    ink(rect(this.X(0.2), this.Y(PED + 0.03), 0.17 * s, 0.018 * s), C.brown, 1006, 1.1);
    this.labels.removeChildren();
    const L = (ch: string, mx: number, my: number, key = ''): void => {
      const t = new Text({ text: ch, style: { fontFamily: this.font, fontSize: Math.max(17, this.s * 0.06), fontWeight: '700', fill: C.vermilion, stroke: { color: 0xebdbb9, width: 3, join: 'round' } } });
      t.anchor.set(0.5); t.position.set(this.X(mx), this.Y(my));
      this.labels.addChild(t);
      if (key) this.moving[key] = t;
    };
    L('ا', CX - HALF - 0.07, 0.95); L('ج', CX - HALF - 0.07, TOP + 0.03); L('ز', 0.14, PED + 0.16); L('ح', CX + HALF + 0.36, TOP - 0.02);
    L('ه', CX - HALF - 0.07, FLOOR + 0.1, 'l'); L('ب', CX, 1, 'b'); L('د', CX, 0.7, 'd'); L('و', CX + HALF + 0.07, 0.85, 'w');
  }

  update(sim: CandleSim, dt: number): void {
    this.time += dt;
    const st = sim.s, s = this.s, p = this.p, g = this.dyn;
    const X = (m: number): number => this.X(m), Y = (m: number): number => this.Y(m);
    g.clear();
    if (st[4] > this.lastBalls) { this.fall = 0; if (sim.moves) this.swing = 1; }
    this.lastBalls = st[4];
    this.fall += dt; this.swing = Math.max(0, this.swing - dt * 1.6);
    const lw = Math.max(1, 0.004 * s);
    const cw = Math.min(0.085, (p.dia / 0.041) * 0.075); // half width of the candle as drawn
    const top = TOP - st[2] * SC, bot = top - st[0] * SC; // candle's top and the dish
    const chan0 = TOP - sim.len0 * SC; // where the dish started = the channel's lower end
    const cxc = CX - 0.02; // the candle sits left of the channel
    // lead weight: it sinks as the candle rises
    const wl = Math.max(0.03, (p.lead / (11340 * 0.0016)) * SC), wTop = FLOOR + wl + (p.hours * p.chamber - st[1]) * SC;
    g.rect(X(CX - 0.07), Y(wTop), 0.14 * s, wl * s).fill(C.blueGrey).stroke({ color: C.ink, width: 1.3 });
    // strings: weight -> pulleys under the cap -> dish
    for (const sd of [-1, 1]) {
      const px = CX + sd * (HALF - 0.012), py = TOP - 0.03;
      g.moveTo(X(CX + sd * 0.06), Y(wTop)).lineTo(X(px + sd * 0.004), Y(py)).stroke({ color: C.ink, width: lw });
      g.moveTo(X(px - sd * 0.008), Y(py)).lineTo(X(cxc + sd * (cw + 0.006)), Y(bot)).stroke({ color: C.ink, width: lw });
      g.circle(X(px), Y(py), Math.max(2.5, 0.011 * s)).fill(C.goldShade).stroke({ color: C.ink, width: 1 });
    }
    // candle with its hour marks, and the dish
    g.rect(X(cxc - cw), Y(top), cw * 2 * s, (top - bot) * s).fill(0xf0e2b0).stroke({ color: C.ink, width: 1.2 });
    for (let k = 1; k < p.hours + 2; k++) {
      const y = bot + k * p.chamber * SC;
      if (y < top - 0.004) g.moveTo(X(cxc - cw), Y(y)).lineTo(X(cxc - cw + 0.03), Y(y)).stroke({ color: C.vermilion, width: 1 });
    }
    g.poly([X(cxc - cw - 0.012), Y(bot + 0.02), X(cxc - cw - 0.012), Y(bot - 0.008), X(cxc + cw + 0.012), Y(bot - 0.008), X(cxc + cw + 0.012), Y(bot + 0.02), X(cxc + cw + 0.004), Y(bot + 0.02), X(cxc + cw + 0.004), Y(bot), X(cxc - cw - 0.004), Y(bot), X(cxc - cw - 0.004), Y(bot + 0.02)]).fill(C.verdigris).stroke({ color: C.ink, width: 1 });
    // the channel of balls, hung from a hook, its chambers open toward the candle
    const chx = CX + HALF - 0.034, chw = 0.03, ch = p.chamber * SC;
    g.rect(X(chx), Y(chan0 + p.hours * ch), chw * s, p.hours * ch * s).fill(C.gold).stroke({ color: C.ink, width: 1 });
    g.moveTo(X(chx + chw / 2), Y(chan0 + p.hours * ch)).lineTo(X(chx + chw / 2), Y(TOP - 0.01)).stroke({ color: C.ink, width: lw });
    const br = Math.min(ch * 0.42, 0.012);
    for (let k = 0; k < p.hours; k++) {
      g.moveTo(X(chx), Y(chan0 + k * ch)).lineTo(X(chx + chw), Y(chan0 + k * ch)).stroke({ color: C.ink, width: 1 });
      if (k >= st[4]) g.circle(X(chx + chw / 2), Y(chan0 + (k + 0.5) * ch), br * s).fill(C.brown).stroke({ color: C.ink, width: 0.8 });
    }
    // the cap, the charred wick and the flame
    g.poly([X(CX - HALF - 0.02), Y(TOP), X(CX - HALF - 0.02), Y(TOP + 0.03), X(cxc - 0.012), Y(TOP + 0.03), X(cxc - 0.012), Y(TOP + 0.014), X(cxc + 0.012), Y(TOP + 0.014), X(cxc + 0.012), Y(TOP + 0.03), X(CX + HALF + 0.02), Y(TOP + 0.03), X(CX + HALF + 0.02), Y(TOP)]).fill(C.goldShade).stroke({ color: C.ink, width: 1.3 });
    const wickTop = top + 0.035 + st[3] * 1.6;
    g.moveTo(X(cxc), Y(top)).lineTo(X(cxc + 0.004 * Math.sin(this.time * 2)), Y(wickTop)).stroke({ color: C.ink, width: Math.max(1.5, 0.006 * s) });
    if (st[5] === 1) {
      const fh = 0.11 * st[15] * (1 + 0.05 * Math.sin(this.time * 9)), fw = 0.03 * (0.8 + 0.2 * st[15]), fy = top + 0.03, sway = 0.006 * Math.sin(this.time * 5.3);
      const flame = (h: number, w: number, col: number, a: number): void => { g.moveTo(X(cxc - w), Y(fy + h * 0.3)).quadraticCurveTo(X(cxc - w), Y(fy), X(cxc), Y(fy)).quadraticCurveTo(X(cxc + w), Y(fy), X(cxc + w), Y(fy + h * 0.3)).quadraticCurveTo(X(cxc + w * 0.7 + sway), Y(fy + h * 0.7), X(cxc + sway * 2), Y(fy + h)).quadraticCurveTo(X(cxc - w * 0.7 + sway), Y(fy + h * 0.7), X(cxc - w), Y(fy + h * 0.3)).fill({ color: col, alpha: a }); };
      flame(fh, fw, C.orange, 0.9); flame(fh * 0.62, fw * 0.6, C.orpiment, 0.95); flame(fh * 0.3, fw * 0.32, C.goldLight, 1);
      if (st[15] > 1.15) for (let k = 0; k < 3; k++) { const ph = (this.time * 0.5 + k / 3) % 1; g.circle(X(cxc + 0.02 * Math.sin(ph * 6 + k)), Y(fy + fh + ph * 0.12), Math.max(1.5, 0.008 * s * (1 - ph))).fill({ color: C.ink, alpha: 0.35 * (1 - ph) }); }
    } else {
      for (let k = 0; k < 3; k++) { const ph = (this.time * 0.35 + k / 3) % 1; g.circle(X(cxc + 0.025 * Math.sin(ph * 5 + k)), Y(top + 0.05 + ph * 0.16), Math.max(2, 0.012 * s * (1 - ph * 0.5))).fill({ color: C.blueGrey, alpha: 0.4 * (1 - ph) }); }
    }
    // the falcon on its perch, back to the sheath; its beak opens as a ball passes
    const fx = 0.3, fy = PED + 0.048, open = this.fall > 0.45 && this.fall < 0.8 ? 1 : 0;
    g.poly([X(fx + 0.05), Y(fy), X(fx + 0.075), Y(fy + 0.12), X(fx + 0.05), Y(fy + 0.19), X(fx), Y(fy + 0.2), X(fx - 0.03), Y(fy + 0.13), X(fx - 0.01), Y(fy)]).fill(C.brown).stroke({ color: C.ink, width: 1.2 });
    g.poly([X(fx + 0.02), Y(fy + 0.15), X(fx + 0.09), Y(fy + 0.1), X(fx + 0.12), Y(fy + 0.02), X(fx + 0.06), Y(fy + 0.06)]).fill(C.goldShade).stroke({ color: C.ink, width: 1 });
    g.poly([X(fx - 0.005), Y(fy + 0.15), X(fx - 0.075), Y(fy + 0.1), X(fx - 0.1), Y(fy + 0.02), X(fx - 0.04), Y(fy + 0.06)]).fill(C.goldShade).stroke({ color: C.ink, width: 1 });
    g.circle(X(fx + 0.005), Y(fy + 0.175), Math.max(1.5, 0.006 * s)).fill(C.ink);
    g.poly([X(fx - 0.025), Y(fy + 0.168), X(fx - 0.06), Y(fy + 0.155 - open * 0.004), X(fx - 0.025), Y(fy + 0.152)]).fill(C.orpiment).stroke({ color: C.ink, width: 0.9 });
    if (open) g.poly([X(fx - 0.025), Y(fy + 0.15), X(fx - 0.055), Y(fy + 0.13), X(fx - 0.022), Y(fy + 0.14)]).fill(C.orpiment).stroke({ color: C.ink, width: 0.9 });
    // balls on the foot of the holder, and the one on its way
    const rb = Math.max(2.5, 0.014 * s);
    for (let k = 0; k < st[4] - (this.fall < 1 ? 1 : 0); k++) g.circle(X(0.19 + (k % 7) * 0.031), Y(0.118 + Math.floor(k / 7) * 0.028), rb).fill(C.brown).stroke({ color: C.ink, width: 0.8 });
    if (this.fall < 1) {
      const f = this.fall;
      let bx: number, by: number;
      if (f < 0.45) { const q = f / 0.45; bx = CX + HALF - 0.02 - q * 0.2; by = chan0 + st[1] * SC - (chan0 + st[1] * SC - (fy + 0.16)) * q * q; }
      else { const q = (f - 0.45) / 0.55; bx = fx - 0.05 - q * 0.05; by = fy + 0.15 - (fy + 0.15 - 0.12) * q * q; }
      g.circle(X(bx), Y(by), rb).fill(C.brown).stroke({ color: C.ink, width: 0.8 });
    }
    // the swordsman: seated on the bracket, legs hanging, sword across his chest; the stroke carries it over the wick
    const mx = CX + HALF + 0.19, my = TOP - 0.135;
    g.rect(X(mx - 0.05), Y(my + 0.02), 0.035 * s, 0.11 * s).fill(C.lapis).stroke({ color: C.ink, width: 1 });
    g.rect(X(mx - 0.005), Y(my + 0.02), 0.035 * s, 0.11 * s).fill(C.lapis).stroke({ color: C.ink, width: 1 });
    g.poly([X(mx - 0.06), Y(my + 0.02), X(mx + 0.05), Y(my + 0.02), X(mx + 0.04), Y(my + 0.19), X(mx - 0.05), Y(my + 0.19)]).fill(C.vermilion).stroke({ color: C.ink, width: 1.2 });
    g.circle(X(mx - 0.005), Y(my + 0.235), 0.042 * s).fill(C.brown).stroke({ color: C.ink, width: 1.2 });
    g.poly([X(mx - 0.045), Y(my + 0.255), X(mx + 0.035), Y(my + 0.255), X(mx + 0.02), Y(my + 0.295), X(mx - 0.03), Y(my + 0.295)]).fill(C.paperLight).stroke({ color: C.ink, width: 1 });
    const lying = !sim.rests && sim.t >= 5;
    const a = lying ? 1 : Math.sin(Math.min(1, this.swing) * Math.PI), sx = mx - 0.05, sy = my + 0.15;
    const ang = 0.9 - a * 1.25; // from across the chest to over the wick
    const hx = sx - 0.07 * Math.cos(ang * 0.5), hy = sy + 0.07 * Math.sin(ang * 0.5) - 0.02 + a * 0.05;
    g.moveTo(X(sx), Y(sy)).lineTo(X(hx), Y(hy)).stroke({ color: C.brown, width: Math.max(4, 0.022 * s), cap: 'round' });
    const reach = Math.max(0.16, hx - cxc + 0.03), tx = hx - reach * Math.cos(ang), ty = hy + reach * Math.sin(ang) + a * (top + 0.05 - hy);
    g.moveTo(X(hx), Y(hy)).lineTo(X(a > 0.5 ? cxc - 0.03 : tx), Y(a > 0.5 ? top + 0.045 : ty)).stroke({ color: C.blueGrey, width: Math.max(2.5, 0.011 * s), cap: 'round' });
    g.circle(X(hx), Y(hy), Math.max(2.5, 0.012 * s)).fill(C.gold).stroke({ color: C.ink, width: 0.9 });
    this.moving.l?.position.set(X(CX - HALF - 0.07), Y(wTop - wl / 2));
    this.moving.b?.position.set(X(cxc), Y((top + bot) / 2));
    this.moving.d?.position.set(X(cxc), Y(bot - 0.05));
    this.moving.w?.position.set(X(CX + HALF + 0.07), Y(chan0 + 0.06));
  }
}
