// Machine 3: the Elephant Clock (al-Jazari I.4), reduced to its timekeeping loop.
//  - a perforated hemispherical bowl (tarjahar) floats in a tank inside the elephant and sinks in half an hour;
//    a string from it turns the scribe, whose pen shows the minutes;
//  - when it founders the bird sings and one ball is released from the castle;
//  - the ball lands in the serpent's mouth; the serpent, a balance on an axle, swings down and its chain
//    tilts the sunk bowl up and empties it; the ball leaves into the vase and rings the cymbal;
//  - the tail weight brings the serpent back and the bowl floats again.
// Lumped model: quasi-static floating of a spherical cap, orifice inflow with Cd(Re), and the serpent as one
// rotating body with a ball torque, a tail torque, a chain load while lifting and a small pivot friction
// (research/round2/scripts/b_tarjahar.py, research/round3/serpent.py). The diverter and the second serpent
// of the original are not modelled.
import { cos, PI } from './detmath.ts';
import { DT, type SimEvent } from './events.ts';
import { G, RHO, orificeFlow } from './hydraulics.ts';

export interface ElephantParams {
  /** hole in the bowl's onyx (m) */
  hole: number;
  /** tail weight of the serpent (kg) */
  tail: number;
  /** start with the bowl already sunk and wait for a ball dropped by hand (level 3.2) */
  serpentOnly?: boolean;
  /** with serpentOnly: how many balls are sent through, one after another (default 1) */
  balls?: number;
  /** lead ball in the Balance that sends balls right and left (kg); the text's 5 dirhams by default */
  lead?: number;
  /** slack of the centre chain (bowl to ball release) when the bowl floats empty (m) */
  chainSlack?: number;
  /** small trimming weight added to the bowl (kg) */
  trim?: number;
}
/** All reconstructed except the ball's weight and the half hour (HISTORY_NOTES.md). */
export const CLOCK = {
  R: 0.11, // bowl radius (m)
  mass: 0.46, // bowl 385 g + riding ball 90 g - counterweight 15 g (kg)
  ball: 0.09, // the text's 30 dirhams
  arm: 0.30, // axle to the serpent's mouth (m)
  tailArm: 0.15, // axle to the tail weight (m)
  rest: 0.8727, // head up, 50 deg above the horizontal (rad)
  swing: 1.9199, // 110 deg to the lower stop (rad)
  slack: 0.3491, // the chain is slack for the first 20 deg (rad)
  load: 0.143, // chain torque while tilting the sunk bowl (N m): 2.04 N on a 7 cm groove
  friction: 0.008, // pivot friction (N m)
  inertia: 0.02, // serpent about its axle (kg m2)
  ballOut: 1.8326, // the ball rolls out of the mouth at 105 deg (rad)
  tSink: 1.0, tFall: 1.2, tVase: 0.5, // sinking, the ball's fall to the mouth, and its roll to the cymbal (s)
  // the Balance (mizan): a V-shaped channel on an axle, made bistable by a lead ball in a cross tube
  leadArm: 0.04, // half-length of the cross tube (m)
  ballArm: 0.05, // where the clock ball bears on the raised arm (m)
  levelling: 0.004, // the channel's own tendency to hang level (N m)
  sinkTravel: 0.15, // from foundering to the tank floor (m)
  releasePull: 0.02, // travel of the chain needed to dip the release channel (m)
};
const capVol = (d: number): number => (PI * d * d * (3 * CLOCK.R - d)) / 3;
/** depth of a spherical cap of volume v, by Newton from a starting guess */
function capDepth(v: number, guess: number): number {
  let d = guess > 1e-4 ? guess : 1e-4;
  for (let k = 0; k < 4; k++) {
    const f = capVol(d) - v, fp = PI * d * (2 * CLOCK.R - d);
    d -= f / fp;
    if (d < 1e-6) d = 1e-6;
    if (d > CLOCK.R) d = CLOCK.R;
  }
  return d;
}
/** draft of the empty floating bowl (m) */
export function emptyDraft(mass = CLOCK.mass): number {
  let d = 0.04;
  for (let k = 0; k < 30; k++) d = capDepth(mass / RHO, d);
  return d;
}

export const ClockPhase = { Float: 0, Sinking: 1, BallFalling: 2, Serpent: 3, Stuck: 4, Waiting: 5 } as const;

export class ElephantSim {
  readonly p: ElephantParams;
  /** [0 water in bowl, 1 draft, 2 inside level, 3 phase, 4 phase clock, 5 theta, 6 omega, 7 ball in mouth, 8 bowl emptied, 9 cycles, 10 vase clock, 11 side of the working serpent (+1 right, -1 left), 12 side the Balance will send the next ball to] */
  readonly s = new Float64Array(13);
  readonly events: SimEvent[] = [];
  steps = 0;
  readonly d0: number;
  readonly mass: number;
  private slack: number;
  private lead: number;
  constructor(p: ElephantParams) {
    this.p = p;
    this.mass = CLOCK.mass + (p.trim ?? 0);
    this.slack = p.chainSlack ?? 0.12;
    this.lead = p.lead ?? 0.015;
    this.d0 = emptyDraft(this.mass);
    this.s[1] = this.d0;
    this.s[10] = -1;
    this.s[11] = 1; this.s[12] = 1;
    if (p.serpentOnly) { this.s[3] = ClockPhase.Waiting; this.s[1] = CLOCK.R; this.s[0] = capVol(CLOCK.R) - this.mass / RHO; this.s[2] = capDepth(this.s[0], 0.09); }
  }
  /** one ball leaves the castle: the Balance sends it to a side, and is (or is not) turned over by it */
  private release(): void {
    const s = this.s;
    s[11] = s[12];
    this.emit('release', s[11]);
    const hold = this.lead * G * CLOCK.leadArm;
    if (hold <= CLOCK.levelling) s[12] = 1; // too light a lead ball: the channel hangs level and has no memory
    else if (CLOCK.ball * G * CLOCK.ballArm + CLOCK.levelling > hold) s[12] = -s[12]; // the ball turns it over
    // otherwise the lead ball outweighs the clock ball and the channel stays as it was
  }
  get t(): number { return this.steps * DT; }
  get phase(): number { return this.s[3]; }
  /** the scribe's pen: 0 at the start, 7.5 divisions when the bowl is down */
  get pen(): number { const v = (7.5 * (this.s[1] - this.d0)) / (CLOCK.R - this.d0); return v < 0 ? 0 : v > 7.5 ? 7.5 : v; }
  get head(): number { return this.s[1] - this.s[2]; }
  private emit(kind: string, value?: number): void { this.events.push({ t: this.t, kind, value }); }
  /** level 3.2: drop a ball by hand */
  dropBall(): void { if (this.s[3] === ClockPhase.Waiting) { this.s[3] = ClockPhase.BallFalling; this.s[4] = 0; this.release(); } }

  timeToNext(): number {
    if (this.s[3] !== ClockPhase.Float) return this.s[3] === ClockPhase.Stuck || this.s[3] === ClockPhase.Waiting ? 1e9 : 0;
    const q = orificeFlow(this.head, this.p.hole);
    return q > 0 ? (capVol(CLOCK.R) - this.mass / RHO - this.s[0]) / q : 1e9;
  }

  step(): void {
    const s = this.s;
    const ph = s[3];
    if (ph === ClockPhase.Float) {
      const q = orificeFlow(s[1] - s[2], this.p.hole);
      s[0] += q * DT;
      s[1] = capDepth(this.mass / RHO + s[0], s[1]);
      s[2] = capDepth(s[0], s[2]);
      if (s[1] >= CLOCK.R - 1e-6) { s[3] = ClockPhase.Sinking; s[4] = 0; this.emit('founder'); }
      // too short a centre chain: the bowl comes to hang on it before it can founder
      else if (s[1] - this.d0 >= this.slack) { s[3] = ClockPhase.Stuck; this.emit('hang', s[1]); }
    } else if (ph === ClockPhase.Sinking) {
      s[4] += DT;
      if (s[4] >= CLOCK.tSink) {
        // the chain must be pulled far enough to dip the release channel
        if (CLOCK.R - this.d0 + CLOCK.sinkTravel - this.slack < CLOCK.releasePull) { s[3] = ClockPhase.Stuck; this.emit('noRelease'); }
        else { s[3] = ClockPhase.BallFalling; s[4] = 0; this.release(); }
      }
    } else if (ph === ClockPhase.BallFalling) {
      s[4] += DT;
      if (s[4] >= CLOCK.tFall) { s[3] = ClockPhase.Serpent; s[4] = 0; s[7] = 1; this.emit('mouth'); }
    } else if (ph === ClockPhase.Serpent) {
      s[4] += DT;
      const phi = CLOCK.rest - s[5], c = cos(phi);
      let tau = -this.p.tail * G * CLOCK.tailArm * c;
      if (s[7] === 1) tau += CLOCK.ball * G * CLOCK.arm * c;
      // the chain only pulls while the serpent is hauling the sunk bowl up
      // (a chain cannot push: it resists the swing down and can hold the serpent, nothing more)
      if (s[8] === 0 && s[5] > CLOCK.slack) {
        if (s[6] > 0) tau -= CLOCK.load;
        else if (s[6] === 0 && tau > 0) tau = tau > CLOCK.load ? tau - CLOCK.load : 0;
      }
      const I = CLOCK.inertia + (s[7] === 1 ? CLOCK.ball * CLOCK.arm * CLOCK.arm : 0);
      // Coulomb friction: opposes motion, and holds the serpent if the torque cannot overcome it
      if (s[6] > 1e-9) tau -= CLOCK.friction;
      else if (s[6] < -1e-9) tau += CLOCK.friction;
      else if (tau > CLOCK.friction) tau -= CLOCK.friction;
      else if (tau < -CLOCK.friction) tau += CLOCK.friction;
      else tau = 0;
      const w0 = s[6];
      s[6] += (tau / I) * DT;
      if (w0 !== 0 && s[6] * w0 < 0) s[6] = 0; // friction cannot reverse the motion within a step
      s[5] += s[6] * DT;
      if (s[5] >= CLOCK.swing) { s[5] = CLOCK.swing; if (s[6] > 0) s[6] = 0; }
      if (s[7] === 1 && s[5] >= CLOCK.ballOut) { s[7] = 0; s[8] = 1; s[10] = 0; this.emit('ballOut'); }
      if (s[10] >= 0) { s[10] += DT; if (s[10] >= CLOCK.tVase) { s[10] = -1; this.emit('cymbal'); } }
      if (s[5] <= 0) {
        s[5] = 0; s[6] = 0;
        if (s[8] === 1 && s[10] < 0) {
          // the emptied bowl is let down and floats again
          s[8] = 0; s[0] = 0; s[1] = this.d0; s[2] = 0; s[9] += 1;
          this.emit('afloat', s[9]);
          if (!this.p.serpentOnly) s[3] = ClockPhase.Float;
          else if (s[9] < (this.p.balls ?? 1)) {
            // bench test with several balls: the bowl is pushed under again by hand and the next ball follows
            s[1] = CLOCK.R; s[0] = capVol(CLOCK.R) - this.mass / RHO; s[2] = capDepth(s[0], 0.09);
            s[3] = ClockPhase.Sinking; s[4] = 0;
          } else s[3] = ClockPhase.Stuck;
        } else if (s[7] === 1 && s[4] > 1) { s[3] = ClockPhase.Stuck; this.emit('noTip'); }
      } else if (s[6] === 0 && s[4] > 0.5 && s[10] < 0) {
        // at rest somewhere above the stop: either hung up with the ball, or stuck head-down after it left
        const still = s[7] === 1 ? 'stall' : 'noReturn';
        if (tau === 0 || (s[5] >= CLOCK.swing && s[7] === 1)) { s[3] = ClockPhase.Stuck; this.emit(still, s[5]); }
      }
    }
    this.steps++;
  }
}
