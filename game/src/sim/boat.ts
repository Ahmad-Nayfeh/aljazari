// Machine 1: the whistling boat (al-Jazari, category VI, device 5).
// A flat-bottomed boat with a hole in its floor floats in a tub, fills and founders after a set time.
// A hollow sailor stands in it; the air trapped under his tunic is driven through a whistle as the boat goes down.
//
// Model (research/round1/B_physics.md section 2, research/round2/scripts/a_boat.py):
//  - floating: quasi-static Archimedes. draft D = (m/rho + V)/A, inside level z = V/A, so the inflow head
//    h = D - z = m/(rho A) is constant for vertical sides.
//  - inflow: orifice law with Cd(Re). A dry hole does not start unless h exceeds the capillary head.
//  - foundering: when D reaches the side height H the boat floods over the rim and sinks with quadratic drag.
//  - whistle: water rises inside the tunic at the rate air can leave through the windway.
import { DT, type SimEvent } from './events.ts';
import { G, RHO, RHO_BRASS, airFlow, airSpeed, capillaryHead, circleArea, orificeFlow } from './hydraulics.ts';

export interface BoatParams {
  /** hull length (m). Text: one and a half spans. */
  length: number;
  /** hull width (m). Text: "whatever looks well" - reconstructed. */
  width: number;
  /** side height (m) - reconstructed. */
  side: number;
  /** total mass of boat, sailor and ballast (kg) - reconstructed. */
  mass: number;
  /** hole diameter (m) */
  hole: number;
  /** water depth in the tub (m) */
  tubDepth: number;
  /** the hole is wetted before launch (as real sinking bowls are) */
  wet: boolean;
  /** > 0 forces a constant discharge coefficient (used by validation only) */
  cdConst?: number;
}

/** Sailor geometry, measured up from the boat's floor (m). Reconstructed; the text gives no sizes. */
export const SAILOR = {
  hem: 0.055, // hem of the tunic: "slightly below the boat's rim"
  shoulders: 0.13,
  head: 0.16, // the whistle is in the head
  tunicArea: 19.6e-4, // cross-section of the air column under the tunic (5 cm across)
  windway: 1.5e-3, // diameter of the whistle's windway
  cdWindway: 0.6, // tunable
  /** air-jet speed below which a small whistle does not speak (research/round1/B_physics.md section 8) */
  speakSpeed: 10,
};
/** Tunables of the foundering descent (no sourced values; they only shape about half a second of motion). */
const DRAG_CD = 1.2;
const ADDED_MASS = 1.0; // kg of water moving with the hull per kg of water inside it

export const BoatPhase = { Idle: 0, Filling: 1, Foundering: 2, Resting: 3 } as const;

export class BoatSim {
  readonly p: BoatParams;
  readonly area: number;
  /** state: [V water in boat (m^3), yb height of boat floor above tub floor (m), vb downward speed (m/s),
   *          zt water level inside the tunic above boat floor (m), phase, whistling(0/1), flooded(0/1), stuck(0/1)] */
  readonly s = new Float64Array(8);
  steps = 0;
  readonly events: SimEvent[] = [];
  /** current air-jet speed at the whistle (m/s), for sound */
  jet = 0;
  private whistleStart = 0;

  constructor(p: BoatParams) {
    this.p = p;
    this.area = p.length * p.width;
    this.s[1] = p.tubDepth - this.draft;
    this.s[3] = SAILOR.hem;
  }
  get t(): number {
    return this.steps * DT;
  }
  get phase(): number {
    return this.s[4];
  }
  /** depth of the hull's floor below the water surface while floating (m) */
  get draft(): number {
    return (this.p.mass / RHO + this.s[0]) / this.area;
  }
  get insideLevel(): number {
    return this.s[0] / this.area;
  }
  /** constant inflow head while floating (m) */
  get head(): number {
    return this.p.mass / (RHO * this.area);
  }
  /** volume that must enter before the rim goes under (m^3) */
  get fillVolume(): number {
    return this.area * this.p.side - this.p.mass / RHO;
  }
  /** seconds of simulated time until the rim goes under, at the present inflow (Infinity if no flow) */
  timeToFounder(): number {
    if (this.phase !== BoatPhase.Filling || this.s[7] === 1) return Infinity;
    const q = orificeFlow(this.head, this.p.hole, this.p.cdConst ?? 0);
    return q > 0 ? (this.fillVolume - this.s[0]) / q : Infinity;
  }
  private emit(kind: string, value?: number): void {
    this.events.push({ t: this.t, kind, value });
  }

  launch(): void {
    if (this.phase !== BoatPhase.Idle) return;
    this.s[4] = BoatPhase.Filling;
    this.emit('launch');
    if (!this.p.wet && this.head < capillaryHead(this.p.hole)) {
      this.s[7] = 1;
      this.emit('stuck');
    }
  }

  step(): void {
    const s = this.s;
    const p = this.p;
    const phase = s[4];
    if (phase === BoatPhase.Filling) {
      if (s[7] === 0) {
        s[0] += orificeFlow(this.head, p.hole, p.cdConst ?? 0) * DT;
      }
      const d = this.draft;
      if (d >= p.side) {
        s[0] = this.area * p.side; // floods over the rim
        s[1] = p.tubDepth - p.side;
        s[4] = BoatPhase.Foundering;
        this.steps++;
        this.emit('founder');
        return;
      }
      s[1] = p.tubDepth - d;
    } else if (phase === BoatPhase.Foundering || phase === BoatPhase.Resting) {
      if (phase === BoatPhase.Foundering) {
        const waterIn = RHO * this.area * p.side;
        const moving = p.mass + waterIn * (1 + ADDED_MASS);
        const weight = p.mass * G * (1 - RHO / RHO_BRASS);
        const drag = 0.5 * RHO * DRAG_CD * this.area * s[2] * s[2];
        s[2] += ((weight - drag) / moving) * DT;
        s[1] -= s[2] * DT;
        if (s[1] <= 0) {
          s[1] = 0;
          s[2] = 0;
          s[4] = BoatPhase.Resting;
          this.emit('rest');
        }
      }
      this.stepWhistle();
    }
    this.steps++;
  }

  private stepWhistle(): void {
    const s = this.s;
    const surface = this.p.tubDepth - s[1]; // water surface measured from the boat's floor
    // water over the sailor's head enters the whistle from outside: it gurgles and stops.
    if (s[6] === 0 && surface > SAILOR.head) {
      s[6] = 1;
      this.emit('flooded');
    }
    const top = surface < SAILOR.shoulders ? surface : SAILOR.shoulders;
    let jet = 0;
    if (s[3] < top && surface > s[3]) {
      const dp = RHO * G * (surface - s[3]);
      const q = airFlow(dp, circleArea(SAILOR.windway), SAILOR.cdWindway);
      let dz = (q / SAILOR.tunicArea) * DT;
      if (s[3] + dz > top) dz = top - s[3];
      s[3] += dz;
      jet = airSpeed(dp);
    }
    const speaking = jet >= SAILOR.speakSpeed && s[6] === 0;
    this.jet = speaking ? jet : 0;
    if (speaking && s[5] === 0) {
      s[5] = 1;
      this.whistleStart = this.t;
      this.emit('whistle');
    } else if (!speaking && s[5] === 1) {
      s[5] = 0;
      this.emit('whistleEnd', this.t - this.whistleStart);
    }
  }

  /** Run until `kind` is emitted or `maxSteps` pass. Returns the event or undefined. */
  runUntil(kind: string, maxSteps: number): SimEvent | undefined {
    const from = this.events.length;
    for (let i = 0; i < maxSteps; i++) {
      this.step();
      for (let j = from; j < this.events.length; j++) if (this.events[j].kind === kind) return this.events[j];
    }
    return undefined;
  }
}
