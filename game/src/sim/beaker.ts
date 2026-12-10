// Machine 7: the beaker water-clock (Category I, device 5). An outflow clock made to travel.
// A brass beaker empties through an onyx in a short spout under its floor into a closed basin beneath it. A float rides
// down on the water; its chain passes over a small pulley to a large pulley under the lid, whose axle carries the scribe:
// the pen goes once round a ring of 14 1/2 hours. A straight-sided vessel falls fast at first and slowly at the end, so
// al-Jazari hammered the beaker's sides until the water fell by equal steps for every hour, checked against a rule.
//
// Model:
//   outflow   q = cd a sqrt(2 g (h + spout))
//   level     dh/dt = -q / A(h),  A(h) = pi/4 d(h)^2, d(h) the curve through the three diameters (floor, middle, top)
//   pen       turns = (H - h) / (pi D), D the diameter of the large pulley
// For equal steps A(h) must grow as sqrt(h + spout): the diameter as its fourth root.
import { DT, type SimEvent } from './events.ts';
import { G, circleArea } from './hydraulics.ts';
import { PI } from './detmath.ts';

export const BEAKER = {
  cd: 0.605,
  spout: 0.033, // the onyx sits this far below the floor (m) - reconstructed
  hours: 14.5, // the ring and the rule are divided for 14 1/2 hours (text)
};
export interface BeakerParams {
  /** height of the water when full (m), and the three inside diameters (m) */
  H: number; dTop: number; dMid: number; dBot: number;
  /** bore of the onyx (m) */
  onyx: number;
  /** diameter of the large pulley (m) */
  pulley: number;
}
/** inside diameter at height h. The wall is the smooth curve through the three given diameters for which the
 *  square of the water's surface (d^4) is a parabola in h: a straight line there is exactly the equal-step shape. */
export function diameterAt(p: BeakerParams, h: number): number {
  const u = h / p.H, b = p.dBot * p.dBot, m = p.dMid * p.dMid, t = p.dTop * p.dTop;
  const q = b * b * (1 - u) * (1 - 2 * u) + m * m * 4 * u * (1 - u) + t * t * u * (2 * u - 1);
  return Math.sqrt(Math.sqrt(q > 1e-12 ? q : 1e-12));
}

export class BeakerSim {
  readonly p: BeakerParams;
  /** [0 level, 1 level at the last full hour, 2 hours struck, 3 emptied at (s, -1), 4 largest hourly fall, 5 smallest hourly fall, 6 poured out (m3)] */
  readonly s = new Float64Array(7);
  readonly events: SimEvent[] = [];
  steps = 0;
  private aO: number;
  constructor(p: BeakerParams) {
    this.p = p; this.aO = circleArea(p.onyx);
    this.s[0] = p.H; this.s[1] = p.H; this.s[3] = -1; this.s[5] = 1e9;
  }
  get t(): number { return this.steps * DT; }
  /** how far the pen has gone round the ring, in turns */
  get pen(): number { return (this.p.H - this.s[0]) / (PI * this.p.pulley); }
  private emit(kind: string, value?: number): void { this.events.push({ t: this.t, kind, value }); }
  /** seconds until the beaker is empty, as near as the present flow tells */
  timeToNext(): number {
    const s = this.s;
    if (s[3] >= 0) return 1e9;
    const d = diameterAt(this.p, s[0]);
    const q = BEAKER.cd * this.aO * Math.sqrt(2 * G * (s[0] + BEAKER.spout));
    return (s[0] * (PI / 4) * d * d) / q;
  }
  step(): void {
    const s = this.s, p = this.p;
    if (s[3] < 0) {
      const d = diameterAt(p, s[0]);
      const q = BEAKER.cd * this.aO * Math.sqrt(2 * G * (s[0] + BEAKER.spout));
      let dh = (q * DT) / ((PI / 4) * d * d);
      if (dh >= s[0]) { dh = s[0]; }
      s[6] += dh * (PI / 4) * d * d;
      s[0] -= dh;
      if (s[0] <= 1e-9) { s[0] = 0; s[3] = this.t + DT; this.emit('empty', s[3]); }
    }
    this.steps++;
    if (this.steps % 432000 === 0 && (s[3] < 0 || s[3] === this.t)) {
      const fall = s[1] - s[0];
      s[1] = s[0]; s[2] += 1;
      if (fall > s[4]) s[4] = fall;
      if (fall < s[5]) s[5] = fall;
      this.emit('hour', fall);
    }
  }
}
