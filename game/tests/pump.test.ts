import { describe, expect, it } from 'vitest';
import { hashState } from '../src/sim/events.ts';
import { PI } from '../src/sim/detmath.ts';
import { circleArea } from '../src/sim/hydraulics.ts';
import { PUMP, PumpSim, amplitude, pistonX, type PumpParams } from '../src/sim/pump.ts';

const base: PumpParams = { hand: 1, stream: 0, gear: 2, crank: 0.08, lift: 10, suctionH: 1.5, cylinders: 2, sValve: 1, dValve: 1 };
const run = (p: Partial<PumpParams>, T: number): PumpSim => {
  const s = new PumpSim({ ...base, ...p });
  for (let i = 0; i < T * 120; i++) s.step();
  return s;
};
const kinds = (s: PumpSim): string[] => s.events.filter((e) => e.kind !== 'turn').map((e) => e.kind);

describe('the pump', () => {
  it('P1 the slot-rod: the piston travels a r / sqrt(L^2 - r^2) each way', () => {
    // by hand for r = 0.08: 0.3 x 0.08 / sqrt(0.36 - 0.0064) = 0.024 / 0.59464 = 0.04036 m
    expect(amplitude(0.08)).toBeCloseTo(0.04036, 5);
    let max = 0;
    for (let i = 0; i < 4000; i++) { const x = pistonX((2 * PI * i) / 4000, 0.08); if (x > max) max = x; }
    expect(max).toBeCloseTo(0.04036, 5);
  });
  it('P2 by hand, both cylinders: each turn sends up two swept volumes less the slip', () => {
    const s = run({}, 60);
    // by hand: swept = pi/4 x 0.25^2 x 2 x 0.04036 = 3.962 L; two cylinders, 5 % slip: 7.53 L a turn; 1 rad/s = 9.549 turns a minute: 71.9 L/min
    const perTurn = 2 * circleArea(PUMP.bore) * 2 * amplitude(0.08) * (1 - PUMP.slip);
    expect(perTurn * 1000).toBeCloseTo(7.53, 1);
    expect(s.rate).toBeCloseTo(71.9, 0);
    expect(s.fill).toBeCloseTo(1, 3);
    // the riser (10 m of 5 cm bore = 19.6 L) fills first: 19.6 / 7.53 turns = 2.6 turns = 16 s
    const top = s.events.find((e) => e.kind === 'top')!;
    expect(top.t).toBeGreaterThan(15); expect(top.t).toBeLessThan(17.5);
  });
  it('P3 one cylinder raises half as much as two', () => {
    expect(run({ cylinders: 1 }, 60).rate / run({}, 60).rate).toBeCloseTo(0.5, 2);
  });
  it('P4 the flaps: one way round the pump works; the three others fail each in its own way', () => {
    expect(kinds(run({}, 30))).toEqual(['top']);
    const dry = run({ sValve: -1 }, 30);
    expect(kinds(dry)).toEqual(['dry']); expect(dry.s[2]).toBe(0);
    const locked = run({ dValve: -1 }, 30);
    expect(kinds(locked)).toEqual(['locked']); expect(locked.s[5]).toBe(3);
    const back = run({ sValve: -1, dValve: -1 }, 30);
    expect(kinds(back)).toEqual(['bubbles']); expect(back.s[6]).toBe(0); expect(back.s[8]).toBeGreaterThan(0);
  });
  it('P5 no pump can draw water higher than the air can push it (about 10 m)', () => {
    const s = run({ suctionH: 10.5, hand: 2 }, 30);
    expect(s.s[2]).toBe(0); expect(s.fill).toBe(0);
    expect(run({ suctionH: 9, hand: 2 }, 30).fill).toBeCloseTo(1, 2);
  });
  it('P6 a dowel too far out drives the piston into the end of its cylinder', () => {
    const s = run({ hand: 0, stream: 1.2, crank: 0.12 }, 30);
    expect(amplitude(0.12)).toBeGreaterThan(PUMP.xMax);
    expect(s.s[5]).toBe(2);
  });
  it('P7 under the wheel: a weak stream stalls a low gear, and each stream has a best gear', () => {
    const out = (gear: number): PumpSim => run({ hand: 0, stream: 1.0, gear }, 300);
    expect(out(1.5).s[5]).toBe(1);
    expect(out(2).s[5]).toBe(1);
    const g3 = out(3).s[2], g4 = out(4).s[2], g6 = out(6).s[2];
    expect(g3).toBeGreaterThan(g4); expect(g4).toBeGreaterThan(g6);
    // the stalled wheel holds the column it could lift: thrust on the paddles balances the weight on the piston
    const st = out(1.5);
    expect(st.s[6]).toBeGreaterThan(3); expect(st.s[6]).toBeLessThan(10);
  });
  it('P8 energy: the water power delivered never exceeds what the paddles take from the stream', () => {
    const s = run({ hand: 0, stream: 1.2, gear: 2 }, 300);
    const lifted = 1000 * 9.81 * 10 * (s.rate / 60000); // W, at the last turn
    const u = 2 * s.s[1] * PUMP.wheelR, rel = 1.2 - u;
    const paddles = PUMP.K * rel * rel * u;
    expect(lifted).toBeGreaterThan(0);
    expect(lifted).toBeLessThan(paddles * 1.05);
  });
  it('P9 the same inputs give the same state, bit for bit', () => {
    const a = run({ hand: 0, stream: 1.2 }, 120), b = run({ hand: 0, stream: 1.2 }, 120);
    expect(hashState(a.s)).toBe(hashState(b.s));
  });
});
