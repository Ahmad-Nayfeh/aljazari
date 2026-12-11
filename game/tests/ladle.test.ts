import { describe, expect, it } from 'vitest';
import { hashState } from '../src/sim/events.ts';
import { LADLE, LadleSim, type LadleParams } from '../src/sim/ladle.ts';

const one: LadleParams = { teeth: 5, rungs: 20, nw: 24, lever: 2.5, ladles: 1, spacing: 90, rest: 60, pull: 300, runFor: 120 };
const run = (p: LadleParams): LadleSim => { const s = new LadleSim(p); while (s.s[24] === 0) s.step(); return s; };

describe('the ladle machines', () => {
  it('M1 a quarter-wheel of five teeth turns a lantern wheel of twenty rungs a quarter-turn: from 60 below to 30 above', () => {
    const s = new LadleSim(one);
    expect(s.sweep).toBe(90);
    let top = -9;
    while (s.t < s.turn) { s.step(); if (s.s[0] > top) top = s.s[0]; }
    expect((top * 180) / Math.PI).toBeCloseTo(30, 0);
  });
  it('M2 the pull asked of the animal: 16.2 kg at 1.6 m is 254 N m; over a 2.5 m lever at 80 % that is 127 N', () => {
    // (4 + 12.2) x 9.81 x 1.6 = 254.3 N m when the ladle is level; gearing 1 : 1 twice; 254.3 / (2.5 x 0.8) = 127 N
    expect(run(one).s[23]).toBeCloseTo(127, 0);
  });
  it('M3 one turn takes the animal one circuit: 2 pi x 2.5 m at 0.9 m/s = 17.5 s; a full ladle each turn is 42 L a minute', () => {
    const s = run(one);
    expect(s.turn).toBeCloseTo(17.45, 1);
    expect(s.rate).toBeCloseTo((12.2 * 60) / 17.45, 0);
  });
  it('M4 four teeth lift it only 12 degrees above the level, and about half the water runs out in time', () => {
    // above the level for 12/72 of a quarter-turn = 0.73 s; flow at 12 degrees = 0.6 x 60 cm2 x sqrt(2 g x 1.6 x 0.208) = 9.2 L/s,
    // two thirds of that on average while rising = 4.5 L, and about 1.9 L more in the quarter-second it takes to fall back to level
    const s = run({ ...one, teeth: 4 });
    const perTurn = (s.s[31] * 1000) / s.s[32];
    expect(perTurn).toBeGreaterThan(5.5); expect(perTurn).toBeLessThan(7);
    expect(run({ ...one, teeth: 3 }).s[21]).toBe(0); // 54 degrees: never reaches the level
    expect(run({ ...one, teeth: 6 }).s[25]).toBe(2); // 108 degrees: 48 above, it strikes the wheel
  });
  it('M5 a faster wheel on a short lever asks more than the animal has: 254.3 x 1.5 / (1.5 x 0.8) = 318 N', () => {
    const s = run({ ...one, nw: 36, lever: 1.5 });
    expect(s.s[25]).toBe(1);
    expect(run({ ...one, nw: 36, lever: 2 }).s[23]).toBeCloseTo(238, 0);
  });
  it('M6 two ladles only 60 degrees apart overlap: one is level (1) while the other starts (cos 60 = 0.5), 1.5 x 238 N', () => {
    const s = run({ ...one, nw: 36, lever: 2, ladles: 2, spacing: 60 });
    expect(s.s[25]).toBe(1);
    expect(s.s[23]).toBeGreaterThan(350); expect(s.s[23]).toBeLessThan(365);
  });
  it('M7 four ladles a quarter-turn apart: four times the water for the same greatest pull', () => {
    const a = run({ ...one, nw: 36, lever: 2 }), b = run({ ...one, nw: 36, lever: 2, ladles: 4 });
    expect(b.s[23]).toBeCloseTo(a.s[23], 2);
    expect(b.rate / a.rate).toBeGreaterThan(3.9); expect(b.rate / a.rate).toBeLessThan(4.05);
  });
  it('M8 water is conserved: lifted = delivered + fallen back + still in the air', () => {
    const s = run({ ...one, teeth: 4, ladles: 3 });
    let air = 0;
    for (let i = 0; i < 3; i++) if (s.s[12 + i] === 1 || s.s[i] > (-60 * Math.PI) / 180) air += s.s[8 + i];
    expect((s.s[21] + s.s[28] + air) / s.s[27]).toBeCloseTo(1, 9);
    expect(LADLE.cap).toBe(0.0122);
  });
  it('M9 the same run twice gives the same bits', () => {
    expect(hashState(run(one).s)).toBe(hashState(run(one).s));
  });
});
