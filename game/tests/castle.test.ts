import { describe, expect, it } from 'vitest';
import { hashState } from '../src/sim/events.ts';
import { CASTLE, CastleSim, type CastleParams } from '../src/sim/castle.ts';

const base: CastleParams = { valve: true, onyx: 0.0017, r: 0.09, top: CASTLE.top, angDay: 0, angNight: -1, dayHours: 14.5 };
const run = (p: Partial<CastleParams>): CastleSim => { const s = new CastleSim({ ...base, ...p }); while (s.s[3] < 3) s.step(); return s; };

describe('the castle clock: reservoir, float chamber and flow regulator', () => {
  it('C1 with the pointer at Cancer, ten kayl leave in one equal hour', () => {
    // by hand: a = pi/4 x 1.7^2 = 2.2698 mm2; v = sqrt(2 x 9.81 x 0.135) = 1.6275 m/s; Re = 0.613 x 1.6275 x 0.0017 / 1e-6 = 1700,
    // Cd = 0.613; Q = 0.613 x 2.2698e-6 x 1.6275 = 2.265e-6 m3/s = 8.15 litres an hour = 10.0 kayl of 0.816 litre
    const s = new CastleSim(base);
    for (let i = 0; i < 3600 * 120; i++) s.step();
    expect(s.s[8] / CASTLE.kayl).toBeCloseTo(10, 1);
    expect((0.613 * 2.2698e-6 * 1.6275 * 3600) / CASTLE.kayl).toBeCloseTo(10, 1);
  });
  it('C2 the twelve doors of the longest day open at equal intervals and the last at 14 h 30 min', () => {
    const s = run({});
    expect(Math.abs(s.s[4] - 14.5 * 3600)).toBeLessThan(120);
    expect(s.s[6]).toBeLessThan(60);
    expect(s.events.filter((e) => e.kind === 'door').length).toBe(12);
    expect(s.s[8]).toBeCloseTo(CASTLE.charge, 6); // all the water went through the chamber
  });
  it('C3 the float valve holds the chamber within a third of a millimetre while the reservoir falls six spans', () => {
    const s = new CastleSim(base);
    let low = 0;
    while (s.s[3] < 3) { s.step(); if (s.s[1] < low) low = s.s[1]; }
    expect(low).toBeGreaterThan(-0.0003);
    expect(low).toBeLessThan(0);
    expect(s.s[0]).toBe(0);
  });
  it('C4 without the chamber the first twelfth runs out about 2.6 times as fast as the last', () => {
    // t for a fall from h1 to h2 goes as sqrt(h1 + e) - sqrt(h2 + e), e = 0.05 + 0.135:
    // first twelfth sqrt(1.685) - sqrt(1.560) = 0.04908; last sqrt(0.310) - sqrt(0.185) = 0.12666; ratio 2.58
    const s = run({ valve: false, onyx: 0.0011 });
    const d = s.events.filter((e) => e.kind === 'door').map((e) => e.t);
    expect(d.length).toBe(12);
    expect((d[11] - d[10]) / d[0]).toBeCloseTo(2.58, 1);
    expect(s.s[6]).toBeGreaterThan(3600);
  });
  it('C5 turned to Capricorn the same water lasts the night of 9 1/2 hours: sqrt(31.5 / 13.5) = 1.528 = 14.5 / 9.5', () => {
    expect(Math.sqrt(31.5 / 13.5)).toBeCloseTo(14.5 / 9.5, 2);
    const s = run({ angNight: 180 });
    expect(s.s[9]).toBe(12);
    expect(Math.abs(s.s[5] - 24 * 3600)).toBeLessThan(180);
    expect(s.s[7]).toBeLessThan(180);
  });
  it('C6 the equal division of the semicircle is wrong: at the first of Taurus the mark belongs near 48 degrees, not 60', () => {
    // day 13 h 9 min: head wanted 13.5 x (14.5 / 13.15)^2 = 16.41 cm; cos(theta) = (22.5 - 16.41) / 9 = 0.676; theta = 47.5 degrees
    const good = run({ angDay: 48, dayHours: 13.15 }), old = run({ angDay: 60, dayHours: 13.15 });
    expect(good.s[6]).toBeLessThan(120);
    expect(13.15 * 3600 - old.s[4]).toBeGreaterThan(30 * 60);
  });
  it('C7 a longer longest day wants the onyx farther from the centre: r = top ((L / (24 - L))^2 - 1) / 2', () => {
    expect((0.135 * ((14.5 / 9.5) ** 2 - 1)) / 2).toBeCloseTo(0.09, 3);
    expect((0.126 * ((15 / 9) ** 2 - 1)) / 2).toBeCloseTo(0.112, 3);
    const s = run({ top: 0.126, r: 0.112, angNight: 180, dayHours: 15 });
    expect(s.s[6]).toBeLessThan(180); expect(s.s[7]).toBeLessThan(240);
    const near = run({ top: 0.126, r: 0.089, angNight: 180, dayHours: 15 });
    expect(near.s[5] - 24 * 3600).toBeGreaterThan(30 * 60); // too near the centre: the night's water outlasts the night
  });
  it('C8 the same run twice gives the same bits', () => {
    const a = run({ angNight: 180 }), b = run({ angNight: 180 });
    expect(hashState(a.s)).toBe(hashState(b.s));
    expect(a.steps).toBe(b.steps);
  });
});
