// Machine 7 drawn as one page: the beaker cut open on its closed base, the rule and the float, the chain over the two
// pulleys under the lid, the scribe above. Beside it, as a manuscript would add them: the ring seen from above, and a
// row of strokes showing how far the water fell in each hour.
import { Container, Graphics, Text } from 'pixi.js';
import { BEAKER, diameterAt, type BeakerParams, type BeakerSim } from '../sim/beaker.ts';
import { arc, rect, shape, stroke, type Pt } from './ink.ts';
import { C } from './palette.ts';

const WATER = 0x2c5b82, JET = 0x5d93b5;
const CX = 0.45, FLOOR = 0.33, BASE = { x0: 0.14, x1: 0.76, y0: 0.03, y1: 0.28 };
const DIAL = { x: 1.06, y: 0.98, r: 0.17 }, BARS = { x0: 0.86, x1: 1.28, y0: 0.1, h: 0.42 };

export class BeakerScene {
  readonly root = new Container();
  private back = new Graphics();
  private dyn = new Graphics();
  private front = new Graphics();
  private labels = new Container();
  private s = 300; private ox = 0; private oy = 0;
  private time = 0;
  private p: BeakerParams = { H: 0.5, dTop: 0.5, dMid: 0.5, dBot: 0.5, onyx: 0.0014, pulley: 0.16 };
  private scribe = false;
  private font: string;
  constructor(font: string) { this.font = font; this.root.addChild(this.back, this.dyn, this.front, this.labels); }
  private X(m: number): number { return this.ox + m * this.s; }
  private Y(m: number): number { return this.oy - m * this.s; }
  private P(mx: number, my: number): Pt { return [this.X(mx), this.Y(my)]; }
  private get lid(): number { return FLOOR + this.p.H + 0.2; }

  layout(x: number, y: number, w: number, h: number): void {
    const ww = 1.34, wh = 1.28;
    this.s = Math.min(w / ww, h / wh);
    this.ox = x + (w - ww * this.s) / 2;
    this.oy = y + h - (h - wh * this.s) / 2;
    this.drawBack();
  }
  reset(p: BeakerParams, scribe: boolean): void { this.p = p; this.scribe = scribe; this.time = 0; this.drawBack(); }

  /** the wall on one side (sd = -1 left, +1 right), floor to brim */
  private wall(sd: number, extra = 0): Pt[] {
    const out: Pt[] = [];
    for (let i = 0; i <= 16; i++) { const h = (this.p.H * i) / 16; out.push(this.P(CX + sd * (diameterAt(this.p, h) / 2 + extra), FLOOR + h)); }
    return out;
  }

  private drawBack(): void {
    const g = this.back, s = this.s, p = this.p, P = (x: number, y: number): Pt => this.P(x, y);
    g.clear();
    const ink = (pts: Pt[], fill: number, seed: number, lw = 1.4): void => shape(g, pts, { fill, line: C.ink, lineWidth: lw, seed, waver: 0.4 });
    stroke(g, [P(0.04, 0.025), P(1.3, 0.025)], 1.5, C.ink, 700);
    // closed base
    ink(rect(this.X(BASE.x0), this.Y(BASE.y1), (BASE.x1 - BASE.x0) * s, (BASE.y1 - BASE.y0) * s), C.orange, 701, 1.5);
    g.rect(this.X(BASE.x0 + 0.015), this.Y(BASE.y1 - 0.015), (BASE.x1 - BASE.x0 - 0.03) * s, (BASE.y1 - BASE.y0 - 0.03) * s).fill(C.paperLight);
    // beaker: metal outside, hollow inside; the neck of the base carries it
    ink(rect(this.X(CX - 0.05), this.Y(FLOOR), 0.1 * s, (FLOOR - BASE.y1) * s), C.goldShade, 702, 1.2);
    const brim = FLOOR + p.H, top = this.lid;
    const outer: Pt[] = [...this.wall(-1, 0.014), P(CX - p.dTop / 2 - 0.014, top), P(CX + p.dTop / 2 + 0.014, top), ...this.wall(1, 0.014).reverse()];
    ink(outer, C.gold, 703, 1.6);
    const inner: Pt[] = [...this.wall(-1), P(CX - p.dTop / 2, top - 0.014), P(CX + p.dTop / 2, top - 0.014), ...this.wall(1).reverse()];
    g.poly(inner.flat()).fill(C.paperLight);
    // lid
    ink(rect(this.X(CX - p.dTop / 2 - 0.04), this.Y(top + 0.012), (p.dTop + 0.08) * s, 0.024 * s), C.vermilion, 704, 1.3);
    // the rule: 14 1/2 equal parts
    const rx = CX + 0.1;
    g.moveTo(this.X(rx), this.Y(FLOOR)).lineTo(this.X(rx), this.Y(brim)).stroke({ color: C.ink, width: 1.2 });
    for (let i = 0; i <= 14; i++) { const yy = brim - (p.H * i) / BEAKER.hours; g.moveTo(this.X(rx - 0.014), this.Y(yy)).lineTo(this.X(rx + 0.014), this.Y(yy)).stroke({ color: C.ink, width: i % 5 === 0 ? 1.4 : 0.8 }); }
    // the ring seen from above
    if (this.scribe) {
      ink(arc(this.X(DIAL.x), this.Y(DIAL.y), DIAL.r * s, DIAL.r * s, 0, Math.PI * 2, 40), C.goldLight, 710, 1.5);
      g.circle(this.X(DIAL.x), this.Y(DIAL.y), (DIAL.r - 0.035) * s).fill(C.paperLight).stroke({ color: C.ink, width: 1 });
      for (let i = 0; i <= 29; i++) {
        const a = (i / 29) * Math.PI * 2, r0 = DIAL.r - (i % 2 ? 0.018 : 0.035);
        g.moveTo(this.X(DIAL.x + Math.sin(a) * r0), this.Y(DIAL.y + Math.cos(a) * r0)).lineTo(this.X(DIAL.x + Math.sin(a) * DIAL.r), this.Y(DIAL.y + Math.cos(a) * DIAL.r)).stroke({ color: i === 0 ? C.vermilion : C.ink, width: i === 0 ? 2.2 : i % 2 ? 0.8 : 1.3 });
      }
    }
    // frame for the hourly falls
    g.moveTo(this.X(BARS.x0), this.Y(BARS.y0 + BARS.h)).lineTo(this.X(BARS.x0), this.Y(BARS.y0)).lineTo(this.X(BARS.x1), this.Y(BARS.y0)).stroke({ color: C.ink, width: 1.2 });
    this.labels.removeChildren();
    const L = (ch: string, mx: number, my: number): void => {
      const t = new Text({ text: ch, style: { fontFamily: this.font, fontSize: Math.max(17, this.s * 0.06), fontWeight: '700', fill: C.vermilion, stroke: { color: 0xebdbb9, width: 3, join: 'round' } } });
      t.anchor.set(0.5); t.position.set(this.X(mx), this.Y(my));
      this.labels.addChild(t);
    };
    L('ا', CX - p.dTop / 2 - 0.07, FLOOR + p.H * 0.7); L('ب', CX + 0.09, FLOOR - 0.03); L('ج', CX + 0.19, FLOOR + p.H * 0.45);
    L('د', CX - 0.02, top - 0.21); L('ه', CX - 0.22, top + 0.1); L('و', BASE.x1 + 0.05, 0.16);
  }

  update(sim: BeakerSim, dt: number): void {
    this.time += dt;
    const st = sim.s, s = this.s, p = this.p, g = this.dyn, f = this.front;
    const X = (m: number): number => this.X(m), Y = (m: number): number => this.Y(m), P = (x: number, y: number): Pt => this.P(x, y);
    g.clear(); f.clear();
    const h = st[0], yl = FLOOR + h;
    // water in the beaker
    if (h > 0.002) {
      const left: Pt[] = [], right: Pt[] = [];
      for (let i = 0; i <= 12; i++) { const hh = (h * i) / 12, r = diameterAt(p, hh) / 2; left.push(P(CX - r, FLOOR + hh)); right.push(P(CX + r, FLOOR + hh)); }
      g.poly([...left, ...right.reverse()].flat()).fill(WATER);
      const r = diameterAt(p, h) / 2;
      for (let xx = X(CX - r) + 4; xx < X(CX + r) - 4; xx += 6) g.rect(xx, Y(yl) + 2 + Math.sin((xx + this.time * 10) * 0.2), 3, 1).fill({ color: C.waterLine, alpha: 0.6 });
    }
    // the drip from the onyx, and the water gathered in the base
    const base = Math.min(BASE.y1 - BASE.y0 - 0.035, st[6] / 0.3);
    if (base > 0.001) g.rect(X(BASE.x0 + 0.015), Y(BASE.y0 + 0.015 + base), (BASE.x1 - BASE.x0 - 0.03) * s, base * s).fill(WATER);
    if (st[3] < 0 && sim.t > 0) {
      g.moveTo(X(CX), Y(FLOOR - BEAKER.spout)).lineTo(X(CX), Y(BASE.y0 + 0.015 + base)).stroke({ color: JET, width: Math.max(1, 0.004 * s) });
    }
    f.circle(X(CX), Y(FLOOR - BEAKER.spout), Math.max(2, 0.008 * s)).fill(C.vermilion).stroke({ color: C.ink, width: 1 });
    // marks left on the rule at each full hour
    const rx = CX + 0.1;
    let lvl = p.H, k = 0;
    const falls: number[] = [];
    for (const e of sim.events) if (e.kind === 'hour') { lvl -= e.value ?? 0; falls.push(e.value ?? 0); if (lvl > 0.001) f.moveTo(X(rx + 0.018), Y(FLOOR + lvl)).lineTo(X(rx + 0.05), Y(FLOOR + lvl)).stroke({ color: C.vermilion, width: 1.4 }); k++; }
    // float on the water, chain over the small pulley to the large one, counterweight on the other side
    const top = this.lid, R = p.pulley / 2, sp: Pt = [rx - 0.02, top - 0.05], lp: Pt = [CX - 0.06, top - 0.045 - R];
    const fy = yl + 0.012;
    f.poly([X(rx - 0.04), Y(fy + 0.03), X(rx + 0.04), Y(fy + 0.03), X(rx + 0.028), Y(fy - 0.018), X(rx - 0.028), Y(fy - 0.018)]).fill(C.orpiment).stroke({ color: C.ink, width: 1.2 });
    f.moveTo(X(rx), Y(fy + 0.03)).lineTo(X(rx), Y(sp[1])).stroke({ color: C.ink, width: 1.1 });
    f.moveTo(X(sp[0]), Y(sp[1] + 0.02)).lineTo(X(lp[0]), Y(lp[1] + R)).stroke({ color: C.ink, width: 1.1 });
    f.circle(X(sp[0]), Y(sp[1]), 0.02 * s).fill(C.goldLight).stroke({ color: C.ink, width: 1.1 });
    f.circle(X(lp[0]), Y(lp[1]), R * s).fill(C.goldLight).stroke({ color: C.ink, width: 1.4 });
    const turn = sim.pen * Math.PI * 2;
    for (let i = 0; i < 4; i++) { const a = -turn + (i * Math.PI) / 2; f.moveTo(X(lp[0]), Y(lp[1])).lineTo(X(lp[0] + Math.cos(a) * R), Y(lp[1] + Math.sin(a) * R)).stroke({ color: C.goldShade, width: 1.2 }); }
    f.circle(X(lp[0]), Y(lp[1]), Math.max(2, 0.012 * s)).fill(C.ink);
    const cwY = FLOOR + 0.1 + (p.H - h) * 0.45;
    f.moveTo(X(lp[0] - R), Y(lp[1])).lineTo(X(lp[0] - R), Y(cwY)).stroke({ color: C.ink, width: 1.1 });
    f.poly([X(lp[0] - R - 0.016), Y(cwY), X(lp[0] - R + 0.016), Y(cwY), X(lp[0] - R + 0.01), Y(cwY - 0.04), X(lp[0] - R - 0.01), Y(cwY - 0.04)]).fill(C.blueGrey).stroke({ color: C.ink, width: 1 });
    // the scribe on the lid, above the large pulley's axle; he turns with it, so he is drawn wider or narrower
    const sx = lp[0], sy = top + 0.012, face = Math.cos(turn);
    f.moveTo(X(sx), Y(lp[1])).lineTo(X(sx), Y(sy)).stroke({ color: C.ink, width: 1.4 });
    f.poly([X(sx - 0.05), Y(sy), X(sx + 0.05), Y(sy), X(sx + 0.03), Y(sy + 0.1), X(sx - 0.03), Y(sy + 0.1)]).fill(C.lapis).stroke({ color: C.ink, width: 1.2 });
    f.circle(X(sx), Y(sy + 0.125), 0.024 * s).fill(C.skin).stroke({ color: C.ink, width: 1 });
    f.rect(X(sx - 0.028), Y(sy + 0.158), 0.056 * s, 0.016 * s).fill(C.paperLight).stroke({ color: C.ink, width: 0.9 });
    f.moveTo(X(sx + 0.02 * face), Y(sy + 0.06)).lineTo(X(sx + 0.09 * face), Y(sy + 0.02)).stroke({ color: C.vermilion, width: Math.max(1.6, 0.006 * s) });
    // the ring from above: the pen as a hand
    if (this.scribe) {
      const a = turn;
      f.moveTo(X(DIAL.x), Y(DIAL.y)).lineTo(X(DIAL.x + Math.sin(a) * (DIAL.r - 0.01)), Y(DIAL.y + Math.cos(a) * (DIAL.r - 0.01))).stroke({ color: C.vermilion, width: Math.max(2, 0.008 * s), cap: 'round' });
      f.circle(X(DIAL.x), Y(DIAL.y), 0.03 * s).fill(C.lapis).stroke({ color: C.ink, width: 1.2 });
      f.circle(X(DIAL.x), Y(DIAL.y), 0.012 * s).fill(C.skin);
    }
    // strokes for the hourly falls: equal strokes are the aim
    const n = 17, bw = (BARS.x1 - BARS.x0 - 0.03) / n, scale = BARS.h / 0.1;
    const want = p.H / BEAKER.hours;
    g.moveTo(X(BARS.x0), Y(BARS.y0 + want * scale)).lineTo(X(BARS.x1), Y(BARS.y0 + want * scale)).stroke({ color: C.vermilion, width: 1, alpha: 0.7 });
    falls.forEach((v, i) => { if (i < n) g.rect(X(BARS.x0 + 0.02 + i * bw), Y(BARS.y0 + Math.min(0.1, v) * scale), bw * 0.7 * s, Math.min(0.1, v) * scale * s).fill(C.lapis); });
    // the hour now running, growing
    if (st[3] < 0 && k < n) { const v = st[1] - st[0]; g.rect(X(BARS.x0 + 0.02 + k * bw), Y(BARS.y0 + Math.min(0.1, v) * scale), bw * 0.7 * s, Math.min(0.1, v) * scale * s).fill({ color: C.azurite, alpha: 0.7 }); }
  }
}
