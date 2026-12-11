// Machine 9: the perpetual flute with two tipping buckets (Category IV, device 8).
// A supply channel runs into a small rocking tank that feeds one of two tipping buckets. A full bucket tips into the funnel
// of a sealed tank; the water is "sucked down" the funnel's spout and drives the tank's air out through a flute. As it tips,
// the bucket's tail throws the rocking tank over to the other bucket. When the water in a tank reaches the bend of its
// siphon, the siphon empties the tank while the other flute is playing. So one flute plays, then the other, without end.
//
// Lumped model, for each tank:
//   funnel -> tank   qf = cd a sqrt(2 g (hf + L - pb)),  hf the depth in the funnel, L the spout's length,
//                    pb the head lost to the air pressure in the tank
//   flute            the air leaves at the rate the water enters; speed in the windway v = (qf - qs) / (cw aw);
//                    pressure in the tank dp = rho_air v^2 / 2. The flute speaks for v between VMIN and VMAX, and above
//                    VMAX it overblows. (Both limits are thresholds standing in for the acoustics of a real pipe.)
//   siphon           until the mouth of the siphon is covered the air leaves by the siphon and the flute is silent;
//                    over the bend it trickles, qs = cs as sqrt(2 g (h - Hb)), and primes when h - Hb >= bore / 2;
//                    primed, qs = cs as sqrt(2 g (h + drop)) until the level uncovers its mouth
import { DT, type SimEvent } from './events.ts';
import { G, RHO, RHO_AIR, circleArea } from './hydraulics.ts';

export const FLUTE = {
  Af: 0.03, // surface of the funnel (m2)
  funnel: 0.0026, // what a funnel holds before it runs over (m3)
  L: 0.10, // length of the funnel's spout (m)
  At: 0.01, // floor of a tank (m2)
  Hb: 0.20, // the siphon's bend above the floor: the tank holds two litres to the bend (m)
  lid: 0.225, // the cover above the floor (m)
  mouth: 0.01, // the siphon's mouth above the floor (m)
  drop: 0.10, // the siphon's outer end below the floor (m)
  cd: 0.6, cw: 0.7, cs: 0.55,
  pour: 1.5, // a bucket takes this long to empty itself (s)
  VMIN: 6, VMAX: 28, // air speed in the windway between which the flute speaks (m/s)
};
export interface FluteParams {
  /** one tank with one bucket, or the pair */
  tanks: 1 | 2;
  /** supply (m3/s); 0 with `prefill`: a single charge already in the bucket */
  supply: number; prefill?: boolean;
  /** charge at which a bucket tips (m3) */
  charge: number;
  /** bore of the funnel's spout, of the flute's windway and of the siphon (m) */
  spout: number; windway: number; siphon: number;
  /** stop after this many seconds, or (if dumps > 0) after that many tips have played out */
  runFor: number; dumps?: number;
}

export class FluteSim {
  readonly p: FluteParams;
  /** per side i (0, 1): [0+i bucket, 2+i funnel, 4+i tank volume, 6+i siphon primed, 8+i air speed in the windway, 10+i still to pour from the bucket,
   *  12+i length of the phrase now sounding (s)]; then [14 feeding side, 15 spilled (m3), 16 longest silence since the first note (s), 17 silence now (s),
   *  18 first note at (s, -1), 19 tips, 20 time overblown (s), 21 shortest whole phrase (s), 22 phrases ended, 23 most water left in a tank when its
   *  bucket tipped again (m3), 24 stopped (1), 25 time both silent after the last tip (s), 26 longest phrase (s),
   *  27 run out through the siphons (m3), 28 supplied (m3)] */
  readonly s = new Float64Array(29);
  readonly events: SimEvent[] = [];
  steps = 0;
  private aSp: number; private aW: number; private aSi: number;
  constructor(p: FluteParams) {
    this.p = p; this.aSp = circleArea(p.spout); this.aW = circleArea(p.windway); this.aSi = circleArea(p.siphon);
    this.s[18] = -1; this.s[21] = 1e9;
    if (p.prefill) { this.s[0] = p.charge; this.s[28] = p.charge; }
  }
  get t(): number { return this.steps * DT; }
  private emit(kind: string, value?: number): void { this.events.push({ t: this.t, kind, value }); }
  /** is flute i speaking? */
  speaks(i: number): boolean { const v = this.s[8 + i]; return v >= FLUTE.VMIN && v <= FLUTE.VMAX; }
  timeToNext(): number {
    const s = this.s, p = this.p;
    if (s[24] === 1) return 1e9;
    if (!p.dumps) return p.runFor - this.t;
    // a counted run: the next tip, or the end of what is sounding
    if (s[8] > 0 || s[9] > 0 || s[10] > 0 || s[11] > 0) return 0;
    if (p.supply <= 0) return 0;
    const i = s[14];
    return (p.charge - s[i]) / p.supply;
  }
  step(): void {
    const s = this.s, p = this.p;
    if (s[24] === 1) { this.steps++; return; }
    const n = p.tanks;
    // supply into the bucket the rocking tank leans to
    if (p.supply > 0 && (!p.dumps || s[19] < p.dumps)) { s[s[14]] += p.supply * DT; s[28] += p.supply * DT; }
    let anySound = false, anyFlow = false;
    for (let i = 0; i < n; i++) {
      // the bucket tips when its charge is reached, and throws the rocking tank over
      if (s[10 + i] <= 0 && s[i] >= p.charge && (!p.dumps || s[19] < p.dumps)) {
        s[10 + i] = s[i]; s[i] = 0; s[19] += 1;
        if (s[4 + i] > s[23]) s[23] = s[4 + i];
        if (n === 2) s[14] = 1 - i;
        this.emit('tip', i);
      }
      if (s[10 + i] > 0) {
        let dv = (p.charge / FLUTE.pour) * DT;
        if (dv > s[10 + i]) dv = s[10 + i];
        s[10 + i] -= dv; s[2 + i] += dv;
        if (s[2 + i] > FLUTE.funnel) { const over = s[2 + i] - FLUTE.funnel; s[2 + i] = FLUTE.funnel; if (s[15] === 0) this.emit('spill'); s[15] += over; }
      }
      // siphon
      const h = s[4 + i] / FLUTE.At;
      let qs = 0;
      if (s[6 + i] === 1) {
        qs = FLUTE.cs * this.aSi * Math.sqrt(2 * G * (h + FLUTE.drop));
        if (h <= FLUTE.mouth) { qs = 0; s[6 + i] = 0; this.emit('empty', i); }
      } else if (h > FLUTE.Hb) {
        qs = FLUTE.cs * this.aSi * Math.sqrt(2 * G * (h - FLUTE.Hb));
        if (h - FLUTE.Hb >= p.siphon / 2) { s[6 + i] = 1; this.emit('prime', i); }
      }
      // funnel into the tank, against the pressure of the air it drives through the flute
      let qf = 0;
      const covered = h > FLUTE.mouth || s[6 + i] === 1;
      if (s[2 + i] > 0 && h < FLUTE.lid) {
        const head = s[2 + i] / FLUTE.Af + FLUTE.L;
        const c2 = FLUTE.cd * this.aSp * FLUTE.cd * this.aSp * 2 * G;
        if (covered && qs === 0) {
          // closed form: qf^2 = c2 (head - k qf^2), k = rho_air / (2 rho g (cw aw)^2)
          const cwa = FLUTE.cw * this.aW;
          const k = RHO_AIR / (2 * RHO * G * cwa * cwa);
          qf = Math.sqrt((c2 * head) / (1 + c2 * k));
        } else {
          const pb = covered ? (RHO_AIR * s[8 + i] * s[8 + i]) / (2 * RHO * G) : 0;
          qf = head > pb ? Math.sqrt(c2 * (head - pb)) : 0;
        }
        if (qf * DT > s[2 + i]) qf = s[2 + i] / DT;
      }
      if (qs * DT > s[4 + i] + qf * DT) qs = s[4 + i] / DT + qf;
      s[2 + i] -= qf * DT;
      s[4 + i] += (qf - qs) * DT;
      s[27] += qs * DT;
      if (s[4 + i] < 0) { s[27] += s[4 + i]; s[4 + i] = 0; }
      // the flute
      const qa = covered ? qf - qs : 0;
      const v = qa > 0 ? qa / (FLUTE.cw * this.aW) : 0;
      const was = this.speaks(i);
      s[8 + i] = v;
      const now = this.speaks(i);
      if (v > FLUTE.VMAX) { if (s[20] === 0) this.emit('shriek', i); s[20] += DT; }
      if (now) {
        anySound = true;
        if (!was) { s[12 + i] = 0; if (s[18] < 0) s[18] = this.t; this.emit('note', i); }
        s[12 + i] += DT;
      } else if (was) {
        s[22] += 1;
        if (s[12 + i] < s[21]) s[21] = s[12 + i];
        if (s[12 + i] > s[26]) s[26] = s[12 + i];
        this.emit('rest', s[12 + i]);
      }
      if (qf > 0 || qs > 0 || s[10 + i] > 0) anyFlow = true;
    }
    // silences, counted from the first note
    if (s[18] >= 0) {
      if (anySound) s[17] = 0;
      else { s[17] += DT; if (s[17] > s[16] && (!p.dumps || s[19] < p.dumps || anyFlow)) s[16] = s[17]; }
    }
    this.steps++;
    if (p.dumps) {
      if (s[19] >= p.dumps && !anyFlow) { s[25] += DT; if (s[25] > 2) { s[24] = 1; this.emit('over'); } }
      else if (this.t > p.runFor) { s[24] = 1; this.emit('over'); }
    } else if (this.t >= p.runFor) { s[24] = 1; this.emit('over'); }
  }
}
