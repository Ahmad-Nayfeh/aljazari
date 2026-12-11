import { describe, expect, it } from 'vitest';
import { hashState } from '../src/sim/events.ts';
import { CANDLE, CandleSim, DIRHAM, type CandleParams } from '../src/sim/candle.ts';

const his: CandleParams = { dia: 0.041, wick: 2, chamber: 0.02367, lead: 400 * DIRHAM, counter: 8 * DIRHAM, ball: 12 * DIRHAM, hours: 14 };
const run = (p: CandleParams): CandleSim => { const s = new CandleSim(p); while (s.s[13] === 0) s.step(); return s; };
const balls = (s: CandleSim): number[] => s.events.filter((e) => e.kind === 'ball').map((e) => e.t / 3600);

describe('the candle clock of the swordsman', () => {
  it('K1 the candle of the text: 160 dirhams in a span and a half, and an hour burns 2.37 cm', () => {
    // area of a 4.1 cm candle = 13.203 cm2; 16 marks of 2.367 cm = 37.87 cm; x 0.96 g/cm3 = 480 g = 160 dirhams
    const s = new CandleSim(his);
    expect(s.mass / DIRHAM).toBeCloseTo(160, 0);
    expect(s.len0).toBeGreaterThan(0.36); expect(s.len0).toBeLessThan(0.39); // "about a span and a half" of 25 cm
    // a 2-dirham wick: 10 dirhams = 30 g an hour; 30 / (0.96 x 13.203) = 2.367 cm
    while (s.t < 3601) s.step();
    expect(s.s[12] * 100).toBeCloseTo(2.367, 2);
  });
  it('K2 with chambers of that height every ball falls on its hour', () => {
    const s = run(his), b = balls(s);
    expect(b.length).toBe(14);
    for (let i = 0; i < 14; i++) expect(Math.abs(b[i] - (i + 1)) * 60).toBeLessThan(1);
    expect(s.s[7]).toBe(14); // and the swordsman trims the wick each time
  });
  it('K3 chambers of 2.6 cm: each hour is long by a tenth, less what the longer wick adds', () => {
    // burned in T hours from a fresh wick: r0 (T + 0.04 T^2), r0 = R / 1.04. For 2.6 / 2.367 of an hour's wax:
    // T + 0.04 T^2 = 1.04 x 1.0984 = 1.1423, T = 1.0944 h; fourteen of them = 15.32 h
    const b = balls(run({ ...his, chamber: 0.026 }));
    expect(b[0]).toBeCloseTo(1.0944, 2);
    expect(b[13]).toBeCloseTo(15.32, 1);
  });
  it('K4 the lead must outweigh candle, dish and friction: 160 + 20 + 25 dirhams', () => {
    // 180 dirhams: nothing moves until the candle has lost 25 dirhams, two and a half hours; the flame is 3 cm down long before
    const light = run({ ...his, lead: 180 * DIRHAM });
    expect(light.s[6]).toBe(1); expect(light.s[4]).toBe(0);
    expect(light.t / 3600).toBeGreaterThan(1.1); expect(light.t / 3600).toBeLessThan(1.3);
    // 200 dirhams: free after 5 dirhams have burned, half an hour, 1.18 cm down; then it keeps time
    const mid = run({ ...his, lead: 200 * DIRHAM });
    expect(mid.s[10] * 100).toBeGreaterThan(1.1); expect(mid.s[10] * 100).toBeLessThan(1.3);
    expect(mid.s[4]).toBe(14);
    // 220 dirhams rises from the first moment
    expect(run({ ...his, lead: 220 * DIRHAM }).s[10] * 1000).toBeLessThan(0.1);
  });
  it('K5 a counterweight the ball cannot lift: the wick is never trimmed and the night is over in about eleven hours', () => {
    // untrimmed, the wick grows 1 cm an hour up to 5 cm: length burned = 2.276 (t + 0.04 t^2) cm for five hours = 13.66 cm,
    // then 2.276 x 1.4 = 3.186 cm an hour; 14 x 2.367 = 33.14 cm at 5 + 19.48 / 3.186 = 11.1 h
    const s = run({ ...his, counter: 24 * DIRHAM }), b = balls(s);
    expect(s.s[7]).toBe(0);
    expect(b[13]).toBeGreaterThan(10.9); expect(b[13]).toBeLessThan(11.3);
  });
  it('K6 the sword: too light a counterweight lays it on the wick, too heavy and the stroke fails', () => {
    expect(run({ ...his, counter: 4 * DIRHAM }).s[6]).toBe(2); // lighter than hand and sword (5 dirhams)
    expect(new CandleSim({ ...his, counter: 12 * DIRHAM }).cuts).toBe(true); // 12 - (12 - 5) = 5 >= 4
    const weak = new CandleSim({ ...his, counter: 16 * DIRHAM }); // 12 - 11 = 1: it moves but does not cut
    expect(weak.moves).toBe(true); expect(weak.cuts).toBe(false);
    expect(new CandleSim({ ...his, counter: 24 * DIRHAM }).moves).toBe(false);
    expect(new CandleSim({ ...his, ball: 6 * DIRHAM }).cuts).toBe(false); // a 6-dirham ball: 6 - 3 = 3 < 4
  });
  it('K7 a smaller candle: 3 cm thick with a 1-dirham wick burns 2.21 cm an hour and uses 80 dirhams of wax', () => {
    // 15 g / (0.96 x 7.0686 cm2) = 2.2105 cm; sixteen marks of 2.2 cm = 35.2 cm = 238.9 g = 79.6 dirhams
    const p = { ...his, dia: 0.03, wick: 1, chamber: 0.022, lead: 250 * DIRHAM };
    const s = run(p);
    expect(new CandleSim(p).mass / DIRHAM).toBeCloseTo(79.6, 0);
    expect(s.s[4]).toBe(14);
    expect(Math.abs(s.s[8]) / 60).toBeLessThan(6); // the last ball is about four minutes early
  });
  it('K8 wax is conserved: burned + left = what the candle weighed', () => {
    const s = run(his);
    expect((s.s[11] + s.mass) / (CANDLE.rho * s.area * s.len0)).toBeCloseTo(1, 9);
  });
  it('K9 the same night twice gives the same bits', () => {
    expect(hashState(run(his).s)).toBe(hashState(run(his).s));
  });
});
