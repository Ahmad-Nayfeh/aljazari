// Machine 4: the fountain of the two tipping buckets (Category IV, device 1).
// A supply runs into a funnel on a rocking pipe. The low end of the pipe feeds one of two compartments;
// each compartment feeds one shape of the fountain: a single upright jet, or six curved jets.
// A small onyx on the low side bleeds into a tipping bucket; when the bucket tips it empties into the compartment
// below it and its tail throws the rocking pipe over to the other side.
//
// Lumped model, one number per branch: z, the height of the standing water above the nozzles.
//   dz/dt = (inflow - cd a sqrt(2 g z)) / storage(z)
// where storage is the downpipe's bore while the water stands in the pipe (z < H) and the compartment's
// area once it stands in the compartment (z > H). Water above the compartment's rim is lost.
// A jet leaves with v^2 = eff 2 g z.
import { DT, type SimEvent } from './events.ts';
import { PI } from './detmath.ts';
import { G, circleArea, orificeFlow } from './hydraulics.ts';

export const FOUNT = {
  H: 1.3, // compartment floor above the nozzles (m) - reconstructed
  depth: 0.4, // compartment depth (m) - reconstructed
  pipe: 0.032, // bore of each downpipe (m) - reconstructed
  throat: 0.0216, // bore of the rocking pipe: sets the standing head in the funnel (m) - reconstructed
  funnel: 0.3, // funnel height: above this the supply spills (m)
  cd: 0.9, // discharge coefficient of a rounded nozzle
  eff: 0.85, // share of the head that survives as jet height (nozzle and air losses)
  sin: 0.25881904510252074, cos: 0.9659258262890683, // the six holes point 15 degrees from the vertical
  riser: 1.5, // the fountain head stands about six spans above the pool (text)
  poolR: 1.6, // radius of the pool (m) - reconstructed
  bucket: 2.0e-3, // the bucket tips at five Baghdadi ratl, about two litres (text)
  tDump: 2.5, // the bucket empties in this time (s)
  tKick: 0.4, // after the tip begins, its tail throws the pipe over (s)
  tBack: 4.0, // and it has fallen back by this time (s)
};

export interface FountainParams {
  /** supply (m3/s) */
  supply: number;
  /** nozzle of the single jet (m) */
  nozzle: number;
  /** each of the six holes (m) */
  holes: number;
  /** area of each compartment (m2) */
  tank: number;
  /** onyx that bleeds into the buckets (m) */
  bleed: number;
  /** only this side ever runs (levels about one shape): 0 = both, 1 = single jet, -1 = six jets */
  only?: number;
  /** the first bucket starts this full (0..1): for levels about the changeover, when the hour is nearly up */
  bucketStart?: number;
}

/** steady standing head for a flow q through nozzle area a (m) */
export function steadyHead(q: number, a: number): number {
  const v = q / (FOUNT.cd * a);
  return (v * v) / (2 * G);
}
/** where a jet from one of the six holes lands, measured from the fountain's axis, for standing head z (m) */
export function landing(z: number): number {
  if (z <= 0) return 0;
  const v = Math.sqrt(FOUNT.eff * 2 * G * z), vx = v * FOUNT.sin, vy = v * FOUNT.cos;
  return (vx * (vy + Math.sqrt(vy * vy + 2 * G * FOUNT.riser))) / G;
}

export class FountainSim {
  readonly p: FountainParams;
  /** [0 z single, 1 z six, 2 side (+1 single, -1 six), 3 bucket single, 4 bucket six, 5 tip clock single (-1 idle), 6 tip clock six,
   *   7 wasted, 8 time of the last switch (-1 none), 9 old side still running (1/0), 10 switches, 11 water thrown outside the pool] */
  readonly s = new Float64Array(12);
  readonly events: SimEvent[] = [];
  steps = 0;
  /** flows this step (m3/s) for drawing and sound: out of each branch */
  q1 = 0; q6 = 0;
  readonly hFunnel: number;
  readonly qBleed: number;
  private a1: number; private a6: number; private aPipe: number;
  private spilling = false; private started = false; private outside = false;
  constructor(p: FountainParams) {
    this.p = p;
    this.a1 = circleArea(p.nozzle);
    this.a6 = 6 * circleArea(p.holes);
    this.aPipe = (PI * FOUNT.pipe * FOUNT.pipe) / 4;
    // the rocking pipe's bore holds the supply back: a standing head in the funnel, which also drives the bleed
    const v = p.supply / (0.6 * circleArea(FOUNT.throat));
    const h = (v * v) / (2 * G);
    this.hFunnel = h > FOUNT.funnel ? FOUNT.funnel : h;
    this.qBleed = orificeFlow(this.hFunnel, p.bleed);
    this.s[2] = p.only === -1 ? -1 : 1;
    this.s[5] = -1; this.s[6] = -1; this.s[8] = -1;
    this.s[3] = (p.bucketStart ?? 0) * FOUNT.bucket;
  }
  get t(): number { return this.steps * DT; }
  get side(): number { return this.s[2]; }
  /** height the single jet rises above its nozzle (m) */
  get rise(): number { return FOUNT.eff * this.s[0]; }
  /** where the six jets land (m from the axis) */
  get reach(): number { return landing(this.s[1]); }
  private emit(kind: string, value?: number): void { this.events.push({ t: this.t, kind, value }); }

  /** seconds until the next sudden event (0 while the water is still finding its level) */
  timeToNext(): number {
    const s = this.s;
    if (s[5] >= 0 || s[6] >= 0 || s[9] === 1) return 0;
    const z = s[2] === 1 ? s[0] : s[1];
    // the pipe filling and the jet growing are worth seeing; the slow creep to the final level is not
    if (!this.settled()) {
      const out = FOUNT.cd * (s[2] === 1 ? this.a1 : this.a6) * Math.sqrt(2 * G * (z > 0 ? z : 0));
      return this.p.supply - out > 0.15 * this.p.supply ? 0 : 20;
    }
    if (this.p.only || this.qBleed <= 0) return 1e9;
    return (FOUNT.bucket - (s[2] === 1 ? s[3] : s[4])) / this.qBleed;
  }
  /** has the running branch come to rest at its level? */
  settled(): boolean {
    const i = this.s[2] === 1 ? 0 : 1, z = this.s[i];
    const out = FOUNT.cd * (i === 0 ? this.a1 : this.a6) * Math.sqrt(2 * G * (z > 0 ? z : 0));
    const net = this.p.supply - this.qBleed - out;
    const tol = 0.01 * this.p.supply;
    return (net < tol && net > -tol) || (z >= FOUNT.H + FOUNT.depth && net > 0);
  }

  step(): void {
    const s = this.s, p = this.p;
    const both = !p.only;
    const main = p.supply - (both ? this.qBleed : 0);
    let waste = 0;
    for (let i = 0; i < 2; i++) {
      const sd = i === 0 ? 1 : -1;
      let qin = s[2] === sd ? main : 0;
      // the bucket on this side, while it empties, pours into this compartment
      const clock = s[5 + i];
      if (clock >= 0 && clock < FOUNT.tDump) qin += FOUNT.bucket / FOUNT.tDump;
      const z = s[i];
      const out = z > 0 ? FOUNT.cd * (i === 0 ? this.a1 : this.a6) * Math.sqrt(2 * G * z) : 0;
      let dv = (qin - out) * DT;
      if (i === 0) this.q1 = out; else this.q6 = out;
      let zn = z;
      // fill or drain through the two storages in turn
      if (dv > 0) {
        if (zn < FOUNT.H) { const room = (FOUNT.H - zn) * this.aPipe; if (dv <= room) { zn += dv / this.aPipe; dv = 0; } else { zn = FOUNT.H; dv -= room; } }
        if (dv > 0) zn += dv / p.tank;
        if (zn > FOUNT.H + FOUNT.depth) { waste += (zn - FOUNT.H - FOUNT.depth) * p.tank; zn = FOUNT.H + FOUNT.depth; }
      } else if (dv < 0) {
        let take = -dv;
        if (zn > FOUNT.H) { const have = (zn - FOUNT.H) * p.tank; if (take <= have) { zn -= take / p.tank; take = 0; } else { zn = FOUNT.H; take -= have; } }
        if (take > 0) { zn -= take / this.aPipe; if (zn < 0) zn = 0; }
      }
      s[i] = zn;
    }
    if (waste > 0) { s[7] += waste; if (!this.spilling) { this.spilling = true; this.emit('overflow'); } }
    if (!this.started && (s[0] > 0.3 || s[1] > 0.3)) { this.started = true; this.emit('jet', s[2]); }
    // six jets that land outside the pool
    if (this.q6 > 0 && landing(s[1]) > FOUNT.poolR) { s[11] += this.q6 * DT; if (!this.outside) { this.outside = true; this.emit('outside', landing(s[1])); } }
    // the old shape dies away after a switch
    if (s[9] === 1) { const old = s[2] === 1 ? 1 : 0; if (s[old] <= 0.02) { s[9] = 0; this.emit('died', this.t - s[8]); } }
    if (both) {
      const i = s[2] === 1 ? 0 : 1;
      if (s[5 + i] < 0) {
        s[3 + i] += this.qBleed * DT;
        if (s[3 + i] >= FOUNT.bucket) { s[5 + i] = 0; this.emit('measure', s[2] === 1 ? this.rise : this.reach); this.emit('tip', s[2]); }
      }
      for (let k = 0; k < 2; k++) {
        if (s[5 + k] < 0) continue;
        const before = s[5 + k];
        s[5 + k] += DT;
        if (before < FOUNT.tKick && s[5 + k] >= FOUNT.tKick) { s[2] = k === 0 ? -1 : 1; s[8] = this.t; s[9] = 1; s[10] += 1; this.emit('switch', s[2]); }
        if (s[5 + k] >= FOUNT.tBack) { s[5 + k] = -1; s[3 + k] = 0; }
      }
    }
    this.steps++;
  }
}
