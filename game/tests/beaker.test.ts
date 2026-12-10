import { describe, expect, it } from 'vitest';
import { hashState } from '../src/sim/events.ts';
import { BEAKER, BeakerSim, diameterAt, type BeakerParams } from '../src/sim/beaker.ts';

const cyl: BeakerParams = { H: 0.5, dTop: 0.5, dMid: 0.5, dBot: 0.5, onyx: 0.0014, pulley: 0.16 };
const shaped: BeakerParams = { ...cyl, dMid: 0.43, dBot: 0.25, onyx: 0.0011135 };
const run = (p: BeakerParams): BeakerSim => {
  const s = new BeakerSim(p);
  while (s.s[3] < 0 && s.t < 40 * 3600) s.step();
  for (let i = 0; i < 240; i++) s.step();
  return s;
};
const uneven = (s: BeakerSim): number => (s.s[4] - s.s[5]) / ((s.p.H - s.s[1]) / s.s[2]);

describe('the beaker clock', () => {
  it('B1 a straight-sided vessel empties in (2 A / cd a sqrt(2g)) (sqrt(H + e) - sqrt(e))', () => {
    const s = run(cyl);
    // by hand: A = 0.19635 m2, a = 1.5394e-6 m2, cd 0.605: 2 x 0.19635 / (0.605 x 1.5394e-6 x 4.4294) = 95190;
    // sqrt(0.533) - sqrt(0.033) = 0.73007 - 0.18166 = 0.54841; 95190 x 0.54841 = 52203 s = 14 h 30 min
    const hand = ((2 * 0.19635) / (BEAKER.cd * 1.5394e-6 * Math.sqrt(2 * 9.81))) * (Math.sqrt(0.5 + BEAKER.spout) - Math.sqrt(BEAKER.spout));
    expect(hand / 3600).toBeCloseTo(14.5, 1);
    expect(s.s[3] / hand).toBeCloseTo(1, 3);
    expect(s.s[6] * 1000).toBeCloseTo(98.17, 1); // all the water has gone to the base
  });
  it('B2 its hours are far from equal: the first hour falls about three times as far as the last', () => {
    const s = run(cyl);
    expect(s.s[4] / s.s[5]).toBeGreaterThan(2.5);
    expect(uneven(s)).toBeGreaterThan(0.5);
  });
  it('B3 twice the bore area, half the time', () => {
    const a = run(cyl), b = run({ ...cyl, onyx: 0.0014 * Math.sqrt(2) });
    expect(a.s[3] / b.s[3]).toBeCloseTo(2, 2);
  });
  it('B4 the fourth-root beaker falls by equal steps; the text\'s proportions (floor half the mouth) fit it', () => {
    // d^4 linear in h with d(0)^4 / d(H)^4 = e / (H + e): 0.033 / 0.533 = 0.0619, fourth root 0.4988: floor = half the mouth
    expect(Math.sqrt(Math.sqrt(BEAKER.spout / (0.5 + BEAKER.spout)))).toBeCloseTo(0.5, 2);
    expect(diameterAt(shaped, 0)).toBeCloseTo(0.25, 9); expect(diameterAt(shaped, 0.25)).toBeCloseTo(0.43, 9); expect(diameterAt(shaped, 0.5)).toBeCloseTo(0.5, 9);
    const s = run(shaped);
    expect(uneven(s)).toBeLessThan(0.03);
    expect(Math.abs(s.s[3] - 14.5 * 3600)).toBeLessThan(300);
    for (const [b, m] of [[0.5, 0.5], [0.32, 0.43], [0.25, 0.46], [0.18, 0.43], [0.25, 0.38]]) expect(uneven(run({ ...shaped, dBot: b, dMid: m }))).toBeGreaterThan(0.06);
  });
  it('B5 the pen goes once round when the pulley\'s circumference equals the float\'s fall', () => {
    expect(run(shaped).pen).toBeCloseTo(0.5 / (Math.PI * 0.16), 6); // 0.995 of a turn
    expect(run({ ...shaped, pulley: 0.14 }).pen).toBeGreaterThan(1.03);
    expect(run({ ...shaped, pulley: 0.18 }).pen).toBeLessThan(0.97);
  });
  it('B6 the smaller travelling beaker has its own answer', () => {
    const s = run({ H: 0.44, dTop: 0.37, dMid: 0.32, dBot: 0.19, onyx: 0.0008, pulley: 0.14 });
    expect(uneven(s)).toBeLessThan(0.06);
    expect(Math.abs(s.s[3] - 14.5 * 3600)).toBeLessThan(600);
    expect(Math.abs(s.pen - 1)).toBeLessThan(0.03);
  });
  it('B7 the same inputs give the same state, bit for bit', () => {
    expect(hashState(run(shaped).s)).toBe(hashState(run(shaped).s));
  });
});
