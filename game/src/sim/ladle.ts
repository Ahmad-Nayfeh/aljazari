// Machine 11: the ladle machines (Category V, devices 1 and 2).
// An animal walks round a vertical axle. Its wheel turns a toothed wheel on a horizontal axle that carries a quarter-wheel:
// a wheel with teeth on a quarter of its rim only. For a quarter of each turn those teeth walk through the rungs of a lantern
// wheel on a lower axle and turn it; a long wooden ladle fixed to that axle rises out of the pool, and when it is a little
// above the horizontal its water runs down its hollow stem into an irrigation channel. Then the teeth leave the rungs and the
// ladle falls back into the pool. With two to four ladles, their quarter-wheels a quarter-turn apart, one rises as another
// falls and the animal's load is the same all the way round.
//
// Model:
//   gearing   the rungs and the teeth have one spacing (PITCH). A quarter-wheel of n teeth is a wheel of 4n; a lantern wheel
//             of N rungs turns 360 n / N degrees for each quarter-turn above it
//   ladle     a mass (scoop + water) at the end of an arm R; raising it takes the torque (ms + mw) g R cos(angle)
//   pouring   above the horizontal the water runs down the stem: q = CD a sqrt(2 g R sin(angle))
//   animal    walks at WALK on a circle of the lever's length; the pull asked of it is the torque passed back through the two
//             pairs of wheels, divided by the lever and by the efficiency ETA. Asked for more than it has, it stops.
//   falling   free, about its axle: angle'' = -(g / R) cos(angle), until it is back in the pool, where it fills in FILL seconds
import { DT, type SimEvent } from './events.ts';
import { PI, cos, sin } from './detmath.ts';
import { G } from './hydraulics.ts';

export const LADLE = {
  PITCH: 0.18, // spacing of rungs and teeth: "about one small span" (m)
  R: 1.6, // axle to scoop (m)
  cap: 0.0122, // the ladle holds "about 30 Baghdadi ratls" (m3)
  ms: 4, // weight of scoop and stem, taken at the scoop (kg)
  stem: 0.006, // section of the stem's channel (m2)
  CD: 0.6,
  WALK: 0.9, // the animal's pace (m/s)
  ETA: 0.8, // wooden teeth on wooden rungs, twice
  FILL: 1, // seconds for the scoop to fill
  MAXUP: 40, // degrees above the horizontal at which the ladle strikes the wheel above it
  NX: 24, // teeth of the wheel on the horizontal axle
};
export interface LadleParams {
  /** teeth on the quarter-wheel, rungs on the lantern wheel */
  teeth: number; rungs: number;
  /** teeth of the animal's wheel; length of its lever (m) */
  nw: number; lever: number;
  /** number of ladles (1-4) and the angle between one quarter-wheel and the next (degrees) */
  ladles: number; spacing: number;
  /** how far below the horizontal the ladle lies in the pool (degrees); the animal's steady pull (N) */
  rest: number; pull: number;
  runFor: number;
}
const RAD = PI / 180;

export class LadleSim {
  readonly p: LadleParams;
  /** per ladle i (0..3): [0+i angle (rad, 0 = horizontal, up positive), 4+i angular speed while free, 8+i water in the scoop (m3),
   *  12+i engaged (1/0), 16+i time at rest in the pool (s)]; then [20 angle of the horizontal axle (rad), 21 delivered (m3),
   *  22 pull asked now (N), 23 greatest pull asked (N), 24 stopped (1), 25 why (0 time, 1 the animal cannot, 2 a ladle struck the wheel),
   *  26 lifts begun, 27 water lifted out of the pool (m3), 28 water fallen back (m3), 29 angle of the animal's axle (rad),
   *  30 hardest landing (rad/s), 31 delivered at the end of the last whole turn (m3), 32 whole turns made] */
  readonly s = new Float64Array(33);
  readonly events: SimEvent[] = [];
  steps = 0;
  /** degrees the lantern wheel turns for one pass of the quarter-wheel */
  readonly sweep: number;
  private ratio: number; private wn: number;
  constructor(p: LadleParams) {
    this.p = p;
    this.sweep = (360 * p.teeth) / p.rungs;
    this.ratio = (4 * p.teeth) / p.rungs; // lantern-wheel speed over axle speed while the teeth are in
    this.wn = ((LADLE.WALK / p.lever) * p.nw) / LADLE.NX;
    for (let i = 0; i < p.ladles; i++) { this.s[i] = -p.rest * RAD; this.s[8 + i] = LADLE.cap; this.s[16 + i] = 9; }
  }
  get t(): number { return this.steps * DT; }
  private emit(kind: string, value?: number): void { this.events.push({ t: this.t, kind, value }); }
  /** seconds for one turn of the horizontal axle */
  get turn(): number { return (2 * PI) / this.wn; }
  /** the pull one full ladle asks when it is level (N) */
  get needs(): number { return ((LADLE.ms + LADLE.cap * 1000) * G * LADLE.R * this.ratio * (this.p.nw / LADLE.NX)) / (this.p.lever * LADLE.ETA); }
  /** litres a minute, over the whole turns made */
  get rate(): number { return this.s[32] > 0 ? (this.s[31] * 1000 * 60) / (this.s[32] * this.turn) : 0; }
  timeToNext(): number { return this.s[24] === 1 ? 1e9 : this.p.runFor - this.t; }
  step(): void {
    const s = this.s, p = this.p;
    if (s[24] === 1) { this.steps++; return; }
    const rest = -p.rest * RAD, quarter = PI / 2, two = 2 * PI;
    const a0 = s[20], a1 = a0 + this.wn * DT;
    let torque = 0;
    for (let i = 0; i < p.ladles; i++) {
      // where this ladle's quarter-wheel is in its turn: its teeth are in for the first quarter
      let ph = a1 - i * p.spacing * RAD;
      ph = ph - two * Math.floor(ph / two);
      const inNow = ph < quarter;
      if (inNow && s[12 + i] === 0) { s[12 + i] = 1; s[26] += 1; s[27] += s[8 + i]; this.emit('lift', i); }
      if (!inNow && s[12 + i] === 1) { s[12 + i] = 0; s[4 + i] = 0; this.emit('drop', i); }
      if (s[12 + i] === 1) {
        s[i] = rest + ph * this.ratio;
        torque += (LADLE.ms + s[8 + i] * 1000) * G * LADLE.R * cos(s[i]);
        if (s[i] > LADLE.MAXUP * RAD) { s[24] = 1; s[25] = 2; this.emit('strike', i); }
      } else if (s[i] > rest) {
        s[4 + i] -= (G / LADLE.R) * cos(s[i]) * DT;
        s[i] += s[4 + i] * DT;
        if (s[i] <= rest) {
          if (-s[4 + i] > s[30]) s[30] = -s[4 + i];
          s[i] = rest; s[4 + i] = 0; s[16 + i] = 0; s[28] += s[8 + i]; this.emit('splash', i);
        }
      } else {
        s[16 + i] += DT;
        if (s[8 + i] < LADLE.cap) { s[8 + i] += (LADLE.cap / LADLE.FILL) * DT; if (s[8 + i] > LADLE.cap) s[8 + i] = LADLE.cap; }
      }
      // above the horizontal the water runs down the stem into the channel
      if (s[i] > 0 && s[8 + i] > 0) {
        let dq = LADLE.CD * LADLE.stem * Math.sqrt(2 * G * LADLE.R * sin(s[i])) * DT;
        if (dq > s[8 + i]) dq = s[8 + i];
        s[8 + i] -= dq; s[21] += dq;
      }
    }
    s[22] = (torque * this.ratio * (p.nw / LADLE.NX)) / (p.lever * LADLE.ETA);
    if (s[22] > s[23]) s[23] = s[22];
    if (s[22] > p.pull && s[24] === 0) { s[24] = 1; s[25] = 1; this.emit('stall'); }
    if (Math.floor(a1 / two) > s[32]) { s[32] += 1; s[31] = s[21]; }
    s[20] = a1; s[29] += (LADLE.WALK / p.lever) * DT;
    this.steps++;
    if (s[24] === 0 && this.t >= p.runFor) { s[24] = 1; this.emit('over'); }
  }
}
