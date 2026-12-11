import { describe, expect, it } from 'vitest';
import { hashState } from '../src/sim/events.ts';
import { PITCHER, PitcherSim, across, sealDia, type PitcherParams } from '../src/sim/pitcher.ts';

const base: PitcherParams = { gap: 2, hot: 90, cold: 8, lug: 2, weight: 1, holeD: 2, holesH: 5, holesC: 5, fill: 0, meal: 0, serve: 0 };
const run = (p: PitcherParams): PitcherSim => { const s = new PitcherSim(p); while (s.s[24] === 0) s.step(); return s; };

describe('the pitcher of hot, cold and mixed water', () => {
  it('P1 one plate: 100 W/m2 K over 0.02 m2 is 2 W/K; two plates a finger (2 cm) apart: 0.0257 W/K', () => {
    // one plate: 1 / (1/200 + 1/200) = 100 W/m2 K. Two: 1 / (0.01 + 0.02 / 0.026) = 1.283 W/m2 K
    expect(across(0)).toBeCloseTo(2, 6);
    expect(across(2)).toBeCloseTo(0.02567, 4);
  });
  it('P2 with one plate the difference between the chambers falls to 1/e in 584 s', () => {
    // each chamber 0.6 kg x 4186 = 2511.6 J/K. d(Th - Tc)/dt = -(2 x 2 + 0.3) / 2511.6 x (Th - Tc): time constant 584.1 s
    const s = new PitcherSim({ ...base, gap: 0, meal: 584.1 });
    while (s.s[24] === 0) s.step();
    expect((s.s[3] - s.s[2]) / 82).toBeCloseTo(0.3679, 3);
  });
  it('P3 the mean of the two drifts to the room: from 49 to 44.4 degrees in half an hour, whatever the partition', () => {
    // d(mean - 25)/dt = -(0.3 / 2511.6)(mean - 25): 24 x exp(-1800 x 0.3 / 2511.6) = 19.36
    for (const gap of [0, 2]) { const s = run({ ...base, gap, meal: 1800 }); expect((s.s[2] + s.s[3]) / 2).toBeCloseTo(44.36, 1); }
  });
  it('P4 heat is conserved: what the water lost went to the room; what the hot lost beyond that, the cold gained', () => {
    const s = run({ ...base, gap: 0.5, meal: 1800 });
    const c = 0.6 * PITCHER.CW;
    expect(c * (90 - s.s[3]) + c * (8 - s.s[2])).toBeCloseTo(s.s[34], 3);
    // the cold chamber: gained across the partition, and from the room (it is below 25)
    expect(s.s[33]).toBeGreaterThan(0);
    expect(c * (s.s[2] - 8)).toBeGreaterThan(s.s[33]);
  });
  it('P5 the float: 4 g + 3 g of weight + 1.5 g of friction on 5.31 cm2 sits 1.60 cm deep; the click comes at 584 mL, 19.5 s', () => {
    // disc's edge must reach 4 + 1 + 0.6 = 5.6 cm; lug 2 cm, float 2.5 cm high, draft 1.60: water at 5.6 - 2 - 2.5 + 1.6 = 2.70 cm in
    // the funnel. 552 + 12 x 2.70 = 584.4 mL at 30 mL/s
    const s = run({ ...base, fill: 1 });
    expect(s.needs * 100).toBeCloseTo(1.601, 2);
    expect(s.s[28]).toBeCloseTo(19.48, 1);
    expect(s.s[0] * 1e6).toBeCloseTo(584.4, 0);
    expect(s.s[1] * 1e6).toBeCloseTo(600, 0);
    expect(s.s[27]).toBe(0);
    expect(s.s[3]).toBeGreaterThan(89.5);
  });
  it('P6 four dirhams on the edge ask a draft of 3.3 cm from a float 2.5 cm high: it drowns and all the cold water ends in both chambers', () => {
    const s = run({ ...base, fill: 1, weight: 4 });
    expect(s.needs * 100).toBeCloseTo(3.296, 2);
    expect(s.s[25]).toBe(1);
    expect(s.s[27] * 1e6).toBeCloseTo(600, 0);
    expect(s.s[3]).toBeCloseTo(8, 0);
  });
  it('P7 a lug of 1.5 cm cannot raise the edge 1.6 cm before the cross-piece stops the float; one of 4 cm holds it up from the start', () => {
    expect(run({ ...base, fill: 1, lug: 1.5 }).s[25]).toBe(2);
    expect(run({ ...base, fill: 1, lug: 4 }).s[25]).toBe(3);
    expect(run({ ...base, fill: 1, weight: 0.25 }).s[25]).toBe(4);
  });
  it('P8 five holes of 2 mm under 5 cm give 9.33 mL/s a chamber: 300 mL of mixed water in 16.1 s, at the mean of the two', () => {
    // 5 x 0.6 x pi x (1 mm)^2 x sqrt(2 x 9.81 x 0.05) = 9.33 mL/s
    const s = run({ ...base, hot: 70, cold: 10, serve: 1 });
    expect(s.s[20]).toBeCloseTo(300 / 18.67, 0);
    expect(s.temp(0)).toBeCloseTo(40, 0);
    expect(s.temp(1)).toBeGreaterThan(69);
    expect(s.temp(2)).toBeLessThan(11);
  });
  it('P9 a finger on both holes: each chamber gives only what stretches its air, about 1.6 mL from 320 mL of air', () => {
    // each chamber has given 300 mL by then: air 320 mL x (1000 x 9.81 x 0.05 / 101325) = 1.55 mL
    const s = run({ ...base, hot: 70, cold: 10, serve: 1 });
    expect(s.s[15] * 1e6).toBeCloseTo(3.1, 0);
  });
  it('P10 surface tension seals a group of five holes up to 2.85 mm; at 4 mm the closed chamber leaks and the hot pour is 54 degrees', () => {
    // 4 x 0.07 / (1000 x 9.81 x 0.01) = 2.854 mm. Leak 0.35: (70 + 0.35 x 10) / 1.35 = 54.4
    expect(sealDia(5) * 1000).toBeCloseTo(2.854, 2);
    const s = run({ ...base, hot: 70, cold: 10, holeD: 4, serve: 1 });
    expect(s.temp(1)).toBeCloseTo(54.4, 0);
    expect(s.s[15] * 1e6).toBeGreaterThan(100);
  });
  it('P11 water is conserved through filling, the meal and the pouring; the same run twice gives the same bits', () => {
    const p = { ...base, fill: 1, meal: 600, serve: 1 };
    const a = run(p), b = run(p);
    expect((a.s[0] + a.s[1] + a.s[12] + a.s[13] + a.s[14] + a.s[15]) * 1e6).toBeCloseTo(584.4 + 600, 0);
    expect(hashState(a.s)).toBe(hashState(b.s));
  });
});
