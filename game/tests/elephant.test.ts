import { describe, expect, it } from 'vitest';
import { hashState } from '../src/sim/events.ts';
import { G, RHO, orificeFlow } from '../src/sim/hydraulics.ts';
import { CLOCK, ElephantSim, emptyDraft } from '../src/sim/elephant.ts';

const cap = (d: number): number => (Math.PI * d * d * (3 * CLOCK.R - d)) / 3;
const inv = (v: number): number => { let lo = 0, hi = CLOCK.R; for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; if (cap(m) < v) lo = m; else hi = m; } return (lo + hi) / 2; };
const kinds = (s: ElephantSim): string => s.events.map((e) => e.kind).join(' ');
const serpent = (tailG: number): ElephantSim => { const s = new ElephantSim({ hole: 0.0022, tail: tailG / 1000, serpentOnly: true }); s.dropBall(); while (s.t < 20) s.step(); return s; };

describe('Elephant Clock (I.4)', () => {
  it('E1 the empty bowl floats where its spherical cap displaces its weight', () => {
    expect(cap(emptyDraft()) * RHO).toBeCloseTo(CLOCK.mass, 9);
  });
  it('E2 sink time equals the integral of dV / Q(head) computed independently', () => {
    // independent quadrature: 4000 slices of the fill volume, head from two cap inversions
    const full = cap(CLOCK.R) - CLOCK.mass / RHO, n = 4000;
    let T = 0;
    for (let i = 0; i < n; i++) { const v = (full * (i + 0.5)) / n; T += full / n / orificeFlow(inv(CLOCK.mass / RHO + v) - inv(v), 0.0022); }
    const s = new ElephantSim({ hole: 0.0022, tail: 0.04 });
    while (s.events.length === 0) s.step();
    expect(s.t / T).toBeGreaterThan(0.995);
    expect(s.t / T).toBeLessThan(1.005);
  });
  it('E3 reference design: the 2.2 mm hole sinks the bowl in half an hour (within 30 s)', () => {
    const s = new ElephantSim({ hole: 0.0022, tail: 0.04 });
    while (s.events.length === 0) s.step();
    expect(Math.abs(s.t - 1800)).toBeLessThan(30);
  });
  it('E4 the head falls as the hemisphere fills, so the pen is half-way well before half the time', () => {
    const s = new ElephantSim({ hole: 0.0022, tail: 0.04 });
    const h0 = s.head;
    let half = 0;
    while (s.events.length === 0) { s.step(); if (!half && s.pen >= 3.75) half = s.t; }
    expect(half / s.t).toBeLessThan(0.45);
    expect(h0).toBeGreaterThan(0.035);
  });
  it('E5 serpent: outcome follows the hand rules for tipping, lifting and returning', () => {
    const c50 = Math.cos(CLOCK.rest), sinSum = Math.sin(CLOCK.rest) + Math.sin(CLOCK.swing - CLOCK.rest);
    for (const g of [5, 10, 40, 120, 200]) {
      const m = g / 1000;
      const tips = CLOCK.ball * CLOCK.arm * G * c50 > m * CLOCK.tailArm * G * c50 + CLOCK.friction;
      // energy over the whole swing: ball - chain - friction - tail
      const net = CLOCK.ball * G * CLOCK.arm * sinSum - CLOCK.load * (CLOCK.swing - CLOCK.slack) - CLOCK.friction * CLOCK.swing - m * G * CLOCK.tailArm * sinSum;
      const returns = m * G * CLOCK.tailArm * Math.cos(CLOCK.swing - CLOCK.rest) > CLOCK.friction;
      const want = !tips ? 'noTip' : net < 0 ? 'stall' : !returns ? 'noReturn' : 'afloat';
      expect(kinds(serpent(g)), `tail ${g} g`).toContain(want);
    }
  });
  it('E6 the whole loop: four half-hours, each stroke within a minute, the bowl refloating by itself', () => {
    const s = new ElephantSim({ hole: 0.0022, tail: 0.04 });
    while (s.events.filter((e) => e.kind === 'afloat').length < 4 && s.t < 9000) s.step();
    const strokes = s.events.filter((e) => e.kind === 'cymbal');
    expect(strokes.length).toBe(4);
    strokes.forEach((e, i) => expect(Math.abs(e.t - (i + 1) * 1800)).toBeLessThan(60));
  });
  it('E8 the Balance: a 15 g lead ball (5 dirhams in the text) holds its side and is turned by each ball; too light forgets, too heavy never turns', () => {
    const sides = (leadG: number): string => { const s = new ElephantSim({ hole: 0.0022, tail: 0.04, lead: leadG / 1000 }); while (s.events.filter((e) => e.kind === 'release').length < 3 && s.t < 6000) s.step(); return s.events.filter((e) => e.kind === 'release').map((e) => e.value).join(','); };
    // hand rules: holds if m g a_L > levelling moment; turns if ball moment + levelling > m g a_L
    expect(0.015 * G * CLOCK.leadArm).toBeGreaterThan(CLOCK.levelling);
    expect(CLOCK.ball * G * CLOCK.ballArm + CLOCK.levelling).toBeGreaterThan(0.015 * G * CLOCK.leadArm);
    expect(sides(15)).toBe('1,-1,1');
    expect(sides(5)).toBe('1,1,1');
    expect(sides(150)).toBe('1,1,1');
  });
  it('E9 centre chain: too short and the bowl hangs before it founders; too long and no ball is released', () => {
    const end = (slackCm: number): string => { const s = new ElephantSim({ hole: 0.0022, tail: 0.04, chainSlack: slackCm / 100 }); while (s.phase !== 4 && s.events.filter((e) => e.kind === 'afloat').length < 1 && s.t < 4000) s.step(); return s.events.map((e) => e.kind).join(' '); };
    // hand: the bowl sinks R - d0 = 71 mm while filling, then 150 mm to the floor; the release needs 20 mm of pull
    expect(end(4)).toBe('hang');
    expect(end(12)).toContain('afloat');
    expect(end(26)).toBe('founder noRelease');
  });
  it('E7 deterministic: same hash twice, equal to the recorded one', () => {
    const a = hashState(serpent(40).s), b = hashState(serpent(40).s);
    expect(a).toBe(b);
    expect(a).toMatchInlineSnapshot(`"fe6049ecbd420d81"`);
  });
});
