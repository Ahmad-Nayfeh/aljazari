// Deterministic elementary functions built only from + - * / and Math.sqrt, so that every
// JavaScript engine returns the same bits. (Math.sin, Math.exp etc. are implementation-approximated.)
// Accuracy is tested against Math.* in tests/detmath.test.ts.

export const PI = 3.141592653589793;
const HALF_PI = 1.5707963267948966;
const TWO_PI = 6.283185307179586;

/** e^x for |x| up to a few hundred. Halve the argument until small, Taylor, then square back. */
export function exp(x: number): number {
  let y = x;
  let n = 0;
  while (y > 0.0625 || y < -0.0625) {
    y *= 0.5;
    n++;
  }
  // Taylor to y^9 / 9!
  let r =
    1 +
    y * (1 + y * (0.5 + y * (1 / 6 + y * (1 / 24 + y * (1 / 120 + y * (1 / 720 + y * (1 / 5040 + y * (1 / 40320 + y / 362880))))))));
  for (let i = 0; i < n; i++) r *= r;
  return r;
}

function sinPoly(x: number): number {
  // |x| <= pi/4
  const x2 = x * x;
  return x * (1 + x2 * (-1 / 6 + x2 * (1 / 120 + x2 * (-1 / 5040 + x2 * (1 / 362880 + x2 * (-1 / 39916800 + x2 / 6227020800))))));
}
function cosPoly(x: number): number {
  const x2 = x * x;
  return 1 + x2 * (-0.5 + x2 * (1 / 24 + x2 * (-1 / 720 + x2 * (1 / 40320 + x2 * (-1 / 3628800 + x2 * (1 / 479001600 - x2 / 87178291200))))));
}

/** sin and cos together; valid for |x| up to ~1e6 (machine angles are a few turns at most). */
export function sincos(x: number, out: Float64Array): void {
  let k = Math.floor(x / TWO_PI + 0.5);
  let r = x - k * TWO_PI; // [-pi, pi]
  let q = Math.floor(r / HALF_PI + 0.5); // -2..2
  r -= q * HALF_PI; // [-pi/4, pi/4]
  const s = sinPoly(r);
  const c = cosPoly(r);
  q = q - 4 * Math.floor(q / 4); // 0..3
  if (q === 0) {
    out[0] = s;
    out[1] = c;
  } else if (q === 1) {
    out[0] = c;
    out[1] = -s;
  } else if (q === 2) {
    out[0] = -s;
    out[1] = -c;
  } else {
    out[0] = -c;
    out[1] = s;
  }
  k = 0;
}
const tmp = new Float64Array(2);
export function sin(x: number): number {
  sincos(x, tmp);
  return tmp[0];
}
export function cos(x: number): number {
  sincos(x, tmp);
  return tmp[1];
}
