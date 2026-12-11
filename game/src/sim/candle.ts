// Machine 10: the candle clock of the swordsman (Category I, device 7).
// A wax candle of even thickness stands on a dish inside a brass sheath. A lead weight, hung over two pulleys, lifts the dish
// and presses the candle's top against a cap with a hole for the wick, so the flame stays at one height while the candle
// rises as it burns. Beside the candle hangs a channel of fourteen chambers with a ball in each, held in by the candle and
// its dish: each time the dish has risen by one chamber a ball is freed. It falls into a pouch whose string swings the arm of
// a swordsman, who strikes the burnt end off the wick, and then it rolls out through a falcon's beak.
//
// Lumped model:
//   burning    dm/dt = r0 (1 + K e), e the length of charred wick standing above the cap; e grows at GROW and a stroke of
//              the sword removes it. r0 is set by the wick so that a candle trimmed every hour loses RATE dirhams of wax an
//              hour for each dirham of wick. (The text gives no burning rate: he measures an hour's burn and so do we.)
//   rising     the candle rises to the cap when the lead outweighs candle and dish by more than the pulleys' friction;
//              otherwise it burns downward where it stands and the flame sinks into the sheath, where it goes out at SINK
//   sword      the ball's weight must exceed what holds the arm up (counterweight less the hand and sword) by MARGIN to
//              knock the char off; a counterweight lighter than hand and sword leaves the sword lying on the wick
import { DT, type SimEvent } from './events.ts';
import { circleArea } from './hydraulics.ts';

export const DIRHAM = 0.003; // kg, as in the other machines
export const CANDLE = {
  rho: 960, // beeswax (kg/m3)
  RATE: 5, // dirhams of wax an hour for each dirham of wick, trimmed hourly (so his 2-dirham wick burns his 160 dirhams in 16 hours)
  K: 8, // the flame grows by this fraction for each metre of charred wick (8 % a centimetre)
  GROW: 0.01, // charred wick left standing in an hour (m)
  EMAX: 0.05, // longer than this it falls off by itself (m)
  dish: 20 * DIRHAM, // the copper dish under the candle (kg)
  fric: 25 * DIRHAM, // friction of the two pulleys and of the candle in its sheath, as a weight (kg)
  SINK: 0.03, // a flame this far below the cap goes out (m)
  hand: 5 * DIRHAM, // pull of the swordsman's hand and sword at the string (kg)
  MARGIN: 4 * DIRHAM, // what the ball must have in hand for the stroke to cut (kg)
  VR: 0.004, // how fast the weight can raise the candle (m/s)
};
export interface CandleParams {
  /** candle's diameter (m) */
  dia: number;
  /** weight of the wick in dirhams (for a candle a span and a half long) */
  wick: number;
  /** height of a chamber of the ball channel = one mark on the candle (m); the candle is cut to sixteen of them */
  chamber: number;
  /** lead weight, counterweight on the swordsman's elbow, one ball (kg) */
  lead: number; counter: number; ball: number;
  /** hours to tell: balls in the channel */
  hours: number;
}

export class CandleSim {
  readonly p: CandleParams;
  /** [0 length of candle left (m), 1 risen (m), 2 gap between candle and cap (m), 3 charred wick (m), 4 balls fallen, 5 lit (1/0),
   *  6 why it went out (0 not, 1 sank into the sheath, 2 the sword lay on the wick), 7 strokes that cut, 8 worst lateness of a ball,
   *  signed (s), 9 time of the last ball (s), 10 deepest the flame sank (m), 11 wax burned (kg), 12 length an hour's burning takes, known once the first hour has passed (m),
   *  13 stopped (1), 14 time since the last ball (s), 15 flame size (1 = trimmed), 16 push on the cap (kg), 17 lateness of the last ball (s),
   *  18 strokes that failed, 19 time since the flame went out or the last ball of all fell (s)] */
  readonly s = new Float64Array(20);
  readonly events: SimEvent[] = [];
  steps = 0;
  readonly area: number; readonly r0: number; readonly len0: number;
  readonly rests: boolean; readonly moves: boolean; readonly cuts: boolean;
  constructor(p: CandleParams) {
    this.p = p;
    this.area = circleArea(p.dia);
    this.r0 = (CANDLE.RATE * p.wick * DIRHAM) / 3600 / (1 + (CANDLE.K * CANDLE.GROW) / 2);
    this.len0 = (p.hours + 2) * p.chamber;
    this.rests = p.counter > CANDLE.hand;
    this.moves = p.ball > p.counter - CANDLE.hand;
    this.cuts = p.ball - (p.counter - CANDLE.hand) >= CANDLE.MARGIN;
    const s = this.s;
    s[0] = this.len0; s[5] = 1; s[14] = 1e9; s[15] = 1;
  }
  get t(): number { return this.steps * DT; }
  get mass(): number { return CANDLE.rho * this.area * this.s[0]; }
  private emit(kind: string, value?: number): void { this.events.push({ t: this.t, kind, value }); }
  /** seconds to the next thing worth watching (an estimate, on the short side) */
  timeToNext(): number {
    const s = this.s, p = this.p;
    if (s[13] === 1) return 1e9;
    if (s[5] === 0 || s[4] >= p.hours) return 0;
    const burn = this.r0 * s[15], lr = burn / (CANDLE.rho * this.area);
    if (s[16] > CANDLE.fric) return (((s[4] + 1) * p.chamber - s[1] - s[2]) / lr) * 0.85;
    const sink = (CANDLE.SINK - s[2]) / lr, light = (CANDLE.fric - s[16]) / burn;
    return (sink < light ? sink : light) * 0.85;
  }
  step(): void {
    const s = this.s, p = this.p;
    if (s[13] === 1) { this.steps++; return; }
    s[14] += DT;
    if (s[5] === 1) {
      s[15] = 1 + CANDLE.K * s[3];
      const dm = this.r0 * s[15] * DT, dl = dm / (CANDLE.rho * this.area);
      s[0] -= dl; s[2] += dl; s[11] += dm;
      if (s[3] < CANDLE.EMAX) s[3] += (CANDLE.GROW / 3600) * DT;
      if (!this.rests && this.t >= 5) { s[5] = 0; s[6] = 2; this.emit('out', 2); }
    }
    s[16] = p.lead - this.mass - CANDLE.dish;
    if (s[16] > CANDLE.fric && s[2] > 0) {
      const up = s[2] < CANDLE.VR * DT ? s[2] : CANDLE.VR * DT;
      s[1] += up; s[2] -= up;
    }
    if (s[2] > s[10]) s[10] = s[2];
    if (s[5] === 1 && s[2] > CANDLE.SINK) { s[5] = 0; s[6] = 1; this.emit('out', 1); }
    while (s[4] < p.hours && s[1] >= (s[4] + 1) * p.chamber) {
      s[4] += 1;
      const late = this.t - s[4] * 3600;
      s[9] = this.t; s[14] = 0; s[17] = late;
      if ((late < 0 ? -late : late) > (s[8] < 0 ? -s[8] : s[8])) s[8] = late;
      this.emit('ball', late);
      if (this.cuts) { s[3] = 0; s[7] += 1; this.emit('cut'); } else { s[18] += 1; this.emit('miss'); }
    }
    this.steps++;
    if (this.steps === 3600 * 120) s[12] = (CANDLE.RATE * p.wick * DIRHAM) / (CANDLE.rho * this.area); // what an hour takes from a wick trimmed at its start
    if (s[5] === 0 || s[4] >= p.hours) {
      s[19] += DT;
      if (s[19] >= 4) { s[13] = 1; this.emit('over'); }
    } else if (this.t >= (p.hours + 3) * 3600) { s[13] = 1; this.emit('over'); }
  }
}
