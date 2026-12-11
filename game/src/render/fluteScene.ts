// Machine 9 drawn as one page, cut open: the supply channel and the small rocking tank, the two tipping buckets over their
// funnels, the two sealed tanks each with its siphon and its flute, and the pool that takes the spent water.
import { Container, Graphics, Text } from 'pixi.js';
import { FLUTE, type FluteParams, type FluteSim } from '../sim/flute.ts';
import { rect, shape, stroke, type Pt } from './ink.ts';
import { C } from './palette.ts';

const WATER = 0x2c5b82, JET = 0x5d93b5;
const CXS = [0.34, 0.98], TANK = { w: 0.36, y0: 0.26, h: 0.40 }, FUN = { y0: 0.74, y1: 0.88, w: 0.24 }, BUCKET_Y = 1.02;
const ROCK = { x: 0.66, y: 1.24 };

export class FluteScene {
  readonly root = new Container();
  private back = new Graphics();
  private dyn = new Graphics();
  private front = new Graphics();
  private labels = new Container();
  private s = 300; private ox = 0; private oy = 0;
  private time = 0;
  private p: FluteParams = { tanks: 2, supply: 80e-6, charge: 0.0022, spout: 0.01, windway: 0.003, siphon: 0.012, runFor: 240 };
  private tilt = [0, 0]; private lean = 0;
  private font: string;
  constructor(font: string) { this.font = font; this.root.addChild(this.back, this.dyn, this.front, this.labels); }
  private X(m: number): number { return this.ox + m * this.s; }
  private Y(m: number): number { return this.oy - m * this.s; }
  private P(mx: number, my: number): Pt { return [this.X(mx), this.Y(my)]; }

  layout(x: number, y: number, w: number, h: number): void {
    const ww = 1.32, wh = 1.44;
    this.s = Math.min(w / ww, h / wh);
    this.ox = x + (w - ww * this.s) / 2;
    this.oy = y + h - (h - wh * this.s) / 2;
    this.drawBack();
  }
  reset(p: FluteParams): void { this.p = p; this.time = 0; this.tilt = [0, 0]; this.lean = 0; this.drawBack(); }

  private drawBack(): void {
    const g = this.back, s = this.s, p = this.p, P = (x: number, y: number): Pt => this.P(x, y);
    g.clear();
    const ink = (pts: Pt[], fill: number, seed: number, lw = 1.4): void => shape(g, pts, { fill, line: C.ink, lineWidth: lw, seed, waver: 0.4 });
    stroke(g, [P(0.03, 0.025), P(1.29, 0.025)], 1.5, C.ink, 900);
    // the pool for the spent water
    ink(rect(this.X(0.06), this.Y(0.12), 1.2 * s, 0.09 * s), C.blueGrey, 901, 1.3);
    g.rect(this.X(0.075), this.Y(0.105), 1.17 * s, 0.045 * s).fill(WATER);
    for (let i = 0; i < p.tanks; i++) {
      const cx = CXS[i], x0 = cx - TANK.w / 2, sd = i === 0 ? -1 : 1;
      // legs, tank (sealed: the cover is part of it), hollow inside
      for (const lx of [x0 + 0.03, x0 + TANK.w - 0.055]) ink(rect(this.X(lx), this.Y(TANK.y0), 0.025 * s, (TANK.y0 - 0.12) * s), C.brown, 902 + i * 10 + lx, 1.1);
      ink(rect(this.X(x0 - 0.014), this.Y(TANK.y0 + TANK.h + 0.014), (TANK.w + 0.028) * s, (TANK.h + 0.028) * s), C.orange, 904 + i, 1.6);
      g.rect(this.X(x0), this.Y(TANK.y0 + TANK.h), TANK.w * s, TANK.h * s).fill(C.paperLight);
      // funnel and its spout through the cover
      ink([P(cx - FUN.w / 2, FUN.y1), P(cx + FUN.w / 2, FUN.y1), P(cx + 0.018, FUN.y0), P(cx + 0.018, TANK.y0 + TANK.h - 0.04), P(cx - 0.018, TANK.y0 + TANK.h - 0.04), P(cx - 0.018, FUN.y0)], C.gold, 906 + i, 1.3);
      // the flute's pipe out of the cover, and the flute itself leaning outward
      const fx = cx + sd * (TANK.w / 2 - 0.05), fy = TANK.y0 + TANK.h;
      ink(rect(this.X(fx - 0.009), this.Y(fy + 0.1), 0.018 * s, 0.1 * s), C.goldShade, 908 + i, 1);
      ink([P(fx - 0.014, fy + 0.09), P(fx + 0.014, fy + 0.09), P(fx + sd * 0.115 + 0.012, fy + 0.31), P(fx + sd * 0.115 - 0.012, fy + 0.31)], C.verdigris, 910 + i, 1.2);
      for (let k = 1; k <= 3; k++) g.circle(this.X(fx + sd * 0.115 * (k / 4.4)), this.Y(fy + 0.09 + 0.22 * (k / 4.4)), Math.max(1.2, 0.005 * s)).fill(C.ink);
      // bucket stand
      g.moveTo(this.X(cx - sd * 0.02), this.Y(FUN.y1 + 0.005)).lineTo(this.X(cx - sd * 0.02), this.Y(BUCKET_Y)).stroke({ color: C.brown, width: Math.max(2, 0.008 * s) });
    }
    // supply channel
    const top = ROCK.y + 0.15, sx = p.tanks === 2 ? ROCK.x : CXS[0] + 0.04;
    ink([P(sx - 0.2, top + 0.035), P(sx + 0.02, top + 0.035), P(sx + 0.02, top), P(sx - 0.2, top)], C.blueGrey, 915, 1.2);
    if (p.tanks === 2) g.moveTo(this.X(ROCK.x), this.Y(ROCK.y - 0.03)).lineTo(this.X(ROCK.x), this.Y(FUN.y1 - 0.05)).stroke({ color: C.brown, width: Math.max(2.5, 0.01 * s) });
    this.labels.removeChildren();
    const L = (ch: string, mx: number, my: number): void => {
      const t = new Text({ text: ch, style: { fontFamily: this.font, fontSize: Math.max(17, this.s * 0.06), fontWeight: '700', fill: C.vermilion, stroke: { color: 0xebdbb9, width: 3, join: 'round' } } });
      t.anchor.set(0.5); t.position.set(this.X(mx), this.Y(my));
      this.labels.addChild(t);
    };
    const c0 = CXS[0];
    L('ا', sx - 0.24, top + 0.02); L('ب', c0 - 0.2, BUCKET_Y + 0.03); L('ج', c0 + 0.17, FUN.y0 + 0.06);
    L('د', c0 + 0.11, TANK.y0 + 0.07); L('ه', c0 + TANK.w / 2 + 0.06, TANK.y0 + 0.1); L('و', c0 - TANK.w / 2 - 0.1, TANK.y0 + TANK.h + 0.32);
  }

  update(sim: FluteSim, dt: number): void {
    this.time += dt;
    const st = sim.s, s = this.s, p = this.p, g = this.dyn, f = this.front;
    const X = (m: number): number => this.X(m), Y = (m: number): number => this.Y(m);
    g.clear(); f.clear();
    const running = st[24] === 0;
    const supplying = running && p.supply > 0 && (!p.dumps || st[19] < p.dumps);
    // the rocking tank leans to the bucket it feeds
    const want = st[14] === 0 ? -1 : 1;
    this.lean += (want - this.lean) * Math.min(1, dt * 8);
    const top = ROCK.y + 0.15;
    if (p.tanks === 2) {
      const a = this.lean * 0.22, ca = Math.cos(a), sa = Math.sin(a);
      const R = (x: number, y: number): [number, number] => [X(ROCK.x + x * ca + y * sa), Y(ROCK.y - x * sa + y * ca)];
      const half = 0.2;
      f.poly([...R(-half, 0.05), ...R(-half, 0), ...R(half, 0), ...R(half, 0.05), ...R(half - 0.01, 0.05), ...R(half - 0.01, 0.012), ...R(-half + 0.01, 0.012), ...R(-half + 0.01, 0.05)]).fill(C.gold).stroke({ color: C.ink, width: 1.2 });
      f.circle(X(ROCK.x), Y(ROCK.y - 0.01), Math.max(2.5, 0.012 * s)).fill(C.ink);
      // its two light pipes
      for (const sd of [-1, 1]) { const e = R(sd * half, 0.006), e2 = R(sd * (half + 0.07), -0.012); f.moveTo(e[0], e[1]).lineTo(e2[0], e2[1]).stroke({ color: C.goldShade, width: Math.max(2, 0.008 * s) }); }
      if (supplying) {
        g.moveTo(X(ROCK.x + 0.01), Y(top)).lineTo(X(ROCK.x + 0.01), Y(ROCK.y + 0.02)).stroke({ color: JET, width: Math.max(1.5, 0.006 * s) });
        const e2 = R(want * (half + 0.07), -0.012);
        g.moveTo(e2[0], e2[1]).lineTo(e2[0] + want * 0.01 * s, Y(BUCKET_Y + 0.03)).stroke({ color: JET, width: Math.max(1.5, 0.006 * s) });
      }
    } else if (supplying) {
      g.moveTo(X(CXS[0] + 0.05), Y(top)).lineTo(X(CXS[0] + 0.05), Y(BUCKET_Y + 0.02)).stroke({ color: JET, width: Math.max(1.5, 0.006 * s) });
    }
    for (let i = 0; i < p.tanks; i++) {
      const cx = CXS[i], x0 = cx - TANK.w / 2, sd = i === 0 ? -1 : 1;
      // water in the tank
      const h = (st[4 + i] / FLUTE.At / FLUTE.lid) * TANK.h;
      if (h > 0.002) {
        g.rect(X(x0), Y(TANK.y0 + h), TANK.w * s, h * s).fill(WATER);
        for (let xx = X(x0) + 4; xx < X(x0 + TANK.w) - 4; xx += 6) g.rect(xx, Y(TANK.y0 + h) + 2 + Math.sin((xx + this.time * 12) * 0.2), 3, 1).fill({ color: C.waterLine, alpha: 0.6 });
      }
      // siphon: up inside the wall, over the bend under the cover, down outside to the pool
      const wx = cx + sd * (-TANK.w / 2 + 0.035) * -1, yb = TANK.y0 + (FLUTE.Hb / FLUTE.lid) * TANK.h, ym = TANK.y0 + (FLUTE.mouth / FLUTE.lid) * TANK.h;
      const ix = cx - sd * (TANK.w / 2 - 0.035), outx = cx - sd * (TANK.w / 2 + 0.04);
      void wx;
      const lw = Math.max(2.5, (p.siphon / 0.012) * 0.011 * s);
      const col = st[6 + i] === 1 ? JET : C.goldShade;
      f.moveTo(X(ix), Y(ym)).lineTo(X(ix), Y(yb)).lineTo(X(outx), Y(yb)).lineTo(X(outx), Y(0.13)).stroke({ color: C.ink, width: lw + 2, join: 'round' });
      f.moveTo(X(ix), Y(ym)).lineTo(X(ix), Y(yb)).lineTo(X(outx), Y(yb)).lineTo(X(outx), Y(0.13)).stroke({ color: col, width: lw, join: 'round' });
      // water standing in the funnel, and the stream down its spout
      const fv = st[2 + i] / FLUTE.funnel;
      if (fv > 0.004) {
        const d = (FUN.y1 - FUN.y0 - 0.01) * Math.sqrt(fv), wTop = 0.036 + (FUN.w - 0.036) * (d / (FUN.y1 - FUN.y0));
        g.poly([X(cx - 0.018), Y(FUN.y0), X(cx + 0.018), Y(FUN.y0), X(cx + wTop / 2), Y(FUN.y0 + d), X(cx - wTop / 2), Y(FUN.y0 + d)]).fill(WATER);
        g.rect(X(cx - 0.006), Y(TANK.y0 + TANK.h - 0.04), 0.012 * s, (TANK.h - 0.04 - h) * s).fill({ color: JET, alpha: 0.8 });
      }
      // bucket: tips forward while it pours, then comes back
      const pouring = st[10 + i] > 0;
      this.tilt[i] += ((pouring ? 1 : 0) - this.tilt[i]) * Math.min(1, dt * (pouring ? 10 : 4));
      const a = sd * this.tilt[i] * 1.05, ca = Math.cos(a), sa = Math.sin(a), px = cx - sd * 0.02, py = BUCKET_Y;
      const B = (x: number, y: number): [number, number] => [X(px + x * ca + y * sa), Y(py - x * sa + y * ca)];
      const bw = 0.13, bh = 0.1;
      // the charge in the bucket
      const fill = Math.min(1, (pouring ? st[10 + i] : st[i]) / (p.charge > 0 ? p.charge : 1));
      if (fill > 0.01) g.poly([...B(-bw + 0.012, 0.012), ...B(bw - 0.012, 0.012), ...B(bw - 0.012 + 0.02 * fill, 0.012 + (bh - 0.02) * fill), ...B(-bw + 0.012 - 0.02 * fill, 0.012 + (bh - 0.02) * fill)]).fill(WATER);
      f.poly([...B(-bw - 0.02, bh), ...B(-bw, 0), ...B(bw, 0), ...B(bw + 0.02, bh), ...B(bw + 0.008, bh), ...B(bw - 0.01, 0.012), ...B(-bw + 0.01, 0.012), ...B(-bw - 0.008, bh)]).fill(C.vermilion).stroke({ color: C.ink, width: 1.2 });
      f.circle(X(px), Y(py), Math.max(2.5, 0.011 * s)).fill(C.ink);
      if (pouring) { const lip = B(sd * (bw + 0.014), bh); g.moveTo(lip[0], lip[1]).lineTo(X(cx + sd * 0.03), Y(FUN.y1 - 0.02)).stroke({ color: JET, width: Math.max(3, 0.02 * s) }); }
      // the flute's voice: strokes rising from its mouth, longer when it is blown harder, jagged when it overblows
      const v = st[8 + i], fx = cx + sd * (TANK.w / 2 - 0.05) + sd * 0.115, fy = TANK.y0 + TANK.h + 0.31;
      if (v >= FLUTE.VMIN) {
        const shriek = v > FLUTE.VMAX, n = shriek ? 5 : 3, len = 0.05 + Math.min(0.09, (v - FLUTE.VMIN) * 0.004);
        for (let k = 0; k < n; k++) {
          const ang = sd * (0.25 + k * 0.32), ph = this.time * (shriek ? 14 : 5) + k;
          const r0 = 0.03 + 0.012 * Math.sin(ph), r1 = r0 + len;
          const wob = shriek ? 0.012 * Math.sin(ph * 3) : 0;
          f.moveTo(X(fx + Math.sin(ang) * r0), Y(fy + Math.cos(ang) * r0)).lineTo(X(fx + Math.sin(ang) * (r0 + len / 2) + wob), Y(fy + Math.cos(ang) * (r0 + len / 2))).lineTo(X(fx + Math.sin(ang) * r1), Y(fy + Math.cos(ang) * r1)).stroke({ color: shriek ? C.vermilion : C.lapis, width: Math.max(1.6, 0.007 * s), cap: 'round' });
        }
      } else if (v > 1) f.circle(X(fx), Y(fy + 0.03), Math.max(1.5, 0.006 * s)).fill({ color: C.blueGrey, alpha: 0.7 });
      // the siphon's outfall
      if (st[6 + i] === 1) g.rect(X(outx - 0.005), Y(0.13), 0.01 * s, 0.03 * s).fill(JET);
    }
  }
}
