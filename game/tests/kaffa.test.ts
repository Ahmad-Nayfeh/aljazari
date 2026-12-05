import { describe, expect, it } from 'vitest';
import { hashState } from '../src/sim/events.ts';
import { G } from '../src/sim/hydraulics.ts';
import { KAFFA, KaffaSim, SERVANT, tipVolume, waterInWedge } from '../src/sim/kaffa.ts';

const base = { tankArea: 0.024, tankDepth: 0.1, deadHead: 0.02, drip: 0.0024, pivot: 0.03, counter: 0 };
const run = (p: Partial<typeof base>, until: number): KaffaSim => { const s = new KaffaSim({ ...base, ...p }); while (s.t < until) s.step(); return s; };
const all = (s: KaffaSim, kind: string) => s.events.filter((e) => e.kind === kind);

describe('tipping bucket (I.2) and wine servant (II.10)', () => {
  it('K1 moment balance by hand: with the axle at 30 mm the vessel tips at 300 mL', () => {
    // water at level y in the wedge: V = w L y^2 / (2H); centroid x = L y / (3H)
    const V = 300e-6, y = KAFFA.H * Math.sqrt(V / (0.5 * KAFFA.L * KAFFA.H * KAFFA.w)), xw = (KAFFA.L * y) / (3 * KAFFA.H);
    const moment = KAFFA.mass * (KAFFA.comX - 0.03) + 1000 * V * (xw - 0.03);
    expect(Math.abs(moment)).toBeLessThan(2e-6); // kg m: balanced
    expect(tipVolume(0.03) * 1e6).toBeCloseTo(300, 0);
  });
  it('K2 the general (rotated, clipped) water routine agrees with the closed form at rest', () => {
    const o = new Float64Array(4);
    waterInWedge(200e-6, 0, 0.03, o);
    const y = KAFFA.H * Math.sqrt(200e-6 / 360e-6);
    expect(o[0] + KAFFA.pivotY).toBeCloseTo(y, 6);
    expect(o[1] + 0.03).toBeCloseTo((KAFFA.L * y) / (3 * KAFFA.H), 6);
  });
  it('K3 the simulated bucket tips at the closed-form charge, empties and falls back', () => {
    const s = run({}, 80);
    const tip = all(s, 'tip')[0], back = all(s, 'back')[0];
    expect(tip.value!).toBeGreaterThan(299.5);
    expect(tip.value!).toBeLessThan(301.5);
    expect(back.t - tip.t).toBeLessThan(1.5);
    expect(back.value!).toBeLessThan(5); // mL left behind
  });
  it('K4 moving the axle forward raises the charge; too far and it brims over without tipping', () => {
    const v = [26, 28, 30, 32].map((x) => tipVolume(x / 1000) * 1e6);
    expect(v[0]).toBeLessThan(v[1]); expect(v[1]).toBeLessThan(v[2]); expect(v[2]).toBeLessThan(v[3]);
    expect(tipVolume(0.034)).toBe(Infinity);
    const s = run({ pivot: 0.034 }, 100);
    expect(all(s, 'tip').length).toBe(0);
    expect(all(s, 'overflow').length).toBe(1);
  });
  it('K5 draining tank: the 1.0 mm drip gives the first tip at 7.5 min (within 10 s) and a longer second interval', () => {
    const s = run({ tankDepth: 0.08, drip: 0.001 }, 960);
    const tips = all(s, 'tip');
    expect(Math.abs(tips[0].t - 450)).toBeLessThan(10);
    const gap2 = tips[1].t - tips[0].t;
    expect(gap2).toBeGreaterThan(tips[0].t + 15);
    // hand estimate with constant Cd: t ~ sqrt(h0+hd) - sqrt(h1+hd); each charge lowers the tank by 300 mL / 240 cm2 = 12.5 mm
    const r = (Math.sqrt(0.0875) - Math.sqrt(0.075)) / (Math.sqrt(0.1) - Math.sqrt(0.0875));
    expect(gap2 / tips[0].t).toBeGreaterThan(r * 0.97);
    expect(gap2 / tips[0].t).toBeLessThan(r * 1.03);
  });
  it('K6 the hook lets go when the glass outweighs the counterweight: V = (m b / a - glass) / rho', () => {
    for (const m of [0.3, 0.5, 0.7]) {
      const s = run({ counter: m }, 100);
      const want = ((m * SERVANT.armCounter) / SERVANT.armGlass - SERVANT.glassMass) * 1000; // mL
      expect(all(s, 'release')[0].value!).toBeGreaterThan(want - 0.5);
      expect(all(s, 'release')[0].value!).toBeLessThan(want + 1.5);
    }
    expect(all(run({ counter: 0.9 }, 100), 'release').length).toBe(0);
  });
  it('K7 she rolls down the channel in sqrt(2 d / (g (slope - rolling)))', () => {
    const s = run({ counter: 0.7 }, 100);
    const want = Math.sqrt((2 * SERVANT.travel) / (G * (SERVANT.slope - SERVANT.rolling)));
    expect(all(s, 'out')[0].t - all(s, 'release')[0].t).toBeCloseTo(want, 1);
  });
  it('K8 no wine is created or lost: tank loss = bucket + trough + glass + spilt', () => {
    const s = run({ counter: 0.5 }, 120);
    const lost = (0.1 - s.s[0]) * 0.024;
    expect(s.s[1] + s.s[5] + s.s[6] + s.s[10]).toBeCloseTo(lost, 9);
  });
  it('K9 deterministic: two runs give the same state hash, equal to the recorded one', () => {
    const a = hashState(run({ counter: 0.7 }, 100).s), b = hashState(run({ counter: 0.7 }, 100).s);
    expect(a).toBe(b);
    expect(a).toMatchInlineSnapshot(`"f58a69b041511e24"`);
  });
  it('K10 four servings: the servant is pushed back after each glass; the commission design keeps every glass within 30 s and full', () => {
    const s = new KaffaSim({ tankArea: 0.024, tankDepth: 0.08, deadHead: 0.35, drip: 0.0007, pivot: 0.03, counter: 0.7, guests: 4 });
    while (s.served < 4 && s.t < 2400) s.step();
    const outs = s.events.filter((e) => e.kind === 'out');
    expect(outs.length).toBe(4);
    expect(s.events.filter((e) => e.kind === 'return').length).toBe(3);
    outs.forEach((e, i) => { expect(Math.abs(e.t - (i + 1) * 450)).toBeLessThan(30); expect(e.value).toBeGreaterThan(280); });
    // water is conserved: what left the tank is in the bucket, the trough, the glasses or on the floor
    const left = (0.08 - s.s[0]) * 0.024, glasses = outs.reduce((a, e) => a + (e.value ?? 0) * 1e-6, 0);
    expect(Math.abs(left - (s.s[1] + s.s[5] + glasses + s.s[10]))).toBeLessThan(2e-6);
    expect(s.s[10] * 1e6).toBeLessThan(60);
  });
});
