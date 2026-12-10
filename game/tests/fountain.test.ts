import { describe, expect, it } from 'vitest';
import { hashState } from '../src/sim/events.ts';
import { FOUNT, FountainSim, landing, steadyHead } from '../src/sim/fountain.ts';
import { G, circleArea } from '../src/sim/hydraulics.ts';

const base = { supply: 0.25e-3, nozzle: 0.008, holes: 0.0035, tank: 0.01, bleed: 0.001 };
const run = (p: Partial<typeof base> & { only?: number; bucketStart?: number }, until: (s: FountainSim) => boolean, max = 20000): FountainSim => {
  const s = new FountainSim({ ...base, ...p });
  while (!until(s) && s.t < max) s.step();
  return s;
};

describe('fountain of the two buckets', () => {
  it('F1 the standing head settles where the nozzle passes the supply: z = (Q / cd a)^2 / 2g', () => {
    const s = run({ only: 1 }, (x) => x.t > 1500);
    const hand = steadyHead(base.supply, circleArea(0.008));
    expect(hand).toBeCloseTo(1.556, 2); // by hand: v = 2.5e-4 / (0.9 x 5.027e-5) = 5.526 m/s; v^2 / 19.62 = 1.556 m
    expect(Math.abs(s.s[0] - hand)).toBeLessThan(0.005);
    expect(s.rise).toBeCloseTo(FOUNT.eff * hand, 2);
  });
  it('F2 a narrower nozzle stands higher until the compartment runs over; a wider one leaves the water in the pipe', () => {
    const narrow = run({ only: 1, nozzle: 0.007 }, (x) => x.t > 600);
    expect(narrow.s[0]).toBeCloseTo(FOUNT.H + FOUNT.depth, 6);
    expect(narrow.s[7]).toBeGreaterThan(0);
    const wide = run({ only: 1, nozzle: 0.010 }, (x) => x.t > 300);
    expect(wide.s[0]).toBeLessThan(FOUNT.H);
    expect(wide.s[7]).toBe(0);
  });
  it('F3 where a curved jet lands: ballistic flight from 15 degrees off the vertical, 1.5 m above the pool', () => {
    // by hand for z = 1.18 m: v = sqrt(0.85 x 19.62 x 1.18) = 4.436; vx = 1.148, vy = 4.285;
    // t = (4.285 + sqrt(18.36 + 29.43)) / 9.81 = 1.1415 s; x = 1.311 m
    expect(landing(1.18)).toBeCloseTo(1.311, 2);
    expect(landing(0)).toBe(0);
    const s = run({ only: -1 }, (x) => x.t > 300);
    expect(Math.abs(s.reach - landing(steadyHead(base.supply, 6 * circleArea(0.0035))))).toBeLessThan(0.01);
  });
  it('F4 water is conserved: supply = out of both shapes + standing water + buckets + waste', () => {
    const s = new FountainSim({ ...base, bucketStart: 0.9 });
    let out = 0;
    const aPipe = (Math.PI * FOUNT.pipe * FOUNT.pipe) / 4;
    while (s.t < 900) { s.step(); out += (s.q1 + s.q6) / 120; }
    const stored = [s.s[0], s.s[1]].reduce((a, z) => a + (z < FOUNT.H ? z * aPipe : FOUNT.H * aPipe + (z - FOUNT.H) * base.tank), 0);
    const inBuckets = s.s[3] + s.s[4];
    // the bucket that emptied gave its two litres to a compartment; the head start is water we did not supply
    const supplied = base.supply * s.t + 0.9 * FOUNT.bucket;
    const dumped = s.events.filter((e) => e.kind === 'tip').length;
    expect(dumped).toBe(1);
    expect(Math.abs(supplied - (out + stored + inBuckets + s.s[7]))).toBeLessThan(5e-6);
  });
  it('F5 the hour: two litres through the onyx under the funnel head; the second hour equals the first', () => {
    const s = run({}, (x) => x.events.filter((e) => e.kind === 'switch').length >= 2, 9000);
    const tips = s.events.filter((e) => e.kind === 'tip').map((e) => e.t);
    expect(Math.abs(tips[0] - FOUNT.bucket / s.qBleed)).toBeLessThan(0.02);
    // funnel head by hand: v = 2.5e-4 / (0.6 x 3.664e-4) = 1.137 m/s; h = 0.0659 m
    expect(s.hFunnel).toBeCloseTo(0.0659, 3);
    expect(Math.abs(tips[0] - 3600)).toBeLessThan(60);
    expect(Math.abs(tips[1] - tips[0] - (tips[0] + FOUNT.tKick))).toBeLessThan(0.05);
    expect(s.events.filter((e) => e.kind === 'switch').map((e) => e.value)).toEqual([-1, 1]);
  });
  it('F6 the changeover: a small compartment runs over when the bucket empties into it; a large one keeps the old shape alive', () => {
    const die = (tank: number): { d: number; w: number } => { const s = run({ tank, bucketStart: 0.85 }, (x) => x.events.some((e) => e.kind === 'died')); return { d: s.events.find((e) => e.kind === 'died')!.value!, w: s.s[7] }; };
    const small = die(0.0049), right = die(0.01), big = die(0.04);
    expect(small.w).toBeGreaterThan(0);
    expect(right.w).toBe(0);
    expect(right.d).toBeLessThan(30);
    expect(big.d).toBeGreaterThan(40);
    // by hand for the right one: 2 l from the bucket + 1.05 l in the pipe + 2.6 l in the compartment, leaving at about 0.22 l/s
    expect(right.d).toBeGreaterThan(20);
  });
  it('F7 deterministic', () => {
    const h = (): string => hashState(run({ bucketStart: 0.85 }, (x) => x.t > 700).s);
    expect(h()).toBe(h());
    expect(h()).toMatchInlineSnapshot(`"1e6bf90d9803cd36"`);
  });
});
void G;
