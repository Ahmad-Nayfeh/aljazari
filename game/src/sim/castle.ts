// Machine 8: the water train of the castle clock (Category I, device 1). It tells the *temporal* hours: twelve to the day
// and twelve to the night, whatever their length.
// A tall reservoir empties through a tap into a small float chamber (the "rub`"). A float in the chamber carries a conical
// plug that closes the tap when the chamber is full, so the level in the chamber hardly moves. From the chamber the water
// goes to the back of an upright disc (the "dastur") and leaves through an onyx set at a distance from the disc's centre.
// Turning the disc raises or lowers the onyx under the chamber's level: a higher onyx, a weaker flow, a longer day.
// The reservoir's own float falls with the water and draws the crescent past twelve doors: one door for each twelfth
// of the water. At sunset the water is poured back and the disc is turned to the night's mark.
//
// Model (heights measured from the level at which the plug closes the tap):
//   chamber    Ac dz/dt = Qin - Qout,   z <= 0, the gap under the plug is -z
//   tap        Qin  = cdT (pi ds k (-z)) sqrt(2 g (hR + drop))     a conical plug opens an annulus proportional to its lift
//   onyx       Qout = Cd(Re) a sqrt(2 g (z + D - r cos(theta)))    theta measured from the top of the disc (Cancer)
//   reservoir  A dhR/dt = -Qin
// Without the float chamber (the plain outflow clock) the onyx is fed straight from the reservoir:
//   Qout = Cd a sqrt(2 g (hR + drop + D - r cos(theta))),  A dhR/dt = -Qout
import { DT, type SimEvent } from './events.ts';
import { G, cdOrifice, circleArea } from './hydraulics.ts';
import { cos, PI } from './detmath.ts';

export const CASTLE = {
  H: 1.5, // working height of the reservoir: six spans (text)
  charge: 0.11829, // m3: 145 kayl (text), the kayl taken as 0.816 litre (Hill estimates about 0.78)
  kayl: 0.11829 / 145,
  Ac: (PI / 4) * 0.08 * 0.08, // float chamber four fingers wide (text)
  seat: 0.015, // bore of the tap's bent end (m) - "wide enough for the index finger" (text)
  k: 0.5, // annulus opened per unit lift of the cone - reconstructed
  cdT: 0.6,
  drop: 0.05, // the tap's mouth is this far below the floor of the working water (m) - reconstructed
  top: 0.135, // head on the onyx with the pointer at Cancer (m) - reconstructed; kept fixed as the onyx is moved (text)
};
export interface CastleParams {
  /** is the float chamber fitted? */
  valve: boolean;
  /** bore of the onyx (m) */
  onyx: number;
  /** distance of the onyx from the centre of the disc (m) */
  r: number;
  /** head on the onyx when it stands at the top of the disc (m); the disc's centre is top + r under the chamber's level */
  top: number;
  /** pointer by day and by night, degrees from the top of the disc; night < 0: the run ends with the day */
  angDay: number; angNight: number;
  /** true length of this day in equal hours */
  dayHours: number;
}

export class CastleSim {
  readonly p: CastleParams;
  /** [0 reservoir level, 1 chamber level z, 2 doors open in this half, 3 phase (1 day, 2 night, 3 over), 4 day's twelfth door at (s, -1; reckoned from the flow if sunset comes first),
   *  5 night's twelfth door at (s, -1), 6 largest door error by day (s), 7 the same by night, 8 poured out in this half (m3),
   *  9 doors open at sunset, 10 flow now (m3/s), 11 first door of the day at (s), 12 last error (s, signed), 13 phase began at (s)] */
  readonly s = new Float64Array(14);
  readonly events: SimEvent[] = [];
  steps = 0;
  private aO: number; private A: number;
  private headGeo = 0; // D - r cos(theta) for the present pointer
  private cd = 0.61; private cdAge = 0;
  constructor(p: CastleParams) {
    this.p = p; this.aO = circleArea(p.onyx); this.A = CASTLE.charge / CASTLE.H;
    const s = this.s;
    s[0] = CASTLE.H; s[3] = 1; s[4] = -1; s[5] = -1; s[9] = -1; s[11] = -1;
    this.point(p.angDay);
  }
  get t(): number { return this.steps * DT; }
  /** the pointer's angle now (degrees from the top) */
  get angle(): number { return this.s[3] >= 2 && this.p.angNight >= 0 ? this.p.angNight : this.p.angDay; }
  /** height of the onyx above the disc's centre, for a pointer angle */
  private point(deg: number): void { this.headGeo = this.p.top + this.p.r - this.p.r * cos((deg * PI) / 180); }
  /** head on the onyx now (m) */
  get head(): number { return this.p.valve ? this.s[1] + this.headGeo : this.s[0] + CASTLE.drop + this.headGeo; }
  private emit(kind: string, value?: number): void { this.events.push({ t: this.t, kind, value }); }
  /** when this half ought to end, and when it began (s) */
  get sunset(): number { return this.p.dayHours * 3600; }
  /** seconds until the next thing worth watching: the twelfth door, or sunset */
  timeToNext(): number {
    const s = this.s;
    if (s[3] >= 3) return 1e9;
    const q = s[10] > 1e-12 ? s[10] : 1e-12;
    const toEmpty = (s[0] * this.A) / q;
    if (s[3] === 1 && this.p.angNight >= 0) { const toSun = this.sunset - this.t; return s[2] >= 12 ? toSun : toEmpty < toSun ? toEmpty : toSun; }
    return s[2] >= 12 ? 0 : toEmpty;
  }
  step(): void {
    const s = this.s, p = this.p;
    if (s[3] < 3) {
      let qOut = 0;
      if (s[2] < 12) {
        const h = this.head;
        if (h > 0) {
          const v = Math.sqrt(2 * G * h);
          if (this.cdAge <= 0) { this.cd = cdOrifice(v, p.onyx); this.cdAge = 120; }
          this.cdAge--;
          qOut = this.cd * this.aO * v;
        }
        let used = qOut;
        if (p.valve) {
          const gap = s[1] < 0 ? -s[1] : 0;
          let qIn = CASTLE.cdT * PI * CASTLE.seat * CASTLE.k * gap * Math.sqrt(2 * G * (s[0] + CASTLE.drop));
          if (qIn * DT > s[0] * this.A) qIn = (s[0] * this.A) / DT;
          s[1] += ((qIn - qOut) * DT) / CASTLE.Ac;
          if (s[1] > 0) s[1] = 0;
          used = qIn;
        } else if (used * DT > s[0] * this.A) used = (s[0] * this.A) / DT;
        s[0] -= (used * DT) / this.A;
        s[8] += used * DT;
        if (s[0] < 1e-9) s[0] = 0;
      }
      s[10] = qOut;
      this.steps++;
      // a door for each twelfth of the water
      const due = Math.floor(((CASTLE.H - s[0]) / CASTLE.H) * 12 + 1e-9);
      while (s[2] < due && s[2] < 12) {
        s[2] += 1;
        const night = s[3] === 2;
        const len = night ? 24 - p.dayHours : p.dayHours;
        const err = this.t - s[13] - (s[2] * len * 3600) / 12;
        const a = err < 0 ? -err : err;
        if (a > s[night ? 7 : 6]) s[night ? 7 : 6] = a;
        s[12] = err;
        if (!night && s[2] === 1) s[11] = this.t;
        this.emit('door', err);
        if (s[2] === 12) { s[night ? 5 : 4] = this.t; this.emit('last', err); }
      }
      // sunset: the water is poured back and the pointer turned to the night's mark
      if (s[3] === 1) {
        if (p.angNight >= 0) {
          if (this.t >= this.sunset) {
            if (s[2] < 12) {
              // the day's water has not all gone: the twelfth door would have opened this much after sunset, at the present flow
              const late = (s[0] * this.A) / (s[10] > 1e-12 ? s[10] : 1e-12);
              s[4] = this.t + late; s[12] = late;
              if (late > s[6]) s[6] = late;
            }
            s[9] = s[2]; s[3] = 2; s[13] = this.t; s[0] = CASTLE.H; s[1] = 0; s[2] = 0; s[8] = 0;
            this.point(p.angNight); this.cdAge = 0;
            this.emit('sunset', s[9]);
          }
        } else if (s[2] >= 12 || this.t > this.sunset + 4 * 3600) { s[3] = 3; s[10] = 0; this.emit('over'); }
      } else if (s[3] === 2 && (s[2] >= 12 || this.t > 24 * 3600 + 3 * 3600)) { s[3] = 3; s[10] = 0; this.emit('over'); }
    } else this.steps++;
  }
}
