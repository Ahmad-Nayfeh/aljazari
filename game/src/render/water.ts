// Water as the manuscripts paint it: a dark blue field crossed by stacked light wavy lines, with a
// living surface (a row of damped springs excited by events). Visual only; the simulation owns the level.
import type { Graphics } from 'pixi.js';
import { C } from './palette.ts';

export class Surface {
  readonly n: number;
  readonly h: Float32Array;
  private v: Float32Array;
  constructor(n = 48) {
    this.n = n;
    this.h = new Float32Array(n);
    this.v = new Float32Array(n);
  }
  /** push the surface near u (0..1) by amp px */
  splash(u: number, amp: number, width = 3): void {
    const c = Math.round(u * (this.n - 1));
    for (let i = -width; i <= width; i++) {
      const j = c + i;
      if (j >= 0 && j < this.n) this.v[j] += amp * (1 - Math.abs(i) / (width + 1));
    }
  }
  update(dtAll: number): void {
    // sub-step: the spring row is only stable for small steps, and frames can be long
    const sub = Math.max(1, Math.ceil(dtAll / 0.008));
    for (let q = 0; q < sub; q++) this.stepOnce(dtAll / sub);
  }
  private stepOnce(dt: number): void {
    const k = 90, damp = 2.2, spread = 55;
    const n = this.n, h = this.h, v = this.v;
    for (let i = 0; i < n; i++) {
      const l = h[i > 0 ? i - 1 : i], r = h[i < n - 1 ? i + 1 : i];
      v[i] += (-k * h[i] + spread * (l + r - 2 * h[i]) - damp * v[i]) * dt;
    }
    for (let i = 0; i < n; i++) h[i] += v[i] * dt * 12;
  }
  at(u: number): number {
    const x = Math.min(this.n - 1.001, Math.max(0, u * (this.n - 1)));
    const i = Math.floor(x), f = x - i;
    return this.h[i] * (1 - f) + this.h[i + 1] * f;
  }
}

/** Paint a body of water between x0..x1, from yBottom up to ySurface (screen px, y down). */
export function paintWater(g: Graphics, x0: number, x1: number, ySurface: number, yBottom: number, time: number, surf?: Surface, color = 0x2c5b82, lineAlpha = 0.55): void {
  if (yBottom - ySurface < 0.5 || x1 - x0 < 1) return;
  const n = Math.max(6, Math.round((x1 - x0) / 7));
  const top: number[] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, x = x0 + (x1 - x0) * u;
    const y = ySurface + (surf ? surf.at(u) : 0) + Math.sin(x * 0.045 + time * 1.3) * 0.9 + Math.sin(x * 0.11 - time * 0.9) * 0.5;
    top.push(x, Math.min(y, yBottom));
  }
  g.poly([...top, x1, yBottom, x0, yBottom]).fill(color);
  // the painter's wave lines: rows of short scalloped strokes
  const rowGap = 8.5;
  for (let row = 0, y = ySurface + 5; y < yBottom - 2; y += rowGap, row++) {
    const phase = time * (row % 2 ? 0.5 : -0.4) * 6 + row * 13;
    const pts: number[] = [];
    for (let x = x0 + 3; x <= x1 - 3; x += 3) pts.push(x, y + Math.sin((x + phase) * 0.19) * 1.6 + Math.sin((x - phase) * 0.07) * 0.8);
    if (pts.length >= 4) {
      g.moveTo(pts[0], pts[1]);
      for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
      g.stroke({ color: C.waterLine, width: 1.1, alpha: lineAlpha * (0.6 + 0.4 * Math.sin(row * 1.7) ** 2) });
    }
  }
  // the surface itself: a pale line
  g.moveTo(top[0], top[1]);
  for (let i = 2; i < top.length; i += 2) g.lineTo(top[i], top[i + 1]);
  g.stroke({ color: 0xd7e8ee, width: 1.5, alpha: 0.9 });
}
