// Machine 1 drawn as a manuscript section: tub, water, the boat with its pierced floor, the sailor and his whistle.
// Everything that moves is read from the simulation state; ripples, bob and bubbles are decoration on top.
import { Container, Graphics, Text } from 'pixi.js';
import { BoatPhase, SAILOR, type BoatSim } from '../sim/boat.ts';
import { arc, bez, hash, rect, shape, stroke, type Pt } from './ink.ts';
import { C } from './palette.ts';
import { Surface, paintWater } from './water.ts';

const TUB_W = 0.50; // inner width (m) - reconstructed
const TUB_H = 0.24; // inner height (m)
const WALL = 0.013;
const COPPER = 0xb5743c;

interface Bubble { x: number; y: number; r: number; vy: number; life: number }

export class BoatScene {
  readonly root = new Container();
  private tub = new Graphics();
  private water = new Graphics();
  private boat = new Container();
  private hull = new Graphics();
  private inside = new Graphics();
  private sailor = new Graphics();
  private fx = new Graphics();
  private labels = new Container();
  private surf = new Surface(56);
  private bubbles: Bubble[] = [];
  private s = 500; // px per metre
  private ox = 0; // screen x of the tub's inner left wall
  private oy = 0; // screen y of the tub's floor
  private time = 0;
  private bob = 0;
  private bobV = 0;
  private lastEvents = 0;
  private boatLen = 0.375;
  private side = 0.06;
  private font: string;
  /** set by the level: which hole diameter (m) to draw */
  hole = 0.001;
  /** lead ballast laid on the floor (kg): drawn as ingots, one per 100 g */
  cargo = 0;

  constructor(font: string) {
    this.font = font;
    this.boat.addChild(this.hull, this.inside, this.sailor);
    this.root.addChild(this.tub, this.water, this.boat, this.fx, this.labels);
  }

  layout(x: number, y: number, w: number, h: number): void {
    const worldW = TUB_W + 2 * WALL + 0.10, worldH = 0.50;
    this.s = Math.min(w / worldW, h / worldH);
    this.ox = x + (w - TUB_W * this.s) / 2;
    this.oy = y + h - (h - worldH * this.s) / 2 - 0.045 * this.s;
    this.drawTub();
    this.drawHull();
    this.drawSailor();
    this.drawLabels();
  }
  private X(m: number): number { return this.ox + m * this.s; }
  private Y(m: number): number { return this.oy - m * this.s; }

  private drawTub(): void {
    const g = this.tub, s = this.s;
    g.clear();
    const x0 = this.X(0), x1 = this.X(TUB_W), yf = this.Y(0), yt = this.Y(TUB_H), t = WALL * s;
    // earth line
    stroke(g, [[x0 - 0.09 * s, yf + t + 0.028 * s], [x1 + 0.09 * s, yf + t + 0.028 * s]], 2.0, C.brown, 41);
    for (let i = 0; i < 9; i++) {
      const gx = x0 - 0.07 * s + hash(i, 44) * (x1 - x0 + 0.14 * s);
      stroke(g, [[gx, yf + t + 0.028 * s + 3], [gx + 5, yf + t + 0.028 * s + 7]], 1.0, C.olive, 45 + i, false, 0.7);
    }
    // feet
    for (const fx of [x0 + 0.06 * s, (x0 + x1) / 2, x1 - 0.06 * s]) {
      shape(g, arc(fx, yf + t + 0.014 * s, 0.022 * s, 0.014 * s, 0, Math.PI * 2, 14), { fill: C.goldShade, line: C.ink, lineWidth: 1.3, seed: 47 });
    }
    // the basin in section: one U-shaped wall with flared lips
    const lip = 0.03 * s;
    const u: Pt[] = [
      [x0 - t - lip, yt - t * 0.2], [x0, yt - t * 0.2], [x0, yf], [x1, yf], [x1, yt - t * 0.2], [x1 + t + lip, yt - t * 0.2],
      [x1 + t + lip, yt + t * 0.8], [x1 + t, yt + t * 0.8], [x1 + t, yf + t], [x0 - t, yf + t], [x0 - t, yt + t * 0.8], [x0 - t - lip, yt + t * 0.8],
    ];
    shape(g, u, { fill: COPPER, line: C.ink, lineWidth: 1.7, seed: 51, sheen: C.goldLight, waver: 0.5 });
    // a band of lozenges under the rim, as on Mamluk metalwork
    for (let i = 0; i < 2; i++) {
      const bx = i === 0 ? x0 - t / 2 : x1 + t / 2;
      for (let k = 0; k < 6; k++) {
        const by = yt + t * 1.6 + k * ((yf - yt) / 6.2);
        g.poly([bx, by - 3.2, bx + 2.3, by, bx, by + 3.2, bx - 2.3, by]).fill({ color: k % 2 ? C.lapis : C.goldLight, alpha: 0.9 });
      }
    }
    // depth rule on the left wall: a tick each centimetre, long each five
    for (let cm = 1; cm <= 22; cm++) {
      const y = this.Y(cm / 100);
      const long = cm % 5 === 0;
      g.moveTo(x0 + 1, y).lineTo(x0 + (long ? 9 : 5), y).stroke({ color: C.ink, width: long ? 1.3 : 0.8, alpha: 0.75 });
    }
  }

  private drawHull(): void {
    const g = this.hull, s = this.s;
    g.clear();
    const L = this.boatLen * s, H = this.side * s, t = Math.max(2.4, 0.005 * s);
    // local coordinates: x from -L/2..L/2, y=0 at the boat's floor (inside), up negative
    const hx = -L * 0.2; // hole position
    const hw = Math.max(2.2, Math.min(7, this.hole * s * 2.2));
    const prow = (dir: number): Pt[] => {
      const x = (dir * L) / 2;
      return bez([x, -H], [x + dir * 6, -H - 5], [x + dir * 13, -H - 3], [x + dir * 10, -H + 6], 8);
    };
    // floor in two pieces with the hole between them, and the two sides
    shape(g, [[-L / 2 - t, 0], [hx - hw, 0], [hx - hw, t], [-L / 2 - t, t]], { fill: C.gold, line: C.ink, lineWidth: 1.3, seed: 61, sheen: C.goldLight, waver: 0.3 });
    shape(g, [[hx + hw, 0], [L / 2 + t, 0], [L / 2 + t, t], [hx + hw, t]], { fill: C.gold, line: C.ink, lineWidth: 1.3, seed: 62, sheen: C.goldLight, waver: 0.3 });
    shape(g, [[-L / 2 - t, t], [-L / 2 - t, -H], [-L / 2, -H], [-L / 2, 0]], { fill: C.gold, line: C.ink, lineWidth: 1.3, seed: 63, waver: 0.3 });
    shape(g, [[L / 2 + t, t], [L / 2 + t, -H], [L / 2, -H], [L / 2, 0]], { fill: C.gold, line: C.ink, lineWidth: 1.3, seed: 64, waver: 0.3 });
    stroke(g, prow(-1), 2.4, C.goldShade, 65);
    stroke(g, prow(1), 2.4, C.goldShade, 66);
    // the onyx: a banded bead set under the hole
    g.poly([hx - hw - 3.5, t, hx - hw, t + 4.5, hx - hw, t]).fill(C.pink);
    g.poly([hx + hw + 3.5, t, hx + hw, t + 4.5, hx + hw, t]).fill(C.pink);
    stroke(g, [[hx - hw - 3.5, t], [hx - hw, t + 4.5], [hx - hw, 0]], 1.0, C.ink, 67);
    stroke(g, [[hx + hw + 3.5, t], [hx + hw, t + 4.5], [hx + hw, 0]], 1.0, C.ink, 68);
  }

  private drawSailor(): void {
    const g = this.sailor, s = this.s;
    g.clear();
    // lead ingots on the floor, aft of the sailor
    for (let k = 0; k < Math.round(this.cargo * 10); k++) {
      const bx = this.boatLen * s * 0.2 + k * 0.03 * s, bw = 0.024 * s, bh = 0.01 * s;
      g.rect(bx, -bh, bw, bh).fill(0x5f6470).stroke({ color: C.ink, width: 1 });
    }
    const hem = SAILOR.hem * s, sh = SAILOR.shoulders * s, head = SAILOR.head * s;
    const wHem = 0.03 * s, wSh = 0.017 * s; // half widths
    // legs
    for (const dx of [-0.008 * s, 0.008 * s]) {
      shape(g, rect(dx - 0.004 * s, -hem - 1, 0.008 * s, hem + 1), { fill: C.lapis, line: C.ink, lineWidth: 1.0, seed: 71, waver: 0.2 });
      shape(g, [[dx - 0.006 * s, 0], [dx + 0.011 * s, 0], [dx + 0.004 * s, -0.007 * s], [dx - 0.006 * s, -0.007 * s]], { fill: C.ink, seed: 72, waver: 0.2 });
    }
    // tunic: a bell, open below (it traps the air)
    const bell: Pt[] = [
      ...bez([-wHem, -hem], [-wHem * 0.95, -hem - (sh - hem) * 0.5], [-wSh * 1.25, -sh + 0.012 * s], [-wSh, -sh], 8),
      ...bez([wSh, -sh], [wSh * 1.25, -sh + 0.012 * s], [wHem * 0.95, -hem - (sh - hem) * 0.5], [wHem, -hem], 8),
    ];
    shape(g, bell, { fill: C.vermilion, line: C.ink, lineWidth: 1.5, seed: 73, sheen: C.orange, waver: 0.4 });
    // gold hem band and tiraz bands on the sleeves
    g.poly([-wHem, -hem, wHem, -hem, wHem * 0.985, -hem - 0.007 * s, -wHem * 0.985, -hem - 0.007 * s]).fill(C.goldLight);
    stroke(g, [[-wHem, -hem - 0.007 * s], [wHem, -hem - 0.007 * s]], 0.9, C.ink, 74);
    // the gauge slit: a window in the tunic that shows the water climbing inside
    const gx = wHem * 0.34, gw = 0.0055 * s;
    g.roundRect(gx - gw, -sh + 0.008 * s, gw * 2, sh - hem - 0.012 * s, gw).fill(C.paperLight);
    stroke(g, [[gx - gw, -hem - 0.004 * s], [gx - gw, -sh + 0.012 * s], [gx + gw, -sh + 0.012 * s], [gx + gw, -hem - 0.004 * s]], 0.9, C.ink, 75);
    // arms: one raised to the mouth-pipe, one on the hip
    stroke(g, bez([-wSh, -sh + 0.01 * s], [-wSh - 0.022 * s, -sh + 0.03 * s], [-wSh - 0.02 * s, -sh + 0.055 * s], [-wHem * 0.5, -sh + 0.045 * s], 8), 0.011 * s, C.vermilion, 76);
    stroke(g, bez([-wSh, -sh + 0.01 * s], [-wSh - 0.022 * s, -sh + 0.03 * s], [-wSh - 0.02 * s, -sh + 0.055 * s], [-wHem * 0.5, -sh + 0.045 * s], 8), 1.0, C.ink, 77, false, 0.5);
    // neck and head
    g.rect(-0.004 * s, -sh - 0.006 * s, 0.008 * s, 0.008 * s).fill(C.skin);
    const hr = (head - sh) * 0.42, hy = -sh - hr * 1.05;
    shape(g, arc(0, hy, hr * 0.92, hr, 0, Math.PI * 2, 18), { fill: C.skin, line: C.ink, lineWidth: 1.2, seed: 78, waver: 0.2 });
    // face in three strokes, as the painters do it: brow, eye, mouth
    stroke(g, [[-hr * 0.55, hy - hr * 0.18], [-hr * 0.05, hy - hr * 0.28]], 1.0, C.ink, 79);
    stroke(g, [[hr * 0.1, hy - hr * 0.28], [hr * 0.6, hy - hr * 0.18]], 1.0, C.ink, 80);
    g.circle(-hr * 0.3, hy - hr * 0.02, 0.9).fill(C.ink);
    g.circle(hr * 0.34, hy - hr * 0.02, 0.9).fill(C.ink);
    stroke(g, [[-hr * 0.18, hy + hr * 0.45], [hr * 0.2, hy + hr * 0.45]], 0.9, C.vermilion, 81);
    // turban-cap with the whistle's holes on its crown
    const cap: Pt[] = [...arc(0, hy - hr * 0.45, hr * 1.12, hr * 0.85, Math.PI, Math.PI * 2, 12), [hr * 1.12, hy - hr * 0.3], [-hr * 1.12, hy - hr * 0.3]];
    shape(g, cap, { fill: C.lapis, line: C.ink, lineWidth: 1.2, seed: 82, waver: 0.25 });
    stroke(g, [[-hr * 1.1, hy - hr * 0.42], [hr * 1.1, hy - hr * 0.42]], 1.6, C.goldLight, 83);
    g.circle(0, hy - hr * 1.34, 2.3).fill(C.gold);
    g.circle(0, hy - hr * 1.34, 0.9).fill(C.ink);
  }

  private drawLabels(): void {
    this.labels.removeChildren();
    const mk = (ch: string): Text => {
      const t = new Text({ text: ch, style: { fontFamily: this.font, fontSize: Math.max(18, this.s * 0.036), fontWeight: '700', fill: C.vermilion, stroke: { color: 0xebdbb9, width: 3, join: 'round' } } });
      t.anchor.set(0.5);
      this.labels.addChild(t);
      return t;
    };
    this.lab = { a: mk('ا'), b: mk('ب'), j: mk('ج'), d: mk('د') };
  }
  private lab: Record<string, Text> = {};

  /** forget ripples and bubbles (new run) */
  reset(): void {
    this.drawHull();
    this.drawSailor();
    this.bubbles.length = 0;
    this.lastEvents = 0;
    this.bob = 0;
    this.bobV = 0;
  }

  update(sim: BoatSim, dt: number): void {
    this.time += dt;
    const s = this.s, st = sim.s;
    if (sim.p.length !== this.boatLen || sim.p.side !== this.side) {
      this.boatLen = sim.p.length; this.side = sim.p.side;
      this.drawHull();
      this.drawSailor();
    }
    // react to new events with ripples (decoration only)
    for (; this.lastEvents < sim.events.length; this.lastEvents++) {
      const k = sim.events[this.lastEvents].kind;
      if (k === 'launch') { this.bobV = 26; this.surf.splash(0.5, 5, 9); }
      if (k === 'founder') { this.surf.splash(0.5 - 0.28, -9, 4); this.surf.splash(0.5 + 0.28, -9, 4); this.surf.splash(0.5, 6, 10); }
      if (k === 'rest') this.surf.splash(0.5, 3, 12);
    }
    this.bobV += (-70 * this.bob - 5 * this.bobV) * dt;
    this.bob += this.bobV * dt;
    this.surf.update(Math.min(dt, 0.033));

    const depth = sim.p.tubDepth;
    const ySurf = this.Y(depth);
    const g = this.water;
    g.clear();
    paintWater(g, this.X(0), this.X(TUB_W), ySurf, this.Y(0), this.time, this.surf);

    // the boat
    const floating = sim.phase <= BoatPhase.Filling;
    const bx = this.X(TUB_W / 2), by = this.Y(st[1]) + (floating ? this.bob * 0.08 : 0);
    this.boat.position.set(bx, by);
    const L = this.boatLen * s, H = this.side * s;
    const ins = this.inside;
    ins.clear();
    const zIn = sim.phase >= BoatPhase.Foundering ? this.side : sim.insideLevel;
    if (floating) ins.rect(-L / 2, -H - 1, L, H + 1).fill(C.paperLight); // air inside the hull hides the tub water behind it
    paintWater(ins, -L / 2, L / 2, -zIn * s, 0, this.time + 3, undefined, 0x356a92, 0.5);
    // the inflow: a little braid standing over the hole
    const flowing = floating && sim.phase === BoatPhase.Filling && st[7] === 0;
    if (flowing) {
      const hx = -L * 0.2, jh = Math.min(12, 4 + this.hole * 3500);
      const base = -Math.min(zIn * s, H);
      for (let k = 0; k < 2; k++) {
        ins.moveTo(hx, 0);
        for (let i = 1; i <= 6; i++) ins.lineTo(hx + Math.sin(this.time * 9 + i * 1.3 + k * 3.1) * (1.2 + i * 0.25), base - (jh * i) / 6 * (zIn * s > jh ? 0.35 : 1));
        ins.stroke({ color: 0xd7e8ee, width: 1.2, alpha: 0.85 });
      }
    }
    // water climbing inside the tunic, seen through the gauge slit
    const wHem = 0.03 * s, gx = wHem * 0.34, gw = 0.0055 * s;
    const zt = st[3];
    if (zt > SAILOR.hem + 1e-5) {
      const y0 = -SAILOR.hem * s - 0.004 * s, y1 = -Math.min(zt, SAILOR.shoulders - 0.012) * s;
      if (y0 > y1) ins.rect(gx - gw + 0.8, y1, gw * 2 - 1.6, y0 - y1).fill(0x356a92);
    }

    // effects: whistle arcs and bubbles
    const f = this.fx;
    f.clear();
    const headY = by - SAILOR.head * s - 6;
    if (sim.jet > 0) {
      const power = Math.min(1, sim.jet / 30);
      for (let k = 0; k < 3; k++) {
        const ph = (this.time * 1.8 + k / 3) % 1;
        const r = 6 + ph * (16 + 14 * power);
        for (const dir of [-1, 1]) {
          const a0 = dir > 0 ? -Math.PI * 0.42 : Math.PI * 1.08, a1 = dir > 0 ? -Math.PI * 0.08 : Math.PI * 1.42;
          const pts = arc(bx, headY, r, r, a0, a1, 7);
          f.moveTo(pts[0][0], pts[0][1]);
          for (const p of pts) f.lineTo(p[0], p[1]);
          f.stroke({ color: C.vermilion, width: 1.5, alpha: (1 - ph) * (0.35 + 0.6 * power) });
        }
      }
      if (hash(Math.floor(this.time * 30), 5) > 0.55) this.bubbles.push({ x: bx + (hash(Math.floor(this.time * 60), 6) - 0.5) * wHem * 2.4, y: by - SAILOR.hem * s, r: 1 + hash(Math.floor(this.time * 60), 7) * 1.8, vy: 30 + hash(Math.floor(this.time * 60), 8) * 30, life: 1 });
    }
    if (st[6] === 1 && st[3] < SAILOR.shoulders && hash(Math.floor(this.time * 20), 9) > 0.6) {
      this.bubbles.push({ x: bx + (hash(Math.floor(this.time * 60), 6) - 0.5) * 8, y: headY + 4, r: 1.2 + hash(Math.floor(this.time * 60), 7) * 2, vy: 40, life: 1 });
    }
    for (let i = this.bubbles.length - 1; i >= 0; i--) {
      const b = this.bubbles[i];
      b.y -= b.vy * dt;
      b.x += Math.sin(this.time * 7 + i) * 6 * dt;
      if (b.y < ySurf + 2) { this.bubbles.splice(i, 1); continue; }
      f.circle(b.x, b.y, b.r).stroke({ color: 0xd7e8ee, width: 0.9, alpha: 0.9 });
    }

    // letters, as al-Jazari letters his drawings
    const lab = this.lab;
    lab.a?.position.set(bx + L * 0.32, by - H - 13);
    lab.b?.position.set(bx - L * 0.2, by - H * 0.45);
    lab.j?.position.set(bx - wHem - 20, by - SAILOR.shoulders * s + 0.03 * s);
    lab.d?.position.set(bx + 16, headY - 2);
  }
}
