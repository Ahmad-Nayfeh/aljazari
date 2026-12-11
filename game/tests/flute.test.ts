import { describe, expect, it } from 'vitest';
import { hashState } from '../src/sim/events.ts';
import { FLUTE, FluteSim, type FluteParams } from '../src/sim/flute.ts';

const one: FluteParams = { tanks: 1, supply: 0, prefill: true, charge: 0.002, spout: 0.010, windway: 0.003, siphon: 0.012, runFor: 120, dumps: 1 };
const pair: FluteParams = { tanks: 2, supply: 80e-6, charge: 0.0022, spout: 0.010, windway: 0.003, siphon: 0.012, runFor: 240 };
const run = (p: FluteParams): { s: FluteSim; vmax: number } => { const s = new FluteSim(p); let vmax = 0; while (s.s[24] === 0) { s.step(); if (s.s[8] > vmax) vmax = s.s[8]; } return { s, vmax }; };

describe('the perpetual flute with two tipping buckets', () => {
  it('F1 one charge of two litres plays for about as long as the funnel takes to empty against the air', () => {
    // by hand: cd a = 0.6 x 78.54 mm2 = 4.712e-5; cw aw = 0.7 x 7.069 mm2 = 4.948e-6; k = 1.2 / (2 x 1000 x 9.81 x (4.948e-6)^2) = 2.498e6;
    // c2 = (4.712e-5)^2 x 19.62 = 4.357e-8; the air costs a factor sqrt(1 + c2 k) = 1.053; funnel 6.67 cm deep over a 10 cm spout:
    // t = 2 Af (sqrt(0.1667) - sqrt(0.1)) x 1.053 / (4.712e-5 x 4.429) = 27.9 s
    const hand = (2 * FLUTE.Af * (Math.sqrt(0.002 / FLUTE.Af + FLUTE.L) - Math.sqrt(FLUTE.L)) * Math.sqrt(1 + 4.357e-8 * 2.498e6)) / (4.712e-5 * Math.sqrt(2 * 9.81));
    expect(hand).toBeCloseTo(27.9, 0);
    const { s } = run(one);
    expect(s.t - 2).toBeGreaterThan(hand - 0.5); // the run stops two seconds after the last water has gone
    expect(s.t - 2).toBeLessThan(hand + 1.5); // the bucket takes a second and a half to pour
    expect(s.s[26]).toBeGreaterThan(25); expect(s.s[26]).toBeLessThan(28);
  });
  it('F2 the air leaves as fast as the water enters: 81 mL/s through a 3 mm windway is 16 m/s', () => {
    // qf = 4.712e-5 / 1.053 x sqrt(19.62 x 0.1667) = 8.09e-5 m3/s; v = 8.09e-5 / 4.948e-6 = 16.4 m/s
    const { vmax } = run(one);
    expect(vmax).toBeGreaterThan(15.5); expect(vmax).toBeLessThan(16.5);
  });
  it('F3 a narrow windway overblows and a wide one never speaks', () => {
    const narrow = run({ ...one, windway: 0.002 }), wide = run({ ...one, windway: 0.006 });
    expect(narrow.vmax).toBeGreaterThan(FLUTE.VMAX); expect(narrow.s.s[20]).toBeGreaterThan(5);
    expect(wide.vmax).toBeLessThan(FLUTE.VMIN); expect(wide.s.s[22]).toBe(0);
  });
  it('F4 two litres only fill the tank to the bend: the siphon needs a charge that passes it', () => {
    const flat = run({ ...one }), over = run({ ...one, charge: 0.0022 });
    expect(flat.s.events.some((e) => e.kind === 'prime')).toBe(false);
    expect(flat.s.s[4]).toBeGreaterThan(0.00195); // the tank is left full
    expect(over.s.events.some((e) => e.kind === 'prime')).toBe(true);
    expect(over.s.s[4] / FLUTE.At).toBeLessThan(FLUTE.mouth + 0.001); // emptied to the siphon's mouth
  });
  it('F5 a 12 mm siphon empties the tank in about 17 s', () => {
    // t = 2 At (sqrt(h0 + drop) - sqrt(mouth + drop)) / (cs as sqrt(2g)), h0 = 0.22: 0.02 x (0.5657 - 0.3317) / (0.55 x 1.131e-4 x 4.429) = 17.0 s
    const { s } = run({ ...one, charge: 0.0022 });
    const a = s.events.find((e) => e.kind === 'prime')!.t, b = s.events.find((e) => e.kind === 'empty')!.t;
    expect(b - a).toBeGreaterThan(14); expect(b - a).toBeLessThan(20);
  });
  it('F6 water is conserved: supplied = buckets + funnels + tanks + run out + spilled', () => {
    const { s } = run(pair);
    const st = s.s;
    const held = st[0] + st[1] + st[2] + st[3] + st[4] + st[5] + st[10] + st[11];
    expect((held + st[27] + st[15]) / st[28]).toBeCloseTo(1, 9);
  });
  it('F7 with a supply that fills a bucket in the length of a phrase the two flutes take turns without a gap', () => {
    // 2.2 L at 80 mL/s: a bucket every 27.5 s; a phrase lasts 27 s
    const { s } = run(pair);
    expect(s.s[16]).toBeLessThan(2);
    const notes = s.events.filter((e) => e.kind === 'note').map((e) => e.value);
    expect(notes.length).toBeGreaterThan(6);
    for (let i = 1; i < notes.length; i++) expect(notes[i]).not.toBe(notes[i - 1]);
    expect(s.s[23]).toBeLessThan(0.0002); // each tank was empty when its turn came again
  });
  it('F8 a slower supply leaves silences; a faster one finds the tank still full', () => {
    const slow = run({ ...pair, supply: 50e-6 }), fast = run({ ...pair, supply: 110e-6 });
    expect(slow.s.s[16]).toBeGreaterThan(10); // 44 s to fill, 27 s of music
    expect(fast.s.s[23]).toBeGreaterThan(0.001);
    expect(fast.s.s[16]).toBeGreaterThan(5);
  });
  it('F9 the same run twice gives the same bits', () => {
    expect(hashState(run(pair).s.s)).toBe(hashState(run(pair).s.s));
  });
});
