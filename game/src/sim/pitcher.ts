// Machine 12: the pitcher of hot, cold and mixed water (Category III, chapter 1).
// A brass pitcher is divided lengthwise by two copper plates a finger apart into two chambers. A light disc on an axle in the neck,
// the deflector, sends what is poured in to one chamber; when that chamber is full a float's lug lifts the disc's weighted edge
// and the next water goes to the other chamber, where a walnut with a rod on it shows when to stop. Each chamber has its own
// small holes into the spout and its own air pipe ending in a hole in the hollow handle: with a finger on a chamber's air hole
// nothing leaves that chamber.
//
// Model:
//   heat      each chamber is one temperature. Between them: a film of water each side (HW) and, with two plates, the still
//             air of the gap, U = 1 / (2 / HW + gap / KAIR); to the room through the outer wall, HO. No radiation, no stirring
//             of the air in the gap, no heat along the solder where the plates meet
//   float     a hollow drum of section AF and height HF weighing MF. To lift the disc's edge it must also carry the edge weight
//             and the axle's friction, so it sits deeper: draft = (MF + weight + friction) / (RHO AF). Deeper than its height, it
//             drowns. The cross-piece stops it at the funnel's top, so a lug shorter than the disc's travel never tips the disc
//   pouring   a chamber whose air hole is open runs through n holes of section a under the head HEAD: q = n CD a sqrt(2 g HEAD)
//   closed    with the air hole shut the chamber gives up only what stretches its own air by the head: (air) RHO g HEAD / PATM.
//             That holds while surface tension can carry the head across the group of holes, 4 SIGMA / d > RHO g (rise of the
//             group); wider holes let air in by one hole as water leaves by another, and the chamber leaks at LEAK of its flow
import { DT, type SimEvent } from './events.ts';
import { PI } from './detmath.ts';
import { G, RHO } from './hydraulics.ts';

export const PITCHER = {
  V: 600e-6, // each chamber, to the funnel's rim (m3)
  FUN: 12e-4, // section of each chamber's funnel (m2)
  HFUN: 0.04, // its height (m)
  AP: 0.02, // area of the partition (m2)
  AO: 0.03, // outer wall of one chamber (m2)
  HW: 200, // water to copper, free convection (W/m2 K)
  KAIR: 0.026, // still air (W/m K)
  HO: 10, // wall to the room, convection and radiation together (W/m2 K)
  ROOM: 25, // degrees C
  CW: 4186, // J/kg K
  AF: 5.31e-4, // the float: a drum 2.6 cm across (m2)
  HF: 0.025, // its height (m)
  MF: 0.004, // its weight (kg)
  SEAT: 0.01, // the disc's edge rests this far above the cross-piece (m)
  TRAVEL: 0.006, // and must be raised this far to tip the disc (m)
  FRIC: 0.0015, // the axle's friction, as a weight at the disc's edge (kg)
  DIRHAM: 0.003, // kg
  POUR: 30e-6, // the servant pours (m3/s)
  HEAD: 0.05, // water over the holes when the pitcher is tilted (m)
  CD: 0.6,
  RISE: 0.0025, // each further hole lies this much higher in the tilted pitcher (m)
  SIGMA: 0.07, // N/m
  PATM: 101325,
  AIR0: 20e-6, // air left above a full chamber (m3)
  LEAK: 0.35,
  SHARE: [300e-6, 150e-6, 150e-6, 0], // what the servant pours for each: mixed, hot, cold, nothing (m3)
  LIMIT: 30, HOLD: 6, PAUSE: 1.5, // he gives up after LIMIT s; holds the pitcher HOLD s over the hands that get nothing
};
export interface PitcherParams {
  /** gap between the two plates (cm); 0 is a single plate */
  gap: number;
  /** temperatures poured in (C) */
  hot: number; cold: number;
  /** the float's lug (cm); the weight under the disc's edge (dirhams) */
  lug: number; weight: number;
  /** holes into the spout: diameter (mm), number from the hot chamber, number from the cold */
  holeD: number; holesH: number; holesC: number;
  /** 1: the servant fills it first; seconds of the meal; 1: he serves the four afterwards */
  fill: number; meal: number; serve: number;
}
/** W/K across the partition */
export function across(gapCm: number): number {
  const r = 2 / PITCHER.HW + (gapCm > 0 ? gapCm / 100 / PITCHER.KAIR : 0);
  return PITCHER.AP / r;
}
/** widest hole (m) that surface tension seals in a group of n */
export function sealDia(n: number): number { return (4 * PITCHER.SIGMA) / (RHO * G * PITCHER.RISE * (n - 1)); }

export class PitcherSim {
  readonly p: PitcherParams;
  /** [0 cold chamber (m3), 1 hot chamber (m3), 2 cold (C), 3 hot (C), 4 phase (0 cold being poured in, 1 hot being poured in, 2 the meal,
   *  3 serving, 4 over), 5 disc (0 toward the float's chamber, 1 toward the other), 6 float's top above the funnel's floor (m),
   *  7 water in the float's funnel (m), 8 guest now (0-3), 9 seconds of this pour, 10 flow from the cold chamber now (m3/s), 11 from the hot,
   *  12-15 volume each guest got (m3), 16-19 its volume x temperature, 20-23 seconds each pour took, 24 stopped, 25 why the filling
   *  failed (1 float drowned, 2 lug too short, 3 lug too long, 4 weight too light), 26 pause left (s), 27 cold water that went to the
   *  hot chamber (m3), 28 time of the click (s; -1 none), 29 cold at the first pour (C), 30 hot at the first pour (C), 31 the rod is up,
   *  32 seconds of the meal gone, 33 heat that crossed the partition (J), 34 heat given to the room (J), 35 the servant is pouring in
   *  (1 cold, 2 hot), 36 dribble from the closed cold chamber for this guest (m3), 37 from the closed hot chamber, 38 heat poured in (J above 0 C),
   *  39 heat poured out (J above 0 C)] */
  readonly s = new Float64Array(40);
  readonly events: SimEvent[] = [];
  steps = 0;
  private ua: number; private draft: number;
  constructor(p: PitcherParams) {
    this.p = p;
    const s = this.s, K = PITCHER;
    this.ua = across(p.gap);
    this.draft = (K.MF + p.weight * K.DIRHAM + K.FRIC) / (RHO * K.AF);
    s[2] = p.cold; s[3] = p.hot; s[28] = -1; s[29] = p.cold; s[30] = p.hot;
    if (p.fill === 1) {
      s[6] = K.HF; s[35] = 1;
      if (p.weight * K.DIRHAM < K.FRIC) { s[5] = 1; s[25] = 4; } // the weight cannot bring the disc back down on the lug
      else if (K.HF + p.lug / 100 >= K.HFUN + K.SEAT + K.TRAVEL) { s[5] = 1; s[25] = 3; } // the lug holds the disc up before any water
    } else {
      s[0] = K.V; s[1] = K.V; s[5] = 1; s[31] = 1; s[6] = K.HFUN;
      s[38] = K.V * RHO * K.CW * (p.hot + p.cold);
      s[4] = p.meal > 0 ? 2 : p.serve === 1 ? 3 : 4;
      if (s[4] === 4) s[24] = 1;
    }
  }
  get t(): number { return this.steps * DT; }
  private emit(kind: string, value?: number): void { this.events.push({ t: this.t, kind, value }); }
  /** mean temperature of what guest i got (C) */
  temp(i: number): number { return this.s[12 + i] > 0 ? this.s[16 + i] / this.s[12 + i] : 0; }
  /** the draft the float needs to lift the disc's edge (m) */
  get needs(): number { return this.draft; }
  timeToNext(): number {
    const s = this.s;
    if (s[24] === 1) return 1e9;
    return s[4] === 2 ? this.p.meal - s[32] + (this.p.serve === 1 ? 0 : 0) : 0;
  }
  private add(i: number, dv: number, temp: number): void {
    const s = this.s;
    s[2 + i] = (s[i] * s[2 + i] + dv * temp) / (s[i] + dv);
    s[i] += dv;
    s[38] += dv * RHO * PITCHER.CW * temp;
  }
  private heat(): void {
    const s = this.s, K = PITCHER;
    const mc = s[0] * RHO * K.CW, mh = s[1] * RHO * K.CW;
    if (mc > 1 && mh > 1) {
      const q = this.ua * (s[3] - s[2]) * DT;
      s[3] -= q / mh; s[2] += q / mc; s[33] += q;
    }
    if (mc > 1) { const q = K.HO * K.AO * (s[2] - K.ROOM) * DT; s[2] -= q / mc; s[34] += q; }
    if (mh > 1) { const q = K.HO * K.AO * (s[3] - K.ROOM) * DT; s[3] -= q / mh; s[34] += q; }
  }
  private end(): void { this.s[4] = 4; this.s[24] = 1; this.s[35] = 0; this.emit('over'); }
  step(): void {
    const s = this.s, p = this.p, K = PITCHER;
    if (s[24] === 1) { this.steps++; return; }
    this.heat();
    if (s[26] > 0) { s[26] -= DT; this.steps++; return; }
    if (s[4] === 0 || s[4] === 1) {
      // what is poured in runs off the disc into one chamber; a full chamber spills over the plates' joined tops into the other
      const temp = s[4] === 0 ? p.cold : p.hot, dv = K.POUR * DT;
      s[35] = s[4] + 1;
      let to = s[5] === 0 ? 0 : 1;
      if (s[to] >= K.V) {
        if (to === 0 && s[25] === 0) { s[25] = this.draft > K.HF ? 1 : 2; this.emit('spill'); }
        to = 1 - to;
      }
      if (s[4] === 0 && to === 1) s[27] += dv;
      this.add(to, dv, temp);
      // the float rides the water in its funnel, carrying the disc's edge once its lug touches it
      const z = (s[0] - (K.V - K.FUN * K.HFUN)) / K.FUN;
      s[7] = z > 0 ? z : 0;
      if (s[5] === 0) {
        const lug = p.lug / 100, seat = K.HFUN + K.SEAT;
        let d = K.MF / (RHO * K.AF);
        let top = s[7] + K.HF - d;
        if (top < K.HF) top = K.HF;
        if (top + lug > seat) { d = this.draft; top = s[7] + K.HF - d; if (top + lug < seat) top = seat - lug; }
        if (top > K.HFUN) top = K.HFUN;
        s[6] = top;
        if (this.draft <= K.HF && top + lug >= seat + K.TRAVEL) { s[5] = 1; s[28] = this.t; this.emit('click'); if (s[4] === 0) { s[4] = 1; s[26] = 2; s[35] = 0; } }
      }
      if (s[1] >= K.V && s[31] === 0) {
        s[31] = 1; this.emit('rod');
        if (s[4] === 0) { this.end(); }
        else { s[35] = 0; s[29] = s[2]; s[30] = s[3]; if (p.meal > 0) s[4] = 2; else if (p.serve === 1) { s[4] = 3; s[26] = 1; } else this.end(); }
      }
    } else if (s[4] === 2) {
      s[32] += DT;
      if (s[32] >= p.meal) { s[29] = s[2]; s[30] = s[3]; if (p.serve === 1) { s[4] = 3; this.emit('serve'); } else this.end(); }
    } else if (s[4] === 3) {
      const g = s[8], a = (PI * p.holeD * p.holeD) / 4e6, v = Math.sqrt(2 * G * K.HEAD);
      if (s[9] === 0) { s[36] = 0; s[37] = 0; this.emit('pour', g); }
      for (let i = 0; i < 2; i++) {
        const n = i === 0 ? p.holesC : p.holesH, open = g === 0 || (i === 0 ? g === 2 : g === 1);
        let q = n * K.CD * a * v;
        if (!open) {
          if (p.holeD / 1000 > sealDia(n)) q *= K.LEAK;
          else if (s[36 + i] >= ((K.AIR0 + K.V - s[i]) * RHO * G * K.HEAD) / K.PATM) q = 0;
        }
        let dv = q * DT;
        if (dv > s[i]) dv = s[i];
        if (!open) s[36 + i] += dv;
        s[i] -= dv; s[10 + i] = dv / DT;
        s[12 + g] += dv; s[16 + g] += dv * s[2 + i];
        s[39] += dv * RHO * K.CW * s[2 + i];
      }
      s[9] += DT; s[20 + g] = s[9];
      const want = K.SHARE[g];
      if ((want > 0 && s[12 + g] >= want) || s[9] >= (want > 0 ? K.LIMIT : K.HOLD)) {
        if (want > 0 && s[12 + g] < want) this.emit('slow', g);
        s[10] = 0; s[11] = 0; s[9] = 0; s[26] = K.PAUSE;
        if (g === 3) this.end(); else s[8] = g + 1;
      }
    }
    this.steps++;
  }
}
