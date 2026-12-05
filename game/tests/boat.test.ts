import { describe, expect, it } from 'vitest';
import { BoatSim, SAILOR } from '../src/sim/boat.ts';
import { DT, hashState } from '../src/sim/events.ts';
import { G, RHO, circleArea, orificeFlow } from '../src/sim/hydraulics.ts';
import { BOAT_HULL } from '../src/levels/boatLevels.ts';

const hull = BOAT_HULL;
function sinkTime(over: object): number {
  const b = new BoatSim({ ...hull, hole: 0.001, tubDepth: 0.13, wet: true, ...over });
  b.launch();
  const e = b.runUntil('founder', 5e6);
  return e ? e.t : NaN;
}

describe('whistling boat (VI.5)', () => {
  it('V5-type closed form with constant Cd: T = (A H - m/rho) / (Cd a sqrt(2 g m / (rho A)))', () => {
    const A = hull.length * hull.width;
    const expected = (A * hull.side - hull.mass / RHO) / (0.61 * circleArea(0.001) * Math.sqrt((2 * G * hull.mass) / (RHO * A)));
    expect(expected).toBeGreaterThan(3000); // hand value about 3819 s
    expect(Math.abs(sinkTime({ cdConst: 0.61 }) - expected)).toBeLessThan(2 * DT + expected * 1e-9);
  });
  it('inflow head is constant and equals m / (rho A)', () => {
    const b = new BoatSim({ ...hull, hole: 0.001, tubDepth: 0.13, wet: true });
    b.launch();
    for (let i = 0; i < 50000; i++) b.step();
    expect(b.draft - b.insideLevel).toBeCloseTo(hull.mass / (RHO * hull.length * hull.width), 12);
  });
  it('reference design: the 1.0 mm hole sinks the boat in one equal hour (within 1 minute)', () => {
    expect(Math.abs(sinkTime({}) - 3600)).toBeLessThan(60);
  });
  it('sink time with real Cd(Re) equals fill volume / flow', () => {
    const b = new BoatSim({ ...hull, hole: 0.0012, tubDepth: 0.13, wet: true });
    const expected = b.fillVolume / orificeFlow(b.head, 0.0012);
    expect(Math.abs(sinkTime({ hole: 0.0012 }) - expected)).toBeLessThan(2 * DT + 1e-6);
  });
  it('halving the hole area roughly doubles the time (exponent between -2.0 and -1.9 in diameter)', () => {
    const t1 = sinkTime({ hole: 0.001 });
    const t2 = sinkTime({ hole: 0.0014 });
    const exponent = (Math.log(t2 / t1) / Math.log(1.4));
    expect(exponent).toBeLessThan(-1.9);
    expect(exponent).toBeGreaterThan(-2.0);
  });
  it('a dry 0.8 mm hole does not start (capillary head 37 mm > 25 mm available); a wet one does', () => {
    const dry = new BoatSim({ ...hull, hole: 0.0008, tubDepth: 0.13, wet: false });
    dry.launch();
    for (let i = 0; i < 1000; i++) dry.step();
    expect(dry.events.some((e) => e.kind === 'stuck')).toBe(true);
    expect(dry.insideLevel).toBe(0);
    expect(sinkTime({ hole: 0.0008 })).toBeGreaterThan(3600);
  });
  it('whistle: longest when the water reaches the shoulders; drowned when it covers the head', () => {
    const dur = (depth: number) => {
      const b = new BoatSim({ ...hull, hole: 0.0026, tubDepth: depth, wet: true });
      b.launch();
      b.runUntil('founder', 5e6);
      for (let i = 0; i < 120 * 30; i++) b.step();
      const w = b.events.find((e) => e.kind === 'whistleEnd');
      return { d: w?.value ?? 0, flooded: b.events.some((e) => e.kind === 'flooded') };
    };
    const shallow = dur(0.07), mid = dur(0.10), right = dur(SAILOR.shoulders), deep = dur(0.17);
    expect(shallow.d).toBeLessThan(mid.d);
    expect(mid.d).toBeLessThan(right.d);
    expect(right.d).toBeGreaterThan(5);
    expect(right.flooded).toBe(false);
    expect(deep.flooded).toBe(true);
    expect(deep.d).toBeLessThan(1);
  });
  it('is deterministic: two runs give the same state hash, equal to the recorded one', () => {
    const run = () => {
      const b = new BoatSim({ ...hull, hole: 0.0026, tubDepth: 0.13, wet: true });
      b.launch();
      for (let i = 0; i < 80000; i++) b.step();
      return hashState(b.s);
    };
    const h = run();
    expect(run()).toBe(h);
    expect(h).toMatchInlineSnapshot(`"6b9c4cb6ec518f6e"`);
  });
  it('B-cargo: lead ballast shortens the time in proportion to the freeboard volume it takes away', () => {
    const time = (cargo: number): number => { const s = new BoatSim({ ...BOAT_HULL, mass: BOAT_HULL.mass + cargo, hole: 0.001, tubDepth: 0.13, wet: true }); s.launch(); return s.runUntil('founder', 2e6)!.t; };
    const room = (cargo: number): number => BOAT_HULL.length * BOAT_HULL.width * BOAT_HULL.side - (BOAT_HULL.mass + cargo) / RHO;
    const t0 = time(0), t3 = time(0.3);
    // the head across the hole is (mass / rho A), so flow goes as sqrt(mass); time = room / flow
    const predicted = (room(0.3) / room(0)) / Math.sqrt((BOAT_HULL.mass + 0.3) / BOAT_HULL.mass);
    expect(Math.abs(t3 / t0 - predicted)).toBeLessThan(0.01);
    expect(Math.abs(t3 - 40 * 60)).toBeLessThan(60);
  });
});
