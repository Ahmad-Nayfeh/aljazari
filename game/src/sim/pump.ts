// Machine 5: the pump (Category V, device 5).
// A paddle wheel in a stream turns a gear; the gear turns a toothed disc; a dowel on the disc runs in the slot of a
// lever pivoted below it (the slot-rod), so the lever swings once for each turn of the disc. Two opposed cylinders are
// linked to the lever: while one piston pushes water up the riser, the other draws water in through its suction pipe.
// Each cylinder has two flap valves (raddada): one on the suction pipe, one on the delivery pipe.
//
// Lumped model:
//   piston position   x = a r sin(phi) / (L + r cos(phi))      (the rod's staple is a above the pivot, the disc L above it)
//   suction           water enters at min(piston demand, cd As sqrt(2 g (Hatm - hs))): above that the cylinder is not filled
//   delivery          nothing leaves until the piston has closed any empty space; then it carries the riser's column
//   wheel             thrust = K (v - u) |v - u| on the paddles, u their speed; torque through the gear to the disc
import { DT, type SimEvent } from './events.ts';
import { cos, PI, sin } from './detmath.ts';
import { G, RHO, circleArea } from './hydraulics.ts';

export const PUMP = {
  bore: 0.25, // cylinder bore: about one span (text)
  L: 0.6, // disc centre above the lever's pivot (m) - reconstructed
  a: 0.3, // staples of the piston rods above the pivot (m) - reconstructed
  xMax: 0.055, // the piston may travel this far each way before it strikes the cylinder's end (m) - reconstructed
  clear: 0.004, // dead space left at the end of the stroke (m)
  riser: 0.05, // bore of the riser (m) - reconstructed
  suction: 0.07, // bore of each suction pipe (m) - reconstructed
  cdS: 0.6, // discharge coefficient of the suction pipe and its flap
  Hatm: 10.1, // head of the atmosphere less the vapour pressure of water (m)
  wheelR: 1.0, // paddle wheel radius (m) - reconstructed
  K: 180, // paddle thrust coefficient: 1/2 rho Cd A with Cd 1.2, A 0.3 m2 (N s2/m2)
  eff: 0.8, // share of the wheel's torque that reaches the disc (gear and bearings)
  inertia: 400, // wheel, gears and disc, referred to the wheel's axle (kg m2)
  friction: 12, // packing and pivots, as a torque at the disc (N m)
  slip: 0.05, // share of each stroke lost past the hemp packing and the flaps
};

export interface PumpParams {
  /** turned by hand at this speed (rad/s at the disc); 0 = driven by the wheel */
  hand: number;
  /** stream speed at the paddles (m/s) */
  stream: number;
  /** teeth of the disc divided by teeth of the wheel's gear: wheel turns for one turn of the disc */
  gear: number;
  /** dowel's distance from the disc's centre (m) */
  crank: number;
  /** height of the delivery above the pump (m) */
  lift: number;
  /** height of the cylinders above the water (m) */
  suctionH: number;
  cylinders: 1 | 2;
  /** flap on the suction pipe opens into the cylinder (+1, right) or out of it (-1, wrong) */
  sValve: 1 | -1;
  /** flap on the delivery pipe opens out of the cylinder (+1, right) or into it (-1, wrong) */
  dValve: 1 | -1;
  /** the measured run ends after this many seconds (the machine is then stopped) */
  runFor?: number;
}

/** piston position for disc angle phi */
export function pistonX(phi: number, crank: number): number {
  return (PUMP.a * crank * sin(phi)) / (PUMP.L + crank * cos(phi));
}
/** furthest travel each way: at cos(phi) = -r / L */
export function amplitude(crank: number): number {
  return (PUMP.a * crank) / Math.sqrt(PUMP.L * PUMP.L - crank * crank);
}

export class PumpSim {
  readonly p: PumpParams;
  /** [0 phi, 1 omega (disc), 2 delivered at the top, 3 water in cylinder A, 4 water in cylinder B, 5 stopped (0 no, 1 stalled, 2 struck, 3 locked, 4 time up),
   *   6 column in the riser (m), 7 turns, 8 pushed back into the river, 9 x, 10 swept by suction this turn, 11 drawn in this turn, 12 delivered when the turn began, 13 time the turn began] */
  readonly s = new Float64Array(14);
  readonly events: SimEvent[] = [];
  steps = 0;
  /** for drawing and sound: flow up the riser now (m3/s), and which cylinder is delivering */
  qUp = 0;
  private aP: number; private aR: number; private aS: number;
  private topped = false; private stillFor = 0;
  constructor(p: PumpParams) {
    this.p = p;
    this.aP = circleArea(PUMP.bore); this.aR = circleArea(PUMP.riser); this.aS = circleArea(PUMP.suction);
    this.s[1] = p.hand;
    // the cylinders start primed (as a pump man would leave them), at mid-stroke
    this.s[3] = this.chamber(1, 0); this.s[4] = this.chamber(-1, 0);
  }
  get t(): number { return this.steps * DT; }
  /** volume of a cylinder's chamber for piston position x; sigma = +1 for A, -1 for B */
  chamber(sigma: number, x: number): number { return this.aP * (PUMP.xMax + PUMP.clear - sigma * x); }
  /** litres per minute over the last whole turn */
  rate = 0;
  /** share of the swept volume that filled with water over the last whole turn */
  fill = 1;
  private emit(kind: string, value?: number): void { this.events.push({ t: this.t, kind, value }); }
  timeToNext(): number {
    if (this.s[5] !== 0) return 1e9;
    if (this.topped) return this.p.runFor ? this.p.runFor - this.t : 8;
    return this.p.hand <= 0 ? 4 : 0;
  }

  step(): void {
    const s = this.s, p = this.p;
    if (s[5] !== 0) { this.qUp = 0; this.steps++; return; }
    if (p.runFor && this.steps >= p.runFor * 120) { s[5] = 4; this.qUp = 0; this.emit('time'); return; }
    if (amplitude(p.crank) > PUMP.xMax && s[9] >= PUMP.xMax) { s[5] = 2; s[1] = 0; this.emit('strike'); this.steps++; return; }
    const phi0 = s[0];
    const den = PUMP.L + p.crank * cos(phi0);
    const dxdphi = (PUMP.a * p.crank * (PUMP.L * cos(phi0) + p.crank)) / (den * den);
    const x0 = s[9];
    // advance the disc
    const dphi = s[1] * DT;
    s[0] = phi0 + dphi;
    const x1 = pistonX(s[0], p.crank);
    s[9] = x1;
    const dx = x1 - x0;
    let up = 0, load = 0;
    const qMax = p.suctionH < PUMP.Hatm ? PUMP.cdS * this.aS * Math.sqrt(2 * G * (PUMP.Hatm - p.suctionH)) : 0;
    for (let k = 0; k < p.cylinders; k++) {
      const sigma = k === 0 ? 1 : -1, i = 3 + k;
      const vc = this.chamber(sigma, x1);
      const grow = -sigma * dx * this.aP; // chamber volume gained this step
      if (grow > 0) {
        // suction stroke
        s[10] += grow;
        if (p.sValve === 1) {
          const room = vc - s[i];
          let take = qMax * DT;
          if (take > room) take = room;
          if (take > 0) { s[i] += take; s[11] += take; }
          load += RHO * G * (p.suctionH < PUMP.Hatm ? p.suctionH : PUMP.Hatm) * this.aP;
        } else if (p.dValve === -1) {
          // both flaps the wrong way round: the cylinder draws from the riser instead
          const back = grow < s[6] * this.aR ? grow : s[6] * this.aR;
          s[6] -= back / this.aR; s[i] += back;
        }
      } else if (grow < 0 && s[i] > vc) {
        // delivery stroke, once the piston has closed on the water
        const out = s[i] - vc;
        if (p.dValve === 1) { s[i] = vc; up += out * (1 - PUMP.slip); if (p.sValve === 1) s[i] = vc; load += RHO * G * s[6] * this.aP; }
        else if (p.sValve === -1) { s[i] = vc; s[8] += out; } // pushed back down the suction pipe
        else { s[5] = 3; s[1] = 0; s[0] = phi0; s[9] = x0; this.emit('locked'); this.steps++; return; } // nowhere to go: water does not compress
      }
    }
    // water going up: first it fills the riser, then it runs out at the top
    this.qUp = up / DT;
    if (up > 0) {
      const room = (p.lift - s[6]) * this.aR;
      if (up <= room) s[6] += up / this.aR;
      else { s[6] = p.lift; s[2] += up - room; if (!this.topped) { this.topped = true; this.emit('top'); } }
    }
    // the wheel
    if (p.hand <= 0) {
      const u = p.gear * s[1] * PUMP.wheelR, rel = p.stream - u;
      const drive = PUMP.eff * p.gear * PUMP.K * rel * (rel < 0 ? -rel : rel) * PUMP.wheelR;
      let tau = drive - load * (dxdphi < 0 ? -dxdphi : dxdphi);
      if (s[1] > 1e-6) tau -= PUMP.friction;
      else if (tau > PUMP.friction) tau -= PUMP.friction;
      else tau = 0;
      s[1] += (tau / (PUMP.inertia * p.gear * p.gear)) * DT;
      if (s[1] < 0) s[1] = 0;
      if (s[1] < 0.02 && this.t > 2) { this.stillFor += DT; if (this.stillFor > 3) { s[5] = 1; s[1] = 0; this.emit('stall', s[6]); } } else this.stillFor = 0;
    }
    // once round
    if (s[0] >= 2 * PI) {
      s[0] -= 2 * PI; s[7] += 1;
      const dt = this.t - s[13];
      this.rate = dt > 0 ? ((s[2] - s[12]) * 60000) / dt : 0;
      this.fill = s[10] > 0 ? s[11] / s[10] : 0;
      this.emit('turn', (s[2] - s[12]) * 1000);
      if (p.sValve === -1 && p.dValve === 1 && s[7] === 2) this.emit('dry');
      if (p.sValve === -1 && p.dValve === -1 && s[7] === 2) this.emit('bubbles');
      s[10] = 0; s[11] = 0; s[12] = s[2]; s[13] = this.t;
    }
    this.steps++;
  }
}
