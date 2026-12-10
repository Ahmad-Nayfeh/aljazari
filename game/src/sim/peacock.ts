// Machine 6: the peacock basin for washing the hands (Category III, device 9).
// The peacock holds two tanks: the raised tail above, the body below, with a valve between them worked by a ring.
// A siphon runs from the floor of the body up the neck, over a bend in the head, and down the beak.
// Pull the ring: the upper water drops into the body, the level passes the bend, the siphon primes, and the body
// empties through the beak into the basin. The waste water runs down into the hollow pedestal, where two floats at
// different heights push rods up the hollow columns: the first brings out a slave with the soap-powder, the second
// a slave with the towel.
//
// Lumped model:
//   valve      q = cd av sqrt(2 g hu)
//   bend       before priming the water only trickles over the bend, q = cdS as sqrt(2 g (h - hb));
//              the falling leg runs full, and the siphon primes, once the water stands half a bore above the bend
//   siphon     q = cdS as sqrt(2 g (h + drop)), until the level reaches the inlet and air breaks it
//   basin      drains to the pedestal through a hole, q = cd ad sqrt(2 g depth)
import { DT, type SimEvent } from './events.ts';
import { G, circleArea } from './hydraulics.ts';

export const PEACOCK = {
  hb: 0.16, // the bend above the floor of the body (m) - reconstructed
  inlet: 0.005, // the siphon's mouth above the floor (m)
  drop: 0.05, // the beak's tip below the floor of the body (m)
  valve: 0.01, // the hole between the tanks: it admits the tip of the little finger (text)
  cd: 0.6, cdS: 0.55,
  basin: 0.05, // the waste water gathers in the dished middle of the basin (m2)
  drain: 0.025, // hole from the basin into the pedestal (m)
  travel: 2.5, // a slave takes this long to come out once its float lifts (s)
};
/** the vessel: areas (m2) and starting depths (m) */
export interface Vessel { AL: number; h0: number; AU: number; hu0: number; Ap: number }
export const WORKSHOP: Vessel = { AL: 0.01, h0: 0.13, AU: 0.03, hu0: 0.04, Ap: 0.01 };
export const FEAST: Vessel = { AL: 0.014, h0: 0.12, AU: 0.034, hu0: 0.05, Ap: 0.014 };

export interface PeacockParams {
  vessel: Vessel;
  /** bore of the siphon in the neck (m) */
  bore: number;
  /** heights of the two floats above the pedestal's floor (m); 0 = not fitted */
  float1: number; float2: number;
}

export class PeacockSim {
  readonly p: PeacockParams;
  /** [0 upper depth, 1 body level, 2 primed, 3 basin volume, 4 pedestal volume, 5 poured from the beak, 6 time the pouring began (-1),
   *   7 time it ended (-1), 8 soap slave out (0..1), 9 towel slave out (0..1), 10 time soap float lifted (-1), 11 time towel float lifted (-1), 12 weeping, 13 stuck] */
  readonly s = new Float64Array(14);
  readonly events: SimEvent[] = [];
  steps = 0;
  /** flow from the beak now (m3/s) */
  q = 0;
  private weepAt = 0;
  private aS: number; private aV: number; private aD: number;
  constructor(p: PeacockParams) {
    this.p = p;
    this.aS = circleArea(p.bore); this.aV = circleArea(PEACOCK.valve); this.aD = circleArea(PEACOCK.drain);
    const s = this.s;
    s[0] = p.vessel.hu0; s[1] = p.vessel.h0; s[6] = -1; s[7] = -1; s[10] = -1; s[11] = -1;
  }
  get t(): number { return this.steps * DT; }
  /** depth of waste water in the pedestal (m) */
  get pedestal(): number { return this.s[4] / this.p.vessel.Ap; }
  private emit(kind: string, value?: number): void { this.events.push({ t: this.t, kind, value }); }
  timeToNext(): number {
    const s = this.s;
    if (s[13] === 1) return 1e9;
    if (s[2] === 1 && this.q > 0) {
      // the next thing is a float lifting, or the end of the pouring
      const left = ((s[1] - PEACOCK.inlet) * this.p.vessel.AL) / this.q;
      return left < 8 ? left : 8;
    }
    // the tail is still filling the body: the bend is the next thing
    if (s[12] === 0 && s[0] > 0 && s[1] < PEACOCK.hb) {
      const qv = PEACOCK.cd * this.aV * Math.sqrt(2 * G * s[0]);
      const left = ((PEACOCK.hb - s[1]) * this.p.vessel.AL) / qv;
      return left < 8 ? left : 8;
    }
    // some seconds after the pouring has ended the basin has drained: nothing more will happen
    if (s[7] >= 0 && this.t > s[7] + 4) return 6;
    // a peacock that has wept for some seconds will not prime: nothing sudden is coming
    if (s[12] === 1 && s[7] < 0 && this.t > this.weepAt + 4) return 6;
    return 0;
  }

  step(): void {
    const s = this.s, v = this.p.vessel;
    // valve: upper tank into the body
    if (s[0] > 0) {
      let dv = PEACOCK.cd * this.aV * Math.sqrt(2 * G * s[0]) * DT;
      if (dv > s[0] * v.AU) dv = s[0] * v.AU;
      s[0] -= dv / v.AU; s[1] += dv / v.AL;
      if (s[0] < 1e-7) { s[1] += (s[0] * v.AU) / v.AL; s[0] = 0; }
    }
    // the neck
    let q = 0;
    if (s[2] === 1) {
      q = PEACOCK.cdS * this.aS * Math.sqrt(2 * G * (s[1] + PEACOCK.drop));
      if (s[1] <= PEACOCK.inlet) { q = 0; s[2] = 0; s[7] = this.t; this.emit('end', s[7] - s[6]); }
    } else if (s[7] < 0 && s[1] > PEACOCK.hb) {
      q = PEACOCK.cdS * this.aS * Math.sqrt(2 * G * (s[1] - PEACOCK.hb));
      if (s[12] === 0) { s[12] = 1; this.weepAt = this.t; this.emit('weep'); }
      if (s[1] - PEACOCK.hb >= this.p.bore / 2) { s[2] = 1; s[6] = this.t; this.emit('pour'); }
    }
    let dq = q * DT;
    const avail = (s[1] - (s[2] === 1 ? PEACOCK.inlet : PEACOCK.hb)) * v.AL;
    if (dq > avail) dq = avail > 0 ? avail : 0;
    s[1] -= dq / v.AL; s[5] += dq; s[3] += dq;
    this.q = dq / DT;
    // the upper tank is empty and the siphon never primed: the peacock only wept, and the body stays full to the bend
    if (s[13] === 0 && s[2] === 0 && s[7] < 0 && s[0] === 0 && this.q < 2e-7 && this.t > 1) { s[13] = 1; this.emit('stuck', s[5]); }
    // basin into pedestal
    if (s[3] > 0) {
      let dd = PEACOCK.cd * this.aD * Math.sqrt(2 * G * (s[3] / PEACOCK.basin)) * DT;
      if (dd > s[3]) dd = s[3];
      s[3] -= dd; s[4] += dd;
    }
    // floats and slaves
    const hp = s[4] / v.Ap;
    for (let i = 0; i < 2; i++) {
      const f = i === 0 ? this.p.float1 : this.p.float2;
      if (f > 0 && s[10 + i] < 0 && hp >= f) { s[10 + i] = this.t; this.emit(i === 0 ? 'soap' : 'towel', s[6] >= 0 ? this.t - s[6] : -1); }
      if (s[10 + i] >= 0 && s[8 + i] < 1) { s[8 + i] += DT / PEACOCK.travel; if (s[8 + i] > 1) s[8 + i] = 1; }
    }
    this.steps++;
  }
}
