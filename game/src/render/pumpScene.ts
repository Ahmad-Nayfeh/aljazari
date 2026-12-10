// Machine 5 drawn as one page, flattened as a manuscript would: the paddle wheel in the stream seen from the side,
// its shaft and gear seen edge-on, the toothed disc with its dowel, the slotted lever, the two opposed cylinders
// with their flap valves, and the two delivery pipes that join into one riser. The riser is twenty cubits; it is drawn broken.
import { Container, Graphics, Text } from 'pixi.js';
import { PUMP, type PumpSim } from '../sim/pump.ts';
import { arc, rect, shape, stroke, type Pt } from './ink.ts';
import { C } from './palette.ts';

const WATER = 0x2c5b82, JET = 0x5d93b5;
const K = 1.8; // the linkage is drawn at 1.8 times its size
const LX = 3.15, PIV_Y = 2.5, LD = PUMP.L * K, AD = PUMP.a * K, CY = PIV_Y - AD;
const DISC = { x: LX, y: PIV_Y - LD, r: 0.5 }, WHEEL = { x: 1.2, y: PIV_Y - LD, r: 1.0 };
const RIVER = 0.55, HALF = 0.2, JOIN_Y = 3.1, TOP_Y = 4.4;
// for each cylinder (sd = +1 right, -1 left): body from BODY0 to the end wall, then the valve box
const BODY0 = 0.35, BOX = 0.95, PIPE = 0.86, PIST0 = 0.63;

export class PumpScene {
  readonly root = new Container();
  private back = new Graphics();
  private dyn = new Graphics();
  private front = new Graphics();
  private labels = new Container();
  private s = 80; private ox = 0; private oy = 0;
  private time = 0; private lastX = 0; private dir = 0; private flap = [0, 0, 0, 0];
  private font: string;
  constructor(font: string) { this.font = font; this.root.addChild(this.back, this.dyn, this.front, this.labels); }
  private X(m: number): number { return this.ox + m * this.s; }
  private Y(m: number): number { return this.oy - m * this.s; }
  private P(mx: number, my: number): Pt { return [this.X(mx), this.Y(my)]; }

  layout(x: number, y: number, w: number, h: number): void {
    const ww = 4.75, wh = 4.75;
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
    L('ا', 0.45, 2.55); L('ب', LX + 0.68, DISC.y - 0.3); L('ج', LX + 0.2, PIV_Y + 0.22);
    L('د', LX + BODY0 + 0.2, CY + 0.38); L('ه', LX + BOX + 0.2, CY); L('و', LX + 0.22, 3.75);
  }
  reset(): void { this.lastX = 0; this.dir = 0; this.flap = [0, 0, 0, 0]; }

  private drawBack(): void {
    const g = this.back, s = this.s, P = (x: number, y: number): Pt => this.P(x, y);
    g.clear();
    const ink = (pts: Pt[], fill: number, seed: number, lw = 1.4): void => shape(g, pts, { fill, line: C.ink, lineWidth: lw, seed, waver: 0.5 });
    // river bed
    ink([P(0.02, 0.12), P(4.72, 0.12), P(4.72, 0.0), P(0.02, 0.0)], C.orange, 500);
    for (let x = 0.1; x < 4.7; x += 0.16) g.circle(this.X(x), this.Y(0.06), 0.022 * s).fill(C.lapis);
    // the frame: two posts and a beam that carries the lever's pivot
    for (const px of [LX - 1.22, LX + 1.22]) ink(rect(this.X(px - 0.05), this.Y(PIV_Y + 0.02), 0.1 * s, (PIV_Y - 0.1) * s), C.brown, 501 + px, 1.2);
    ink(rect(this.X(LX - 1.32), this.Y(PIV_Y + 0.1), 2.64 * s, 0.12 * s), C.brown, 503, 1.3);
    // pipes: suction down into the river, delivery up to the join, then the riser and its spout
    const pw = Math.max(4, 0.075 * s);
    for (const sd of [1, -1]) {
      const px = LX + sd * PIPE;
      stroke(g, [P(px, CY - HALF), P(px, 0.3)], pw, C.goldShade, 510 + sd);
      stroke(g, [P(px, CY + HALF), P(px, JOIN_Y), P(LX, JOIN_Y)], pw, C.goldShade, 512 + sd);
      // strainer at the foot of the suction pipe
      ink([P(px - 0.07, 0.3), P(px + 0.07, 0.3), P(px + 0.05, 0.2), P(px - 0.05, 0.2)], C.goldShade, 514 + sd, 1.1);
    }
    stroke(g, [P(LX, JOIN_Y), P(LX, 3.62)], pw, C.goldShade, 516);
    stroke(g, [P(LX, 3.8), P(LX, TOP_Y), P(LX + 0.5, TOP_Y), P(LX + 0.56, TOP_Y - 0.08)], pw, C.goldShade, 517);
    // the break in the riser: it is far longer than the page
    for (const yy of [3.62, 3.8]) stroke(g, [P(LX - 0.1, yy - 0.03), P(LX - 0.03, yy + 0.03), P(LX + 0.03, yy - 0.03), P(LX + 0.1, yy + 0.03)], 1.4, C.ink, 518 + yy);
    // the channel at the top
    ink([P(LX + 0.3, 4.12), P(LX + 0.3, 3.86), P(LX + 1.3, 3.86), P(LX + 1.3, 4.12), P(LX + 1.24, 4.12), P(LX + 1.24, 3.92), P(LX + 0.36, 3.92), P(LX + 0.36, 4.12)], C.orange, 520, 1.3);
    // cylinders and valve boxes
    for (const sd of [1, -1]) {
      const a = LX + sd * BODY0, b = LX + sd * BOX;
      ink(rect(this.X(Math.min(a, b)), this.Y(CY + HALF + 0.03), Math.abs(b - a) * s, (2 * HALF + 0.06) * s), C.gold, 522 + sd, 1.5);
      g.rect(this.X(Math.min(a, b) + (sd === 1 ? 0 : 0.03)), this.Y(CY + HALF), (Math.abs(b - a) - 0.03) * s, 2 * HALF * s).fill(C.paperLight);
    }
  }

  update(sim: PumpSim, dt: number): void {
    this.time += dt;
    const st = sim.s, p = sim.p, s = this.s, g = this.dyn, f = this.front;
    const X = (m: number): number => this.X(m), Y = (m: number): number => this.Y(m), P = (x: number, y: number): Pt => this.P(x, y);
    g.clear(); f.clear();
    const phi = st[0], x = st[9];
    if (x !== this.lastX) { this.dir = x > this.lastX ? 1 : -1; this.lastX = x; } else if (st[5] !== 0 || sim.t === 0) this.dir = 0;
    // the river, running to the right
    const yw = Y(RIVER) + Math.sin(this.time * 1.3) * 0.5;
    g.rect(X(0.02), yw, 4.7 * s, Y(0.12) - yw).fill(WATER);
    const drift = this.time * (p.hand > 0 ? 0.15 : p.stream) * s * 0.6;
    for (let i = 0; i < 26; i++) {
      const xx = X(0.02) + ((i * 0.19 * s + drift) % (4.6 * s)), yy = yw + 4 + (i % 4) * ((Y(0.12) - yw - 8) / 4);
      g.rect(xx, yy, 0.09 * s, 1.2).fill({ color: C.waterLine, alpha: 0.6 });
    }
    // paddle wheel (it turns `gear` times for each turn of the disc)
    const wa = -(st[7] * 2 * Math.PI + phi) * p.gear;
    for (let i = 0; i < 8; i++) {
      const a = wa + (i * Math.PI) / 4, c = Math.cos(a), sn = Math.sin(a);
      const tip: Pt = [X(WHEEL.x + c * WHEEL.r), Y(WHEEL.y + sn * WHEEL.r)];
      stroke(g, [P(WHEEL.x, WHEEL.y), tip], Math.max(2, 0.03 * s), C.brown, 530 + i);
      shape(g, [[tip[0] - sn * 0.16 * s, tip[1] - c * 0.16 * s], [tip[0] + sn * 0.16 * s, tip[1] + c * 0.16 * s], [tip[0] + sn * 0.16 * s - c * 0.06 * s, tip[1] + c * 0.16 * s + sn * 0.06 * s], [tip[0] - sn * 0.16 * s - c * 0.06 * s, tip[1] - c * 0.16 * s + sn * 0.06 * s]], { fill: C.verdigris, line: C.ink, lineWidth: 1, seed: 540 + i, waver: 0.2 });
    }
    stroke(g, arc(X(WHEEL.x), Y(WHEEL.y), 0.72 * s, 0.72 * s, 0, Math.PI * 2, 28), Math.max(2, 0.035 * s), C.brown, 550, true);
    // shaft and the gear on it, seen edge-on; its teeth pass as it turns
    const rg = DISC.r / p.gear, gx = DISC.x - DISC.r - 0.09;
    g.rect(X(WHEEL.x), Y(WHEEL.y + 0.035), (gx - WHEEL.x) * s, 0.07 * s).fill(C.goldShade).stroke({ color: C.ink, width: 1 });
    g.circle(X(WHEEL.x), Y(WHEEL.y), 0.09 * s).fill(C.goldLight).stroke({ color: C.ink, width: 1.2 });
    g.rect(X(gx), Y(WHEEL.y + rg), 0.09 * s, 2 * rg * s).fill(C.gold).stroke({ color: C.ink, width: 1.3 });
    const nt = Math.max(3, Math.round(rg * 14));
    for (let i = 0; i < nt; i++) { const yy = Math.sin(wa + (i * Math.PI) / nt) * rg; g.moveTo(X(gx), Y(WHEEL.y + yy)).lineTo(X(gx + 0.09), Y(WHEEL.y + yy)).stroke({ color: C.ink, width: 1 }); }
    // the toothed disc and its dowel
    g.circle(X(DISC.x), Y(DISC.y), DISC.r * s).fill(C.goldLight).stroke({ color: C.ink, width: 1.5 });
    for (let i = 0; i < 28; i++) { const a = phi + (i * Math.PI) / 14; g.moveTo(X(DISC.x + Math.sin(a) * DISC.r), Y(DISC.y - Math.cos(a) * DISC.r)).lineTo(X(DISC.x + Math.sin(a) * (DISC.r - 0.05)), Y(DISC.y - Math.cos(a) * (DISC.r - 0.05))).stroke({ color: C.ink, width: 1 }); }
    g.circle(X(DISC.x), Y(DISC.y), 0.035 * s).fill(C.ink);
    const rd = p.crank * K, pin: Pt = [X(DISC.x + rd * Math.sin(phi)), Y(DISC.y - rd * Math.cos(phi))];
    // chambers: water, pistons, rods
    const off = x * K;
    for (let k = 0; k < 2; k++) {
      const sd = k === 0 ? 1 : -1, face = LX + sd * (PIST0 + 0.03) + off, wall = LX + sd * BOX - sd * 0.03;
      const fill = k < p.cylinders ? Math.max(0, Math.min(1, st[3 + k] / sim.chamber(sd, x))) : 0;
      if (fill > 0.01) g.rect(X(Math.min(face, wall)), Y(CY - HALF + 2 * HALF * fill), Math.abs(wall - face) * s, 2 * HALF * fill * s).fill(WATER);
      const pc = LX + sd * PIST0 + off;
      f.rect(X(pc - 0.035), Y(CY + HALF), 0.07 * s, 2 * HALF * s).fill(C.brown).stroke({ color: C.ink, width: 1.2 });
      f.rect(X(pc - 0.012), Y(CY + HALF), 0.024 * s, 2 * HALF * s).fill(C.paperStain); // the hemp packing between the two discs
      stroke(f, [P(LX + AD * (x / PUMP.a), CY), P(pc, CY)], Math.max(2, 0.03 * s), C.blueGrey, 560 + k);
    }
    // water in the delivery pipes and the riser
    const frac = p.lift > 0 ? st[6] / p.lift : 0, lvl = CY + HALF + frac * (TOP_Y - CY - HALF), w = Math.max(1.5, 0.03 * s);
    if (frac > 0.002) {
      for (let k = 0; k < p.cylinders; k++) { const px = LX + (k === 0 ? 1 : -1) * PIPE; g.moveTo(X(px), Y(CY + HALF)).lineTo(X(px), Y(Math.min(lvl, JOIN_Y))); if (lvl >= JOIN_Y) g.lineTo(X(LX), Y(JOIN_Y)); g.stroke({ color: JET, width: w }); }
      if (lvl > JOIN_Y) { g.moveTo(X(LX), Y(JOIN_Y)).lineTo(X(LX), Y(Math.min(lvl, 3.62))).stroke({ color: JET, width: w }); if (lvl > 3.8) g.moveTo(X(LX), Y(3.8)).lineTo(X(LX), Y(lvl)).stroke({ color: JET, width: w }); }
    }
    for (let k = 0; k < p.cylinders; k++) if (st[3 + k] > 1e-5 && p.suctionH < PUMP.Hatm) { const px = LX + (k === 0 ? 1 : -1) * PIPE; g.moveTo(X(px), Y(0.3)).lineTo(X(px), Y(CY - HALF)).stroke({ color: JET, width: w }); }
    // water in the channel, and the stream from the spout
    const got = Math.min(1, st[2] / 0.15);
    if (got > 0) g.rect(X(LX + 0.36), Y(3.92 + 0.02 + got * 0.16), 0.88 * s, (0.02 + got * 0.16) * s).fill(WATER);
    if (sim.qUp > 0 && st[6] >= p.lift - 1e-9) {
      g.moveTo(X(LX), Y(TOP_Y)).lineTo(X(LX + 0.5), Y(TOP_Y)).stroke({ color: JET, width: w });
      g.moveTo(X(LX + 0.56), Y(TOP_Y - 0.08)).quadraticCurveTo(X(LX + 0.66), Y(TOP_Y - 0.15), X(LX + 0.68), Y(3.94)).stroke({ color: JET, width: Math.max(2, 0.04 * s * Math.min(1, 0.4 + sim.qUp * 500)) });
    }
    // the four flaps: each swings open when the water moves its way
    for (let k = 0; k < p.cylinders; k++) {
      const sd = k === 0 ? 1 : -1, grows = -sd * this.dir; // > 0 while this cylinder draws
      const want = [
        p.sValve === 1 ? (grows > 0 ? 1 : 0) : (grows < 0 && st[3 + k] > 1e-5 ? 1 : 0),
        p.dValve === 1 ? (grows < 0 && sim.qUp > 0 ? 1 : 0) : (grows > 0 && st[6] > 0 ? 1 : 0),
      ];
      for (let j = 0; j < 2; j++) {
        const i = k * 2 + j; this.flap[i] += (want[j] - this.flap[i]) * Math.min(1, dt * 14);
        const px = LX + sd * PIPE, py = j === 0 ? CY - HALF : CY + HALF, way = j === 0 ? p.sValve : p.dValve; // +1 opens upward
        const a = this.flap[i] * 0.9 * way, hx = px - 0.055, ex = hx + 0.11 * Math.cos(a), ey = py + 0.11 * Math.sin(a);
        f.moveTo(X(hx), Y(py)).lineTo(X(ex), Y(ey)).stroke({ color: C.vermilion, width: Math.max(2.5, 0.035 * s), cap: 'round' });
        f.circle(X(hx), Y(py), Math.max(1.5, 0.018 * s)).fill(C.ink);
      }
    }
    // the slotted lever, hung from its pivot, with the dowel in its slot
    const th = Math.atan2(rd * Math.sin(phi), LD + rd * Math.cos(phi)), c = Math.cos(th), sn = Math.sin(th);
    const A = (d: number): Pt => [X(LX + d * sn), Y(PIV_Y - d * c)];
    stroke(f, [A(0), A(LD + 0.45)], Math.max(4, 0.085 * s), C.verdigris, 570);
    f.moveTo(...A(LD - 0.26)).lineTo(...A(LD + 0.26)).stroke({ color: C.paperLight, width: Math.max(1.5, 0.03 * s) });
    f.circle(pin[0], pin[1], Math.max(2.5, 0.04 * s)).fill(C.vermilion).stroke({ color: C.ink, width: 1 });
    f.circle(X(LX), Y(PIV_Y), Math.max(3, 0.05 * s)).fill(C.ink);
    f.circle(X(LX), Y(PIV_Y), Math.max(1.2, 0.02 * s)).fill(C.goldLight);
    f.circle(X(LX + AD * (x / PUMP.a)), Y(CY), Math.max(2, 0.03 * s)).fill(C.ink);
  }
}
