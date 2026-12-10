// Machine 4 drawn as one page: the machinery house (enlarged, as a manuscript would draw the part that matters),
// the two downpipes, and the fountain in its pool drawn to scale, so that the height of the jets can be read.
import { Container, Graphics, Text } from 'pixi.js';
import { FOUNT, type FountainSim } from '../sim/fountain.ts';
import { num } from '../i18n.ts';
import { arc, hash, rect, shape, stroke, type Pt } from './ink.ts';
import { C } from './palette.ts';

const WATER = 0x2c5b82, JET = 0x5d93b5;
// world layout (m). The pool and the jets are to scale; the house is drawn about twice its size.
const POOL = { x: 3.08, y: 0.28 }, NOZ_Y = POOL.y + FOUNT.riser;
const HOUSE = { x0: 0.05, x1: 1.97, y0: 2.3, y1: 4.25 }, MIDX = 1.01;
const COMP = { w: 0.8, bot: 2.4, h: 0.7 }, PIVOT = { x: MIDX, y: 3.76 }, BK_Y = 3.36;

export class FountainScene {
  readonly root = new Container();
  private back = new Graphics();
  private dyn = new Graphics();
  private pipe = new Graphics();
  private front = new Graphics();
  private labels = new Container();
  private s = 80; private ox = 0; private oy = 0;
  private time = 0;
  private font: string;
  private drops: { x: number; y: number; vx: number; vy: number; life: number }[] = [];
  /** which shapes exist in this level: 0 both, 1 single jet only, -1 six only */
  only = 0;

  constructor(font: string) {
    this.font = font;
    this.root.addChild(this.back, this.dyn, this.pipe, this.front, this.labels);
  }
  private X(m: number): number { return this.ox + m * this.s; }
  private Y(m: number): number { return this.oy - m * this.s; }
  private P(mx: number, my: number): Pt { return [this.X(mx), this.Y(my)]; }

  layout(x: number, y: number, w: number, h: number): void {
    const ww = 4.9, wh = 4.35;
    this.s = Math.min(w / ww, h / wh);
    this.ox = x + (w - ww * this.s) / 2;
    this.oy = y + h - (h - wh * this.s) / 2;
    this.drawBack();
    this.labels.removeChildren();
    const L = (ch: string, mx: number, my: number): void => {
      const t = new Text({ text: ch, style: { fontFamily: this.font, fontSize: Math.max(17, this.s * 0.2), fontWeight: '700', fill: C.vermilion, stroke: { color: 0xebdbb9, width: 3, join: 'round' } } });
      t.anchor.set(0.5); t.position.set(this.X(mx), this.Y(my));
      this.labels.addChild(t);
    };
    L('ا', MIDX + 0.35, 4.1);
    L('ب', HOUSE.x1 + 0.12, BK_Y);
    L('ج', HOUSE.x1 + 0.12, COMP.bot + 0.3);
    L('د', POOL.x + 0.28, NOZ_Y - 0.25);
    L('ه', POOL.x + 1.2, POOL.y + 0.3);
    // numerals on the rule: metres above the nozzle
    for (let i = 0; i <= 2; i++) {
      const t = new Text({ text: num(i), style: { fontFamily: this.font, fontSize: Math.max(12, this.s * 0.13), fill: C.ink } });
      t.anchor.set(0, 0.5); t.position.set(this.X(POOL.x + FOUNT.poolR + 0.17), this.Y(NOZ_Y + i));
      this.labels.addChild(t);
    }
  }
  reset(): void { this.drops.length = 0; }

  private drawBack(): void {
    const g = this.back, s = this.s, P = (x: number, y: number): Pt => this.P(x, y);
    g.clear();
    const ink = (pts: Pt[], fill: number, seed: number, lw = 1.4): void => shape(g, pts, { fill, line: C.ink, lineWidth: lw, seed, waver: 0.5 });
    // ground and the pool (a basin sunk in it)
    stroke(g, [P(0.02, 0.1), P(POOL.x - FOUNT.poolR - 0.12, 0.1)], 1.5, C.ink, 400);
    ink([P(POOL.x - FOUNT.poolR - 0.12, POOL.y + 0.12), P(POOL.x - FOUNT.poolR - 0.12, 0.0), P(POOL.x + FOUNT.poolR + 0.12, 0.0), P(POOL.x + FOUNT.poolR + 0.12, POOL.y + 0.12), P(POOL.x + FOUNT.poolR, POOL.y + 0.12), P(POOL.x + FOUNT.poolR, 0.1), P(POOL.x - FOUNT.poolR, 0.1), P(POOL.x - FOUNT.poolR, POOL.y + 0.12)], C.orange, 401);
    for (let x = POOL.x - FOUNT.poolR - 0.06; x < POOL.x + FOUNT.poolR + 0.1; x += 0.16) g.circle(this.X(x), this.Y(0.05), 0.022 * s).fill(C.lapis);
    // the house: a framed chamber on a stand
    ink(rect(this.X(HOUSE.x0), this.Y(HOUSE.y1), (HOUSE.x1 - HOUSE.x0) * s, (HOUSE.y1 - HOUSE.y0) * s), C.paperLight, 402, 1.6);
    for (const px of [HOUSE.x0 + 0.1, HOUSE.x1 - 0.1]) ink(rect(this.X(px - 0.05), this.Y(HOUSE.y0), 0.1 * s, (HOUSE.y0 - 0.1) * s), C.brown, 403 + px, 1.2);
    stroke(g, [P(HOUSE.x0 - 0.06, HOUSE.y1 + 0.02), P(HOUSE.x1 + 0.06, HOUSE.y1 + 0.02)], 0.05 * s, C.vermilion, 405);
    // compartments (two cells with one partition)
    const cx0 = MIDX - COMP.w, cx1 = MIDX + COMP.w, t = 0.03;
    ink([P(cx0 - t, COMP.bot + COMP.h), P(cx0 - t, COMP.bot - t), P(cx1 + t, COMP.bot - t), P(cx1 + t, COMP.bot + COMP.h), P(cx1, COMP.bot + COMP.h), P(cx1, COMP.bot), P(MIDX + t / 2, COMP.bot), P(MIDX + t / 2, COMP.bot + COMP.h), P(MIDX - t / 2, COMP.bot + COMP.h), P(MIDX - t / 2, COMP.bot), P(cx0, COMP.bot), P(cx0, COMP.bot + COMP.h)], C.gold, 406, 1.3);
    // supply spout from the wall, over the funnel
    stroke(g, [P(HOUSE.x0, 4.14), P(MIDX - 0.12, 4.14), P(MIDX - 0.04, 4.08)], 0.05 * s, C.goldShade, 407);
    // riser and the brass sphere of the fountain head
    ink(rect(this.X(POOL.x - 0.035), this.Y(NOZ_Y - 0.06), 0.07 * s, (NOZ_Y - 0.06 - 0.1) * s), C.gold, 408, 1.3);
    ink(rect(this.X(POOL.x - 0.09), this.Y(POOL.y + 0.2), 0.18 * s, 0.12 * s), C.goldShade, 409, 1.2);
    ink(arc(this.X(POOL.x), this.Y(NOZ_Y - 0.02), 0.085 * s, 0.085 * s, 0, Math.PI * 2, 16), C.goldLight, 410, 1.3);
    if (this.only !== 1) for (const k of [-1, -0.5, 0.5, 1]) g.circle(this.X(POOL.x + k * 0.06), this.Y(NOZ_Y + 0.04), Math.max(1.2, 0.012 * s)).fill(C.ink);
    // ruled scale beside the fountain: half metres above the nozzle
    for (let i = 0; i <= 4; i++) {
      const yy = NOZ_Y + i * 0.5, xx = POOL.x + FOUNT.poolR + 0.02;
      g.moveTo(this.X(xx), this.Y(yy)).lineTo(this.X(xx + (i % 2 ? 0.07 : 0.12)), this.Y(yy)).stroke({ color: C.ink, width: i % 2 ? 0.8 : 1.3 });
    }
    g.moveTo(this.X(POOL.x + FOUNT.poolR + 0.02), this.Y(NOZ_Y)).lineTo(this.X(POOL.x + FOUNT.poolR + 0.02), this.Y(NOZ_Y + 2)).stroke({ color: C.ink, width: 0.9 });
  }

  update(sim: FountainSim, dt: number): void {
    this.time += dt;
    const st = sim.s, s = this.s, g = this.dyn, X = (m: number): number => this.X(m), Y = (m: number): number => this.Y(m);
    g.clear();
    const f = this.front, pg = this.pipe;
    f.clear(); pg.clear();
    const side = st[2];
    // pool water
    const yw = Y(POOL.y) + Math.sin(this.time * 1.2) * 0.4;
    g.rect(X(POOL.x - FOUNT.poolR), yw, FOUNT.poolR * 2 * s, Y(0.1) - yw).fill(WATER);
    for (let x = X(POOL.x - FOUNT.poolR) + 3; x < X(POOL.x + FOUNT.poolR) - 3; x += 5) g.rect(x, yw + 3 + Math.sin((x + this.time * 14) * 0.15) * 1.1, 3, 1).fill({ color: C.waterLine, alpha: 0.55 });
    // compartments: water standing in them (z above H), else empty
    for (let i = 0; i < 2; i++) {
      const sd = i === 0 ? 1 : -1, z = st[i];
      const lvl = Math.max(0, Math.min(1, (z - FOUNT.H) / FOUNT.depth)) * COMP.h;
      const x0 = sd === 1 ? MIDX + 0.015 : MIDX - COMP.w, w = COMP.w - 0.015;
      if (lvl > 0.004) g.rect(X(x0), Y(COMP.bot + lvl), w * s, lvl * s).fill(WATER);
      // downpipe: from the compartment floor down, across under the ground, up the riser; filled as far as the water stands
      const px = sd === 1 ? MIDX + COMP.w * 0.5 : MIDX - COMP.w * 0.5, yb = 0.16 + (sd === 1 ? 0.05 : 0);
      const path: Pt[] = [[X(px), Y(COMP.bot - 0.03)], [X(px), Y(yb)], [X(POOL.x + (sd === 1 ? 0 : -0.02)), Y(yb)]];
      stroke(pg, path, Math.max(3, 0.05 * s), C.goldShade, 420 + i);
      if (z > 0.01) {
        const top = COMP.bot - 0.03 - (1 - Math.min(1, z / FOUNT.H)) * (COMP.bot - 0.03 - NOZ_Y);
        pg.moveTo(X(px), Y(top)).lineTo(X(px), Y(yb)).lineTo(X(POOL.x), Y(yb)).stroke({ color: JET, width: Math.max(1.5, 0.022 * s) });
      }
    }
    // rocking pipe with its funnel, leaning to the running side
    const lean = side * 0.16, c = Math.cos(lean), sn = Math.sin(lean), half = 0.74;
    const R = (u: number, v: number): Pt => [X(PIVOT.x + u * c + v * sn), Y(PIVOT.y - u * sn + v * c)];
    stroke(f, [R(-half, -0.1), R(-half, 0), R(half, 0), R(half, -0.1)], Math.max(3, 0.055 * s), C.verdigris, 430);
    shape(f, [R(-0.13, 0.27), R(-0.03, 0.03), R(0.03, 0.03), R(0.13, 0.27)], { fill: C.verdigris, line: C.ink, lineWidth: 1.2, seed: 431, waver: 0.3 });
    f.circle(X(PIVOT.x), Y(PIVOT.y), Math.max(2, 0.03 * s)).fill(C.ink);
    f.circle(X(PIVOT.x), Y(PIVOT.y), Math.max(1, 0.012 * s)).fill(C.goldLight);
    stroke(f, [[X(PIVOT.x), Y(PIVOT.y)], [X(PIVOT.x), Y(COMP.bot + COMP.h)]], 1.4, C.ink, 432);
    const running = sim.q1 + sim.q6 > 0 || sim.t > 0;
    if (running) {
      // supply into the funnel, and the main stream from the low end into its compartment
      f.moveTo(X(MIDX - 0.04), Y(4.08)).lineTo(X(MIDX - 0.01), Y(PIVOT.y + 0.12)).stroke({ color: JET, width: Math.max(2, 0.03 * s) });
      const e = R(side * half, -0.1);
      const zi = side === 1 ? st[0] : st[1];
      const lvl = Math.max(0, Math.min(1, (zi - FOUNT.H) / FOUNT.depth)) * COMP.h;
      f.moveTo(e[0], e[1]).lineTo(e[0], Y(COMP.bot + lvl)).stroke({ color: JET, width: Math.max(2, 0.028 * s) });
      // the bleed: a thin thread from the onyx into the bucket
      if (!this.only && st[side === 1 ? 5 : 6] < 0) { const b = R(side * 0.38, -0.03); f.moveTo(b[0], b[1]).lineTo(b[0], Y(BK_Y + 0.02)).stroke({ color: JET, width: 1, alpha: 0.9 }); }
    }
    // the two tipping buckets
    if (!this.only) for (let i = 0; i < 2; i++) {
      const sd = i === 0 ? 1 : -1, clock = st[5 + i];
      const bx = MIDX + sd * 0.38;
      const tip = clock < 0 ? 0 : clock < 0.5 ? clock / 0.5 : clock < FOUNT.tDump ? 1 : Math.max(0, 1 - (clock - FOUNT.tDump) / (FOUNT.tBack - FOUNT.tDump));
      const a = sd * tip * 0.95, ca = Math.cos(a), sa = Math.sin(a);
      const B = (u: number, v: number): Pt => [X(bx + (u * sd) * ca + v * sa), Y(BK_Y - (u * sd) * sa + v * ca)];
      const fill = clock < 0 ? st[3 + i] / FOUNT.bucket : clock < FOUNT.tDump ? 1 - clock / FOUNT.tDump : 0;
      if (fill > 0.02) { const hh = 0.02 + 0.16 * Math.sqrt(fill); f.poly([...B(-0.15, 0), ...B(0.19 * hh / 0.19 + 0.01, hh - 0.01), ...B(-0.15, hh)]).fill(WATER); }
      shape(f, [B(-0.18, 0.21), B(-0.18, -0.03), B(-0.14, -0.03), B(0.24, 0.18), B(0.2, 0.21), B(-0.13, 0.035), B(-0.13, 0.21)], { fill: C.gold, line: C.ink, lineWidth: 1.2, seed: 440 + i, waver: 0.25 });
      stroke(f, [B(-0.15, 0), B(-0.25, 0.12)], Math.max(1.5, 0.02 * s), C.goldShade, 442 + i); // the tail that kicks the pipe
      f.circle(B(0, 0.02)[0], B(0, 0.02)[1], Math.max(1.5, 0.018 * s)).fill(C.ink);
      if (clock >= 0 && clock < FOUNT.tDump) { const e = B(0.21, 0.19); f.moveTo(e[0], e[1]).lineTo(e[0] + sd * 3, Y(COMP.bot + 0.05)).stroke({ color: JET, width: Math.max(2, 0.035 * s) }); }
    }
    // the jets, to scale
    const nx = POOL.x, ny = NOZ_Y + 0.06;
    if (st[0] > 0.02 && sim.q1 > 0) {
      const rise = FOUNT.eff * st[0], top = ny + rise, w = Math.max(1.6, 0.02 * s);
      const sway = Math.sin(this.time * 7) * 0.008;
      g.moveTo(X(nx), Y(ny)).quadraticCurveTo(X(nx + sway), Y(ny + rise * 0.5), X(nx + sway * 2), Y(top)).stroke({ color: JET, width: w });
      g.moveTo(X(nx), Y(ny)).quadraticCurveTo(X(nx + sway), Y(ny + rise * 0.5), X(nx + sway * 2), Y(top)).stroke({ color: C.waterLine, width: w * 0.35 });
      // the crown: water turning over and falling back
      for (const k of [-1, 1]) g.moveTo(X(nx + sway * 2), Y(top)).quadraticCurveTo(X(nx + k * 0.07), Y(top + 0.03), X(nx + k * 0.1), Y(top - 0.12)).stroke({ color: JET, width: w * 0.7, alpha: 0.9 });
      if (hash(Math.floor(this.time * 40), 3) < 0.7) this.drops.push({ x: nx + (hash(Math.floor(this.time * 40), 5) - 0.5) * 0.14, y: top - 0.1, vx: (hash(Math.floor(this.time * 40), 9) - 0.5) * 0.3, vy: 0, life: 1.4 });
    }
    if (st[1] > 0.02 && sim.q6 > 0) {
      const v = Math.sqrt(FOUNT.eff * 2 * 9.81 * st[1]), vx = v * FOUNT.sin, vy = v * FOUNT.cos, w = Math.max(1.3, 0.014 * s);
      const tEnd = (vy + Math.sqrt(vy * vy + 2 * 9.81 * (ny - POOL.y))) / 9.81;
      // six holes round the sphere seen from the side: two in profile, four foreshortened
      for (const k of [-1, -0.5, 0.5, 1]) {
        const pts: number[] = [];
        for (let i = 0; i <= 14; i++) { const tt = (tEnd * i) / 14; pts.push(X(nx + k * (0.03 + vx * tt)), Y(ny + vy * tt - 4.905 * tt * tt)); }
        g.moveTo(pts[0], pts[1]);
        for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
        g.stroke({ color: JET, width: Math.abs(k) === 1 ? w : w * 0.8, alpha: Math.abs(k) === 1 ? 1 : 0.75 });
        const lx = nx + k * (0.03 + vx * tEnd);
        if (Math.abs(lx - nx) <= FOUNT.poolR) g.ellipse(X(lx), yw + 1, (0.05 + 0.03 * Math.sin(this.time * 9 + k)) * s, 1.6).stroke({ color: C.waterLine, width: 1 });
        else g.ellipse(X(lx), Y(POOL.y + 0.12), 0.06 * s, 2).fill({ color: WATER, alpha: 0.6 });
      }
    }
    // water running over a compartment's rim
    for (let i = 0; i < 2; i++) if (st[i] >= FOUNT.H + FOUNT.depth - 1e-6 && (i === 0 ? side === 1 : side === -1)) {
      const xx = i === 0 ? MIDX + COMP.w + 0.04 : MIDX - COMP.w - 0.04;
      g.moveTo(X(xx), Y(COMP.bot + COMP.h)).lineTo(X(xx), Y(HOUSE.y0 + 0.02)).stroke({ color: JET, width: Math.max(2, 0.03 * s) });
    }
    // falling drops of the crown
    for (let i = this.drops.length - 1; i >= 0; i--) {
      const d = this.drops[i];
      d.vy -= 9.81 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.life -= dt;
      if (d.y < POOL.y || d.life < 0) { this.drops.splice(i, 1); continue; }
      g.circle(X(d.x), Y(d.y), 1.2).fill({ color: JET, alpha: 0.85 });
    }
    if (this.drops.length > 80) this.drops.splice(0, this.drops.length - 80);
  }
}
