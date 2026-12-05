import { describe, expect, it } from 'vitest';
import { cos, exp, sin } from '../src/sim/detmath.ts';

describe('deterministic math agrees with Math.*', () => {
  it('exp within 1e-13 relative on [-40, 5]', () => {
    for (let x = -40; x <= 5; x += 0.37) expect(Math.abs(exp(x) / Math.exp(x) - 1)).toBeLessThan(1e-13);
  });
  it('sin and cos within 1e-13 on [-20, 20]', () => {
    for (let x = -20; x <= 20; x += 0.0137) {
      expect(Math.abs(sin(x) - Math.sin(x))).toBeLessThan(1e-13);
      expect(Math.abs(cos(x) - Math.cos(x))).toBeLessThan(1e-13);
    }
  });
});
