// The page: a paper texture painted once into a 2-D canvas (fibres, stains, darker edges), used as a sprite.
import { Texture } from 'pixi.js';
import { hash } from './ink.ts';

export function makePaperTexture(w = 512, h = 1024): Texture {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const x = c.getContext('2d')!;
  x.fillStyle = '#E6D3AD';
  x.fillRect(0, 0, w, h);
  // broad stains
  for (let i = 0; i < 26; i++) {
    const cx = hash(i, 1) * w, cy = hash(i, 2) * h, r = 60 + hash(i, 3) * 190;
    const g = x.createRadialGradient(cx, cy, 0, cx, cy, r);
    const dark = hash(i, 4) > 0.45;
    g.addColorStop(0, dark ? 'rgba(170,135,85,0.10)' : 'rgba(250,238,208,0.14)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g;
    x.fillRect(cx - r, cy - r, r * 2, r * 2);
  }
  // laid lines of the mould, very faint
  x.strokeStyle = 'rgba(120,90,50,0.035)';
  x.lineWidth = 1;
  for (let yy = 0; yy < h; yy += 3) { x.beginPath(); x.moveTo(0, yy + 0.5); x.lineTo(w, yy + 0.5); x.stroke(); }
  // fibres
  for (let i = 0; i < 900; i++) {
    const fx = hash(i, 5) * w, fy = hash(i, 6) * h, a = hash(i, 7) * Math.PI, l = 3 + hash(i, 8) * 12;
    x.strokeStyle = hash(i, 9) > 0.5 ? 'rgba(110,80,45,0.10)' : 'rgba(255,246,222,0.16)';
    x.lineWidth = 0.6 + hash(i, 10) * 0.6;
    x.beginPath(); x.moveTo(fx, fy);
    x.quadraticCurveTo(fx + Math.cos(a) * l * 0.5 + (hash(i, 11) - 0.5) * 4, fy + Math.sin(a) * l * 0.5, fx + Math.cos(a) * l, fy + Math.sin(a) * l);
    x.stroke();
  }
  // specks
  for (let i = 0; i < 500; i++) {
    x.fillStyle = `rgba(90,65,35,${0.05 + hash(i, 12) * 0.12})`;
    x.fillRect(hash(i, 13) * w, hash(i, 14) * h, 1, 1);
  }
  // age at the edges
  const e = x.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.hypot(w, h) * 0.56);
  e.addColorStop(0, 'rgba(0,0,0,0)');
  e.addColorStop(1, 'rgba(120,85,45,0.30)');
  x.fillStyle = e;
  x.fillRect(0, 0, w, h);
  return Texture.from(c);
}
