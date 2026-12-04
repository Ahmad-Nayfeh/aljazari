// ~150 static vector shapes of manuscript-style ornament, generated procedurally
// (stand-in for an SVG art pipeline). Returns the number of shapes drawn.
import { Graphics } from 'pixi.js';

const INK = 0x4a2c17;
const RED = 0x9c3b22;
const BLUE = 0x2f5d7c;
const GOLD = 0xb8862e;

function star8(g: Graphics, x: number, y: number, r: number, color: number, alpha: number): number {
  // two overlapping squares = khatam
  g.poly([x - r, y - r, x + r, y - r, x + r, y + r, x - r, y + r]).fill({ color, alpha });
  const d = r * 1.41421356;
  g.poly([x, y - d, x + d, y, x, y + d, x - d, y]).fill({ color, alpha });
  return 2;
}

export function buildOrnaments(g: Graphics, W: number, H: number): number {
  let n = 0;
  let seed = 12345;
  const rnd = () => {
    seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  };
  const m = 10;
  // frame: outer + inner rules
  g.rect(m, m, W - 2 * m, H - 2 * m).stroke({ width: 2, color: INK, alpha: 0.85 });
  g.rect(m + 5, m + 5, W - 2 * m - 10, H - 2 * m - 10).stroke({ width: 1, color: RED, alpha: 0.8 });
  g.rect(m + 16, m + 16, W - 2 * m - 32, H - 2 * m - 32).stroke({ width: 0.75, color: INK, alpha: 0.5 });
  n += 3;
  // corner medallions
  for (const [cx, cy] of [[m + 10.5, m + 10.5], [W - m - 10.5, m + 10.5], [m + 10.5, H - m - 10.5], [W - m - 10.5, H - m - 10.5]]) {
    n += star8(g, cx, cy, 7, GOLD, 1);
    g.circle(cx, cy, 3.2).fill({ color: BLUE });
    g.circle(cx, cy, 8.5).stroke({ width: 0.8, color: INK });
    n += 2;
  }
  // band of lozenges + dots, top and bottom
  const cols = 14;
  for (let i = 0; i < cols; i++) {
    const x = m + 32 + ((W - 2 * m - 64) * i) / (cols - 1);
    for (const y of [m + 10.5, H - m - 10.5]) {
      const c = i % 2 === 0 ? RED : BLUE;
      g.poly([x, y - 4, x + 6, y, x, y + 4, x - 6, y]).fill({ color: c, alpha: 0.85 });
      n++;
    }
  }
  // side bands: small khatam stars and linking strokes
  const rows = 16;
  for (let i = 0; i < rows; i++) {
    const y = m + 40 + ((H - 2 * m - 80) * i) / (rows - 1);
    for (const x of [m + 10.5, W - m - 10.5]) {
      if (i % 2 === 0) n += star8(g, x, y, 2.6, INK, 0.75);
      else {
        g.circle(x, y, 2).fill({ color: GOLD });
        n++;
      }
    }
  }
  // scattered vine leaves in the field (faint)
  for (let i = 0; i < 26; i++) {
    const x = m + 30 + rnd() * (W - 2 * m - 60);
    const y = 70 + rnd() * (H - 140);
    const s = 5 + rnd() * 5;
    const a = rnd() * 6.283;
    const ca = Math.cos(a), sa = Math.sin(a);
    g.moveTo(x - ca * s, y - sa * s)
      .quadraticCurveTo(x - sa * s * 0.6, y + ca * s * 0.6, x + ca * s, y + sa * s)
      .quadraticCurveTo(x + sa * s * 0.6, y - ca * s * 0.6, x - ca * s, y - sa * s)
      .fill({ color: 0x6b7a3a, alpha: 0.16 });
    n++;
  }
  // ground band with arcade under the apparatus
  const gy = H - 44;
  g.rect(m + 17, gy, W - 2 * m - 34, 3).fill({ color: INK, alpha: 0.8 });
  n++;
  const arches = 12;
  const aw = (W - 2 * m - 34) / arches;
  for (let i = 0; i < arches; i++) {
    const x0 = m + 17 + aw * i;
    g.moveTo(x0 + 2, gy + 16)
      .lineTo(x0 + 2, gy + 9)
      .quadraticCurveTo(x0 + aw / 2, gy - 1, x0 + aw - 2, gy + 9)
      .lineTo(x0 + aw - 2, gy + 16)
      .stroke({ width: 1, color: i % 2 ? RED : BLUE, alpha: 0.75 });
    g.circle(x0 + aw / 2, gy + 11, 1.4).fill({ color: GOLD });
    n += 2;
  }
  return n;
}
