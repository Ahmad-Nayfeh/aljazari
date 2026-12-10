import { describe, expect, it } from 'vitest';
import { hashState } from '../src/sim/events.ts';
import { circleArea } from '../src/sim/hydraulics.ts';
import { FEAST, PEACOCK, PeacockSim, WORKSHOP, type PeacockParams } from '../src/sim/peacock.ts';

const base: PeacockParams = { vessel: WORKSHOP, bore: 0.006, float1: 0.06, float2: 0.24 };
const run = (p: Partial<PeacockParams>, T = 400): PeacockSim => {
  const s = new PeacockSim({ ...base, ...p });
  for (let i = 0; i < T * 120; i++) s.step();
  return s;
};
const at = (s: PeacockSim, kind: string): number => s.events.find((e) => e.kind === kind)?.t ?? -1;

describe('the peacock basin', () => {
  it('Q1 nothing leaves the beak until the body is full to the bend', () => {
    const s = new PeacockSim(base);
    // by hand: the body must gain (0.16 - 0.13) x 0.01 m2 = 0.3 L from the tail before anything can pass the bend
    while (s.t < 60) { s.step(); if (s.s[1] >= PEACOCK.hb) break; expect(s.s[5]).toBe(0); }
    expect((WORKSHOP.hu0 - s.s[0]) * WORKSHOP.AU * 1000).toBeCloseTo(0.3, 2);
    expect(s.t).toBeGreaterThan(5); expect(s.t).toBeLessThan(10);
  });
  it('Q2 once primed, the siphon empties the body down to its mouth, and water is conserved', () => {
    const s = run({});
    expect(at(s, 'pour')).toBeGreaterThan(0);
    expect(s.s[1]).toBeCloseTo(PEACOCK.inlet, 4);
    const total = WORKSHOP.hu0 * WORKSHOP.AU + WORKSHOP.h0 * WORKSHOP.AL;
    expect(s.s[0] * WORKSHOP.AU + s.s[1] * WORKSHOP.AL + s.s[3] + s.s[4]).toBeCloseTo(total, 9);
    // by hand: 1.2 L + 1.3 L - 0.05 L left under the mouth = 2.45 L, which stands 24.5 cm deep in the pedestal
    expect(s.pedestal).toBeCloseTo(0.245, 3);
  });
  it('Q3 the siphon runs at cdS a sqrt(2 g (h + drop))', () => {
    const s = new PeacockSim({ ...base, float1: 0, float2: 0 });
    while (s.s[2] === 0) s.step();
    for (let i = 0; i < 600; i++) s.step();
    const hand = PEACOCK.cdS * circleArea(0.006) * Math.sqrt(2 * 9.81 * (s.s[1] + PEACOCK.drop));
    expect(s.q / hand).toBeCloseTo(1, 2);
  });
  it('Q4 a narrow tube pours long, a wider one short; too wide a tube never primes and the peacock only weeps', () => {
    const d = (bore: number): number => run({ bore }).events.find((e) => e.kind === 'end')?.value ?? -1;
    expect(d(0.004)).toBeGreaterThan(d(0.005));
    expect(d(0.005)).toBeGreaterThan(105);
    expect(d(0.006)).toBeGreaterThan(75); expect(d(0.006)).toBeLessThan(105);
    expect(d(0.008)).toBeLessThan(75);
    const wide = run({ bore: 0.014 });
    expect(at(wide, 'pour')).toBe(-1); expect(at(wide, 'stuck')).toBeGreaterThan(0);
    expect(wide.s[1]).toBeCloseTo(PEACOCK.hb, 3); // the body stays full to the bend
  });
  it('Q5 a float lifts when the pedestal holds its height of water: a higher float, a later slave', () => {
    const soap = (f: number): number => run({ float1: f }).events.find((e) => e.kind === 'soap')?.value ?? -1;
    expect(soap(0.04)).toBeLessThan(15);
    expect(soap(0.06)).toBeGreaterThan(15); expect(soap(0.06)).toBeLessThan(25);
    expect(soap(0.08)).toBeGreaterThan(25);
    const s = run({});
    const lifted = s.events.find((e) => e.kind === 'towel')!.t, end = at(s, 'end');
    expect(lifted - end).toBeGreaterThan(-5); expect(lifted - end).toBeLessThan(12);
    expect(at(run({ float2: 0.22 }), 'towel') - end).toBeLessThan(-5);
    expect(at(run({ float2: 0.26 }), 'towel')).toBe(-1);
    expect(s.s[8]).toBe(1); expect(s.s[9]).toBe(1);
  });
  it('Q6 the larger peacock needs its own answers', () => {
    const s = run({ vessel: FEAST, bore: 0.008, float1: 0.07, float2: 0.23 });
    const d = s.events.find((e) => e.kind === 'end')!.value!, soap = s.events.find((e) => e.kind === 'soap')!.value!;
    expect(d).toBeGreaterThan(60); expect(d).toBeLessThan(90);
    expect(soap).toBeGreaterThan(15); expect(soap).toBeLessThan(25);
    const tv = at(s, 'towel') - at(s, 'end');
    expect(tv).toBeGreaterThan(-5); expect(tv).toBeLessThan(12);
    const old = run({ vessel: FEAST, bore: 0.006, float1: 0.06, float2: 0.24 });
    expect(old.events.find((e) => e.kind === 'end')!.value!).toBeGreaterThan(90);
  });
  it('Q7 the same inputs give the same state, bit for bit', () => {
    expect(hashState(run({}).s)).toBe(hashState(run({}).s));
  });
});
