// Machine 12 drawn cut open from the front: the two chambers side by side with the plates between them, the deflector in the neck,
// the float with its lug in one funnel and the walnut with its rod in the other, the hollow handle with its two air holes and the
// spout. In the real pitcher the spout and the handle sit on the plane of the plates; here they are drawn at the sides so that
// both chambers can be seen at once (the library page says so).
import { Container, Graphics, Text } from 'pixi.js';
import { PITCHER, type PitcherParams, type PitcherSim } from '../sim/pitcher.ts';
import { C } from './palette.ts';

const COLD = 0x2c5b82, HOT = 0xb8402b;
const PIV: [number, number] = [-0.5, 0]; // the pitcher tilts about its foot
const BX = 2.55, BY = 0.3; // where the foot's centre stands
const OUT: [number, number][] = [[0.5, 0], [0.8, 0.45], [0.82, 0.9], [0.6, 1.4], [0.3, 1.7], [0.3, 2.5], [0.42, 2.62]];
const IN: [number, number][] = [[0.47, 0.07], [0.76, 0.46], [0.78, 0.9], [0.57, 1.38], [0.27, 1.68], [0.27, 1.95]];

function tint(temp: number): number {
  let k = (temp - 10) / 65; if (k < 0) k = 0; if (k > 1) k = 1;
  const mix = (a: number, b: number): number => Math.round(a + (b - a) * k);
  return (mix(COLD >> 16, HOT >> 16) << 16) | (mix((COLD >> 8) & 255, (HOT >> 8) & 255) << 8) | mix(COLD & 255, HOT & 255);
}
/** the part of a polygon (flat x,y in screen pixels, y down) below the screen line y = level */
function below(poly: number[], level: number): number[] {
  const out: number[] = [];
  for (let i = 0; i < poly.length; i += 2) {
    const x0 = poly[i], y0 = poly[i + 1], j = (i + 2) % poly.length, x1 = poly[j], y1 = poly[j + 1];
    const in0 = y0 >= level, in1 = y1 >= level;
    if (in0) out.push(x0, y0);
    if (in0 !== in1) out.push(x0 + ((x1 - x0) * (level - y0)) / (y1 - y0), level);
  }
  return out;
}
function area(poly: number[]): number {
  let a = 0;
  for (let i = 0; i < poly.length; i += 2) { const j = (i + 2) % poly.length; a += poly[i] * poly[j + 1] - poly[j] * poly[i + 1]; }
  return a < 0 ? -a / 2 : a / 2;
}

export class PitcherScene {
  readonly root = new Container();
  private back = new Graphics();
  private dyn = new Graphics();
  private labels = new Container();
  private nums = new Container();
  private s = 100; private ox = 0; private oy = 0;
  private tilt = 0; private disc = 0; private basin = 0; private basinT = 20;
  private p: PitcherParams = { gap: 2, hot: 90, cold: 8, lug: 2, weight: 1, holeD: 2, holesH: 5, holesC: 5, fill: 0, meal: 0, serve: 0 };
  private font: string;
  constructor(font: string) { this.font = font; this.root.addChild(this.back, this.dyn, this.labels, this.nums); }
  private X(m: number): number { return this.ox + m * this.s; }
  private Y(m: number): number { return this.oy - m * this.s; }
  /** a point of the pitcher (its own decimetres, foot centre at 0,0) on the screen */
  private T(lx: number, ly: number): [number, number] {
    const c = Math.cos(this.tilt), sn = Math.sin(this.tilt), dx = lx - PIV[0], dy = ly - PIV[1];
    return [this.X(BX + PIV[0] + dx * c - dy * sn), this.Y(BY + this.tilt * 0.6 + dx * sn + dy * c)];
  }
  private flat(pts: [number, number][]): number[] { const o: number[] = []; for (const q of pts) { const t = this.T(q[0], q[1]); o.push(t[0], t[1]); } return o; }

  layout(x: number, y: number, w: number, h: number): void {
    const ww = 4.2, wh = 3.9;
    this.s = Math.min(w / ww, h / wh);
    this.ox = x + (w - ww * this.s) / 2;
    this.oy = y + h - (h - wh * this.s) / 2;
    this.drawBack();
  }
  reset(p: PitcherParams): void { this.p = p; this.tilt = 0; this.disc = 0; this.basin = 0; this.basinT = 20; this.drawBack(); }

  private drawBack(): void {
    const g = this.back, s = this.s;
    g.clear();
    // the tray's table and the basin for the hands
    g.rect(this.X(0.05), this.Y(BY), 4.1 * s, 0.07 * s).fill(C.brown).stroke({ color: C.ink, width: 1.2 });
    g.rect(this.X(0.05), this.Y(BY - 0.07), 4.1 * s, (BY - 0.07) * s).fill({ color: C.paperStain, alpha: 0.7 });
    this.labels.removeChildren(); this.nums.removeChildren();
    const L = (box: Container, ch: string, mx: number, my: number, col: number, k = 1): void => {
      const t = new Text({ text: ch, style: { fontFamily: this.font, fontSize: Math.max(15, this.s * 0.19) * k, fontWeight: '700', fill: col, stroke: { color: 0xebdbb9, width: 3, join: 'round' } } });
      t.anchor.set(0.5); t.position.set(this.X(mx), this.Y(my));
      box.addChild(t);
    };
    L(this.labels, 'ا', BX - 0.42, BY + 0.6, C.vermilion); L(this.labels, 'ب', BX + 0.42, BY + 0.6, C.vermilion); L(this.labels, 'ج', BX, BY + 0.28, C.vermilion);
    L(this.labels, 'د', BX - 0.52, BY + 2.2, C.vermilion); L(this.labels, 'ه', BX - 0.5, BY + 1.72, C.vermilion); L(this.labels, 'و', BX + 0.52, BY + 2.05, C.vermilion);
    L(this.labels, 'ز', BX + 1.5, BY + 1.8, C.vermilion); L(this.labels, 'ح', BX - 1.5, BY + 1.45, C.vermilion);
    if (this.p.serve === 1) ['١', '٢', '٣', '٤'].forEach((ch, i) => L(this.nums, ch, 2.95 + i * 0.36, 3.34, C.ink, 0.8));
  }

  update(sim: PitcherSim, dt: number): void {
    const st = sim.s, s = this.s, p = this.p, g = this.dyn, K = PITCHER;
    const serving = st[4] === 3 && st[26] <= 0;
    const k = Math.min(1, dt * 5);
    this.tilt += ((serving ? 0.5 : 0) - this.tilt) * k;
    this.disc += (st[5] - this.disc) * Math.min(1, dt * 12);
    this.labels.alpha = Math.max(0, 1 - this.tilt * 5);
    g.clear();
    const T = (x: number, y: number): [number, number] => this.T(x, y);
    const line = (pts: [number, number][], w: number, col: number, alpha = 1): void => {
      const a = T(pts[0][0], pts[0][1]); g.moveTo(a[0], a[1]);
      for (let i = 1; i < pts.length; i++) { const b = T(pts[i][0], pts[i][1]); g.lineTo(b[0], b[1]); }
      g.stroke({ color: col, width: w, alpha, cap: 'round', join: 'round' });
    };
    const lw = Math.max(1.2, 0.014 * s);
    // spout and handle behind the body
    const spout: [number, number][] = [[-0.7, 0.55], [-1.02, 0.95], [-1.22, 1.6], [-1.42, 1.82]];
    const handle: [number, number][] = [[0.3, 2.35], [0.95, 2.3], [1.27, 1.8], [1.17, 1.1], [0.78, 0.62]];
    line(spout, 0.15 * s, C.ink); line(spout, 0.15 * s - 2 * lw, C.gold);
    line(handle, 0.14 * s, C.ink); line(handle, 0.14 * s - 2 * lw, C.goldShade);
    // body
    const body: [number, number][] = [...OUT.map((q): [number, number] => [-q[0], q[1]]).reverse(), ...OUT];
    g.poly(this.flat(body)).fill(C.paperLight).stroke({ color: C.ink, width: lw * 1.3 });
    // the two chambers and their water, level whatever the tilt
    const gh = p.gap * 0.04;
    for (let i = 0; i < 2; i++) {
      const sg = i === 0 ? -1 : 1;
      const ch: [number, number][] = [[sg * gh, 0.07], ...IN.map((q): [number, number] => [sg * q[0], q[1]]), [sg * gh, 1.95]];
      const poly = this.flat(ch), full = area(poly), frac = Math.min(1, st[i] / K.V);
      if (frac > 0.004) {
        let lo = 1e9, hi = -1e9;
        for (let j = 1; j < poly.length; j += 2) { if (poly[j] < lo) lo = poly[j]; if (poly[j] > hi) hi = poly[j]; }
        let a = lo, b = hi;
        for (let it = 0; it < 14; it++) { const m = (a + b) / 2; if (area(below(poly, m)) > frac * full) a = m; else b = m; }
        const w = below(poly, (a + b) / 2);
        if (w.length >= 6) g.poly(w).fill({ color: tint(st[2 + i]), alpha: 0.92 });
      }
      g.poly(poly).stroke({ color: C.ink, width: 1 });
    }
    // the plates
    if (p.gap > 0) { line([[-gh, 0.07], [-gh, 1.95], [gh, 1.95], [gh, 0.07]], lw, C.ink); line([[-gh, 0.07], [-gh, 1.93]], lw * 2.2, C.orange); line([[gh, 0.07], [gh, 1.93]], lw * 2.2, C.orange); }
    else line([[0, 0.07], [0, 1.95]], lw * 2.2, C.orange);
    // air pipes to the handle: the cold chamber's ends at the upper hole, the hot chamber's below it
    line([[-0.2, 1.55], [0.3, 1.86], [1.17, 2.02]], lw, C.ink, 0.55);
    line([[0.5, 1.42], [1.26, 1.62]], lw, C.ink, 0.55);
    // top plate with its holes, cross-piece, float and lug, walnut and rod, deflector
    line([[-0.3, 2.5], [0, 2.42], [0.3, 2.5]], lw * 1.6, C.ink);
    const f = 0.25 / K.HFUN; // funnel metres to drawing decimetres
    const ft = 1.7 + st[6] * f, fh = K.HF * f, lug = (p.lug / 100) * f;
    line([[-0.27, 1.955], [-0.02, 1.955]], lw * 1.4, C.ink);
    g.poly(this.flat([[-0.23, ft - fh], [-0.07, ft - fh], [-0.07, ft], [-0.23, ft]])).fill(C.verdigris).stroke({ color: C.ink, width: 1 });
    line([[-0.15, ft], [-0.15, ft + lug]], lw * 1.8, C.ink);
    const zh = Math.max(0, Math.min(1, (st[1] - (K.V - K.FUN * K.HFUN)) / (K.FUN * K.HFUN))) * 0.2;
    const wn = T(0.15, 1.74 + zh); g.circle(wn[0], wn[1], 0.055 * s).fill(C.brown).stroke({ color: C.ink, width: 1 });
    line([[0.15, 1.79 + zh], [0.15, 2.5 + zh]], lw * 1.3, C.ink);
    if (zh > 0.19) { const tip = T(0.15, 2.5 + zh); g.circle(tip[0], tip[1], 0.03 * s).fill(C.vermilion); }
    const seat = 1.95 + K.SEAT * f, up = (K.TRAVEL + 0.004) * f * this.disc;
    const dl: [number, number] = [-0.22, seat + up], dr: [number, number] = [0.22, seat + 0.07 - 2 * up];
    line([dl, dr], lw * 2.2, C.ink); line([dl, dr], lw, C.goldLight);
    const wt = T(-0.2, dl[1] - 0.03); g.circle(wt[0], wt[1], Math.max(2, (0.02 + p.weight * 0.008) * s)).fill(C.blueGrey).stroke({ color: C.ink, width: 1 });
    const pv = T(0, (dl[1] + dr[1]) / 2); g.circle(pv[0], pv[1], Math.max(2, 0.022 * s)).fill(C.ink);
    // what the servant pours in: down on to the disc's centre and off its lower edge
    if (st[35] > 0 && st[26] <= 0) {
      const col = tint(st[35] === 1 ? p.cold : p.hot), top = T(0, 2.46);
      g.moveTo(top[0], this.Y(3.88)).lineTo(top[0], top[1]).stroke({ color: col, width: 0.05 * s, alpha: 0.9 });
      const low = st[5] === 0 ? dl : dr;
      line([[0, 2.44], [0, (dl[1] + dr[1]) / 2 + 0.02], [low[0], low[1] + 0.02], [low[0] * 1.05, 1.9]], 0.03 * s, col, 0.9);
    }
    // the two air holes: a fingertip on a closed one
    const gi = st[8], shut = [serving && (gi === 1 || gi === 3), serving && (gi === 2 || gi === 3)];
    const holes: [number, number][] = [[1.2, 2.0], [1.29, 1.62]];
    for (let i = 0; i < 2; i++) {
      const h = T(holes[i][0], holes[i][1]);
      if (shut[i]) g.ellipse(h[0] + 0.05 * s, h[1], 0.12 * s, 0.07 * s).fill(C.skin).stroke({ color: C.ink, width: 1.2 });
      else g.circle(h[0], h[1], Math.max(2.5, 0.035 * s)).fill(C.paperLight).stroke({ color: C.ink, width: 1.2 });
    }
    // the basin, and the stream from the spout
    const flow = st[10] + st[11], bx = 0.62;
    if (flow > 0) {
      const tmix = (st[10] * st[2] + st[11] * st[3]) / flow;
      this.basinT += (tmix - this.basinT) * Math.min(1, dt * 3);
      const tip = T(-1.45, 1.84), w = Math.max(1.5, Math.sqrt(flow / 20e-6) * 0.05 * s);
      g.moveTo(tip[0], tip[1]).quadraticCurveTo(tip[0] - 0.12 * s, tip[1] + 0.05 * s, this.X(bx), this.Y(BY + 0.2)).stroke({ color: tint(tmix), width: w, alpha: 0.9, cap: 'round' });
    }
    let got = 0; for (let i = 0; i < 4; i++) got += st[12 + i];
    this.basin += (Math.min(1, got / 600e-6) - this.basin) * k;
    const bw = 0.5, bh = 0.3;
    const bowl = [this.X(bx - bw), this.Y(BY + bh), this.X(bx + bw), this.Y(BY + bh), this.X(bx + bw * 0.55), this.Y(BY + 0.02), this.X(bx - bw * 0.55), this.Y(BY + 0.02)];
    if (this.basin > 0.01) g.poly(below(bowl, this.Y(BY + 0.03 + (bh - 0.06) * this.basin))).fill({ color: tint(this.basinT), alpha: 0.9 });
    g.poly(bowl).stroke({ color: C.ink, width: lw * 1.3 });
    // one seal for each of the four: filled with what he got
    if (p.serve === 1) for (let i = 0; i < 4; i++) {
      const cx = this.X(2.95 + i * 0.36), cy = this.Y(3.64), r = 0.12 * s;
      if (st[12 + i] > 4e-6) g.circle(cx, cy, r).fill({ color: tint(sim.temp(i)), alpha: Math.min(1, 0.25 + st[12 + i] / 150e-6) });
      g.circle(cx, cy, r).stroke({ color: st[4] === 3 && gi === i ? C.vermilion : C.ink, width: st[4] === 3 && gi === i ? 2.6 : 1.2 });
    }
  }
}
