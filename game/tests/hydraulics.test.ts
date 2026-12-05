import { describe, expect, it } from 'vitest';
import { capillaryHead, cdOrifice, orificeFlow } from '../src/sim/hydraulics.ts';

describe('hydraulics', () => {
  it('V4: a dry 1 mm hole needs 29.7 mm of head (4 sigma / rho g d)', () => {
    expect(capillaryHead(0.001) * 1000).toBeCloseTo(29.68, 1);
  });
  it('Torricelli with constant Cd: 6 mm hole under 0.5 m, Cd 0.61 -> 54.02 mL/s', () => {
    // hand: a = pi (0.006)^2 / 4 = 2.8274e-5 m^2; v = sqrt(2*9.81*0.5) = 3.1321 m/s; Q = 0.61 a v
    expect(orificeFlow(0.5, 0.006, 0.61) * 1e6).toBeCloseTo(54.02, 1);
  });
  it('Cd(Re) follows the published curve: tends to 0.61 at high Re, peaks near 0.69, falls at low Re', () => {
    expect(cdOrifice(3, 0.01)).toBeCloseTo(0.61, 2); // Re_h = 30000
    const peak = cdOrifice(0.175, 0.001); // Re_h = 175
    expect(peak).toBeGreaterThan(0.68);
    expect(peak).toBeLessThan(0.70);
    expect(cdOrifice(0.005, 0.001)).toBeLessThan(0.40); // Re_h = 5
  });
});
