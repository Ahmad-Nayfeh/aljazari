// Machine 2: the tipping bucket (kaffa, al-Jazari I.2 section 2) feeding the wine servant (II.10).
// A tank drips into a half-boat vessel on an off-centre axle. It rests on a stop while filling; when the
// water's weight ahead of the axle outweighs the vessel's tail it snaps over, empties into a trough and
// falls back. The trough drains through a pipe into a glass held by a figure on a trolley; a hook holds
// her until the glass is heavy enough to lower her hand, then she rolls down the sloping channel.
//
// Model (research/round2/scripts/c_kaffa.py): side profile is a wedge of uniform width, water quasi-static
// in the rotated wedge, pour over the lip as a sharp weir, rigid rotation about the axle with inelastic stops.
import { cos, sin } from './detmath.ts';
import { DT, type SimEvent } from './events.ts';
import { G, RHO, orificeFlow } from './hydraulics.ts';

export interface KaffaParams {
  /** tank: plan area (m2), starting depth (m), drop from tank floor to the drip orifice (m), orifice diameter (m) */
  tankArea: number; tankDepth: number; deadHead: number; drip: number;
  /** axle position from the rear wall (m) */
  pivot: number;
  /** counterweight on the servant's arm (kg); 0 = no servant in this level */
  counter: number;
  /** how many glasses are wanted: after each but the last, the glass is taken and the servant pushed back */
  guests?: number;
}
/** The vessel (all reconstructed; the text gives the charge, not the vessel's measures). */
export const KAFFA = {
  L: 0.12, H: 0.06, w: 0.10, // wedge: rear wall at x=0, floor rising to the lip at (L, H)
  mass: 0.25, // copper vessel with its tail (kg)
  comX: 0.022182, comY: 0.005, // centre of mass in the vessel frame (m): the tail hangs below the axle so the empty vessel falls back; set so a 30 mm axle tips at 300 mL
  pivotY: 0.01,
  thMax: 0.81, // forward stop (rad)
  inertia: 0.25 * 0.04 * 0.04,
  cw: 0.62, // weir coefficient
};
/** Trough, pipe and servant (reconstructed). */
export const SERVANT = {
  troughArea: 0.012, // m2
  pipe: 0.008, pipeDrop: 0.10, pipeCd: 0.6,
  glassMass: 0.08, glassCap: 330e-6,
  armGlass: 0.06, armCounter: 0.03, // lever arms from the elbow (m)
  slope: 0.0523, rolling: 0.02, // sin of the channel's slope; rolling resistance
  catchR: 0.03, // the glass leaves the pipe's stream after this travel (m)
  travel: 0.22, // she stops against the door frame (m)
  tTake: 25, // a guest takes the glass, drinks and pushes her back (s)
};
const CAP = 0.5 * KAFFA.L * KAFFA.H * KAFFA.w;

/** water in the tilted wedge: fills o with [level, centroid x, centroid y, spill level], pivot frame */
const tri = new Float64Array(6);
/** the water's outline after waterInWedge (pivot frame, x y pairs), for drawing */
export const clip = new Float64Array(16);
export let clipN = 0;
const wat = new Float64Array(4);
function areaBelow(c: number, out: Float64Array | null): number {
  let n = 0;
  for (let i = 0; i < 3; i++) {
    const ax = tri[2 * i], ay = tri[2 * i + 1], j = (i + 1) % 3, bx = tri[2 * j], by = tri[2 * j + 1];
    const ina = ay <= c, inb = by <= c;
    if (ina) { clip[2 * n] = ax; clip[2 * n + 1] = ay; n++; }
    if (ina !== inb) { const t = (c - ay) / (by - ay); clip[2 * n] = ax + t * (bx - ax); clip[2 * n + 1] = c; n++; }
  }
  if (out) clipN = n;
  if (n < 3) { if (out) { out[1] = 0; out[2] = 0; } return 0; }
  let a2 = 0, sx = 0, sy = 0;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, x = clip[2 * i], y = clip[2 * i + 1], x1 = clip[2 * j], y1 = clip[2 * j + 1];
    const cr = x * y1 - x1 * y;
    a2 += cr; sx += (x + x1) * cr; sy += (y + y1) * cr;
  }
  if (a2 < 0) { a2 = -a2; sx = -sx; sy = -sy; }
  if (a2 < 1e-15) { if (out) { out[1] = 0; out[2] = 0; } return 0; }
  if (out) { out[1] = sx / (3 * a2); out[2] = sy / (3 * a2); }
  return 0.5 * a2;
}
export function waterInWedge(V: number, th: number, pivot: number, o: Float64Array): void {
  const c = cos(th), s = sin(th);
  const px = [0, KAFFA.L, 0], py = [0, KAFFA.H, KAFFA.H];
  let lo = 1e9, hi = -1e9;
  for (let i = 0; i < 3; i++) {
    const x = px[i] - pivot, y = py[i] - KAFFA.pivotY;
    tri[2 * i] = x * c + y * s; tri[2 * i + 1] = -x * s + y * c;
    if (tri[2 * i + 1] < lo) lo = tri[2 * i + 1];
    if (tri[2 * i + 1] > hi) hi = tri[2 * i + 1];
  }
  const target = V / KAFFA.w;
  for (let k = 0; k < 44; k++) { const mid = 0.5 * (lo + hi); if (areaBelow(mid, null) < target) lo = mid; else hi = mid; }
  o[0] = 0.5 * (lo + hi);
  areaBelow(o[0], o);
  o[3] = tri[3] < tri[5] ? tri[3] : tri[5]; // lower of lip and rear top
}
/** charge at which the resting vessel tips (closed form at th = 0); Infinity if it never does */
export function tipVolume(pivot: number): number {
  // torque/g = m (xb - xp) + rho V (L y/(3H) - xp), y = H sqrt(V/CAP): solve by bisection on V
  const f = (V: number): number => KAFFA.mass * (KAFFA.comX - pivot) + RHO * V * ((KAFFA.L / 3) * Math.sqrt(V / CAP) - pivot);
  if (f(CAP) <= 0) return Infinity;
  let lo = 0, hi = CAP;
  for (let k = 0; k < 60; k++) { const mid = 0.5 * (lo + hi); if (f(mid) > 0) hi = mid; else lo = mid; }
  return hi;
}

export const KaffaPhase = { Fill: 0, Pour: 1, Return: 2 } as const;

export class KaffaSim {
  readonly p: KaffaParams;
  /** [0 tank depth, 1 V bucket, 2 theta, 3 omega, 4 phase, 5 V trough, 6 V glass, 7 servant x, 8 servant v, 9 released, 10 spilled, 11 delivered, 12 overflowing] */
  readonly s = new Float64Array(13);
  readonly events: SimEvent[] = [];
  steps = 0;
  /** flows this step, for drawing and sound (m3/s) */
  qDrip = 0; qPour = 0; qPipe = 0;
  private vTip: number;
  private away = 0;
  /** glasses carried out so far */
  served = 0;
  constructor(p: KaffaParams) {
    this.p = p;
    this.s[0] = p.tankDepth;
    this.vTip = tipVolume(p.pivot);
  }
  get t(): number { return this.steps * DT; }
  get tipAt(): number { return this.vTip; }
  private emit(kind: string, value?: number): void { this.events.push({ t: this.t, kind, value }); }

  /** seconds until the next sudden event, for slowing the clock down beforehand */
  timeToNext(): number {
    const s = this.s;
    if (s[4] !== KaffaPhase.Fill || s[5] > 1e-7 || (s[9] === 1 && s[7] < SERVANT.travel)) return 0;
    const q = s[0] > 0 ? orificeFlow(s[0] + this.p.deadHead, this.p.drip) : 0;
    if (q <= 0) return 1e9;
    const left = (this.vTip < CAP ? this.vTip : CAP) - s[1];
    return left > 0 ? left / q : 0;
  }

  step(): void {
    const s = this.s, p = this.p;
    // tank -> drip
    let qin = 0;
    if (s[0] > 0) {
      qin = orificeFlow(s[0] + p.deadHead, p.drip);
      if (qin * DT > s[0] * p.tankArea) qin = (s[0] * p.tankArea) / DT;
      s[0] -= (qin * DT) / p.tankArea;
      if (s[0] < 1e-9) { s[0] = 0; this.emit('tankEmpty'); }
    }
    this.qDrip = qin;
    let poured = 0;
    if (s[4] === KaffaPhase.Fill && s[2] === 0 && s[1] + qin * DT < this.vTip) {
      // resting on its stop: closed form, nothing moves
      s[1] += qin * DT;
      if (s[1] > CAP) { // brims over the lip without tipping
        poured = s[1] - CAP; s[1] = CAP;
        if (s[12] === 0) { s[12] = 1; this.emit('overflow'); }
      }
    } else {
      const N = 4, h = DT / N;
      for (let k = 0; k < N; k++) {
        waterInWedge(s[1], s[2], p.pivot, wat);
        const c = cos(s[2]), sn = sin(s[2]);
        const bx = (KAFFA.comX - p.pivot) * c + (KAFFA.comY - KAFFA.pivotY) * sn;
        const tau = G * (KAFFA.mass * bx + RHO * s[1] * wat[1]);
        const I = KAFFA.inertia + RHO * s[1] * (wat[1] * wat[1] + wat[2] * wat[2]);
        s[3] += (tau / I) * h; s[2] += s[3] * h;
        if (s[2] <= 0) {
          s[2] = 0; if (s[3] < 0) s[3] = 0;
          if (s[4] === KaffaPhase.Return) { s[4] = KaffaPhase.Fill; this.emit('back', s[1] * 1e6); }
        }
        if (s[2] >= KAFFA.thMax) { s[2] = KAFFA.thMax; if (s[3] > 0) s[3] = 0; }
        if (s[4] === KaffaPhase.Fill && s[2] > 1e-3) { s[4] = KaffaPhase.Pour; this.emit('tip', s[1] * 1e6); }
        const hw = wat[0] - wat[3];
        let q = hw > 0 ? (2 / 3) * KAFFA.cw * KAFFA.w * Math.sqrt(2 * G) * hw * Math.sqrt(hw) : 0;
        if (q * h > s[1]) q = s[1] / h;
        s[1] += (qin - q) * h; poured += q * h;
        if (s[1] < 0) s[1] = 0;
        if (s[4] === KaffaPhase.Pour && tau < 0 && s[3] < 0) { s[4] = KaffaPhase.Return; this.emit('empty', s[1] * 1e6); }
      }
    }
    this.qPour = poured / DT;
    // trough -> pipe
    s[5] += poured;
    let qp = 0;
    if (s[5] > 0) {
      qp = orificeFlow(s[5] / SERVANT.troughArea + SERVANT.pipeDrop, SERVANT.pipe, SERVANT.pipeCd);
      if (qp * DT > s[5]) qp = s[5] / DT;
      s[5] -= qp * DT;
    }
    this.qPipe = qp;
    s[11] += qp * DT;
    if (p.counter > 0) {
      // glass, hook and trolley
      if (s[7] < SERVANT.catchR) {
        s[6] += qp * DT;
        if (s[6] > SERVANT.glassCap) { s[10] += s[6] - SERVANT.glassCap; s[6] = SERVANT.glassCap; }
      } else s[10] += qp * DT;
      if (s[9] === 0 && (SERVANT.glassMass + RHO * s[6]) * SERVANT.armGlass > p.counter * SERVANT.armCounter) {
        s[9] = 1; this.emit('release', s[6] * 1e6);
      }
      if (s[9] === 1 && s[7] < SERVANT.travel) {
        s[8] += G * (SERVANT.slope - SERVANT.rolling) * DT;
        s[7] += s[8] * DT;
        if (s[7] >= SERVANT.travel) { s[7] = SERVANT.travel; s[8] = 0; this.away = 0; this.served++; this.emit('out', s[6] * 1e6); }
      }
      // a guest takes the glass, drinks, sets it back empty and pushes the servant in behind her doors
      if (s[9] === 1 && s[7] >= SERVANT.travel && this.served < (p.guests ?? 1)) {
        this.away += DT;
        if (this.away >= SERVANT.tTake) { s[6] = 0; s[7] = 0; s[8] = 0; s[9] = 0; this.emit('return'); }
      }
    }
    this.steps++;
  }
}
