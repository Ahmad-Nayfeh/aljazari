// Drawing helpers that give vector shapes the look of pen and pigment: outlines of uneven width,
// slightly wavering edges, flat fills. Rendering only: Math.* is allowed here (not in src/sim).
import type { Graphics } from 'pixi.js';
import { C } from './palette.ts';

export type Pt = [number, number];

export function hash(i: number, seed: number): number {
  let x = (i * 374761393 + seed * 668265263) | 0;
  x = (x ^ (x >>> 13)) * 1274126177;
  x = x ^ (x >>> 16);
  return ((x >>> 0) % 100000) / 100000;
}
/** smooth value noise in 1-D, range -1..1 */
export function noise(t: number, seed: number): number {
  const i = Math.floor(t), f = t - i;
  const u = f * f * (3 - 2 * f);
  return (hash(i, seed) * (1 - u) + hash(i + 1, seed) * u) * 2 - 1;
}

/** resample a polyline every `step` px (keeps corners) */
export function resample(pts: Pt[], step: number, closed = false): Pt[] {
  const out: Pt[] = [];
  const n = pts.length;
  const m = closed ? n : n - 1;
  for (let i = 0; i < m; i++) {
    const a = pts[i], b = pts[(i + 1) % n];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const k = Math.max(1, Math.round(len / step));
    for (let j = 0; j < k; j++) out.push([a[0] + ((b[0] - a[0]) * j) / k, a[1] + ((b[1] - a[1]) * j) / k]);
  }
  if (!closed) out.push(pts[n - 1]);
  return out;
}

/** displace points along their normals by smooth noise: the hand's waver */
export function waver(pts: Pt[], amp: number, seed: number, closed = false): Pt[] {
  const n = pts.length;
  return pts.map((p, i) => {
    const a = pts[closed ? (i - 1 + n) % n : Math.max(0, i - 1)], b = pts[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
    let nx = -(b[1] - a[1]), ny = b[0] - a[0];
    const l = Math.hypot(nx, ny) || 1;
    nx /= l; ny /= l;
    const d = noise(i * 0.35, seed) * amp;
    return [p[0] + nx * d, p[1] + ny * d] as Pt;
  });
}

/** a pen stroke: a ribbon whose width breathes; tapered ends unless closed */
export function stroke(g: Graphics, pts: Pt[], width: number, color = C.ink, seed = 1, closed = false, alpha = 1): void {
  const p = waver(resample(pts, 5, closed), width * 0.18, seed + 7, closed);
  const n = p.length;
  if (n < 2) return;
  const left: number[] = [], right: number[] = [];
  for (let i = 0; i < n; i++) {
    const a = p[closed ? (i - 1 + n) % n : Math.max(0, i - 1)], b = p[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
    let nx = -(b[1] - a[1]), ny = b[0] - a[0];
    const l = Math.hypot(nx, ny) || 1;
    nx /= l; ny /= l;
    let w = width * (0.78 + 0.34 * noise(i * 0.23, seed));
    if (!closed) {
      const e = Math.min(i, n - 1 - i);
      if (e < 3) w *= 0.45 + 0.183 * e;
    }
    left.push(p[i][0] + nx * w * 0.5, p[i][1] + ny * w * 0.5);
    right.push(p[i][0] - nx * w * 0.5, p[i][1] - ny * w * 0.5);
  }
  if (closed) {
    // two rings: outer then inner reversed, joined
    const ring: number[] = [];
    for (let i = 0; i <= n; i++) ring.push(left[(i % n) * 2], left[(i % n) * 2 + 1]);
    for (let i = n; i >= 0; i--) ring.push(right[(i % n) * 2], right[(i % n) * 2 + 1]);
    g.poly(ring).fill({ color, alpha });
  } else {
    const ring = left.slice();
    for (let i = n - 1; i >= 0; i--) ring.push(right[i * 2], right[i * 2 + 1]);
    g.poly(ring).fill({ color, alpha });
  }
}

export interface ShapeStyle {
  fill?: number;
  fillAlpha?: number;
  line?: number;
  lineWidth?: number;
  seed?: number;
  /** edge waver in px */
  waver?: number;
  /** a lighter inner band along the upper-left, as pigment pools unevenly */
  sheen?: number;
}
/** a filled, outlined closed shape */
export function shape(g: Graphics, pts: Pt[], st: ShapeStyle): void {
  const seed = st.seed ?? 3;
  const p = waver(resample(pts, 6, true), st.waver ?? 0.6, seed, true);
  const flat: number[] = [];
  for (const q of p) flat.push(q[0], q[1]);
  if (st.fill !== undefined) g.poly(flat).fill({ color: st.fill, alpha: st.fillAlpha ?? 1 });
  if (st.sheen !== undefined) {
    // pigment unevenness: a few soft translucent blotches inside the bounding box, clipped by being small
    let minx = 1e9, maxx = -1e9, miny = 1e9, maxy = -1e9;
    for (const q of p) { minx = Math.min(minx, q[0]); maxx = Math.max(maxx, q[0]); miny = Math.min(miny, q[1]); maxy = Math.max(maxy, q[1]); }
    const cx = (minx + maxx) / 2, cy = (miny + maxy) / 2;
    for (let i = 0; i < 5; i++) {
      const bx = cx + (hash(i, seed + 11) - 0.5) * (maxx - minx) * 0.5, by = cy + (hash(i, seed + 12) - 0.5) * (maxy - miny) * 0.5;
      const r = Math.min(maxx - minx, maxy - miny) * (0.12 + 0.1 * hash(i, seed + 13));
      g.ellipse(bx, by, r * 1.6, r).fill({ color: st.sheen, alpha: 0.10 });
    }
  }
  if (st.line !== undefined) stroke(g, pts, st.lineWidth ?? 1.6, st.line, seed, true);
}

export function arc(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, n = 16): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
  }
  return out;
}
export function bez(p0: Pt, p1: Pt, p2: Pt, p3: Pt, n = 14): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t;
    out.push([
      u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
      u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
    ]);
  }
  return out;
}
export function rect(x: number, y: number, w: number, h: number): Pt[] {
  return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
}
