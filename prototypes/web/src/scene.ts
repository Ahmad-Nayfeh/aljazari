// Scene graph: paper + ornaments (static), apparatus (rebuilt per frame), labels, paper shader pass.
import { Container, Filter, GlProgram, Graphics, Rectangle, Text } from 'pixi.js';
import { A1, A2, HF, ITH, IV1, IV2, LC, LF, Y0 } from './sim/sim.ts';
import { buildOrnaments } from './ornaments.ts';

const PAPER = 0xe3cfa8;
const INK = 0x4a2c17;
const COPPER = 0xa5562a;
const BRASS = 0xc19a3e;
const WATER = 0x2f6f8f;
const WATER_HI = 0x8fc3d4;
const RLM = '‏';

// world geometry (metres); x to the right, y up, origin = inner bottom-left of vessel B
const B_W = 0.2, B_H = 1.05;
const A_X0 = -0.16, A_W = 0.2, A_Y0 = 1.12, A_H = 0.56;
const JET_X = 0.03;
const FLOAT_X = 0.13, FLOAT_W = 0.08;
const PIVOT_X = FLOAT_X + LF, PIVOT_Y = 1.2;
const WORLD_X0 = -0.24, WORLD_X1 = 0.58, WORLD_Y0 = -0.06, WORLD_Y1 = 1.74;

const VERT = `in vec2 aPosition;
out vec2 vTextureCoord;
uniform vec4 uInputSize;
uniform vec4 uOutputFrame;
uniform vec4 uOutputTexture;
void main(void){
  vec2 position = aPosition * uOutputFrame.zw + uOutputFrame.xy;
  position.x = position.x * (2.0 / uOutputTexture.x) - 1.0;
  position.y = position.y * (2.0*uOutputTexture.z / uOutputTexture.y) - uOutputTexture.z;
  gl_Position = vec4(position, 0.0, 1.0);
  vTextureCoord = aPosition * (uOutputFrame.zw * uInputSize.zw);
}`;

// Full-screen pass: paper fibres (2-octave value noise), fine grain, vignette.
const FRAG = `in vec2 vTextureCoord;
out vec4 finalColor;
uniform sampler2D uTexture;
uniform vec2 uRes;
uniform float uGrain;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p){ vec2 i = floor(p); vec2 f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(hash(i), hash(i+vec2(1.,0.)), f.x), mix(hash(i+vec2(0.,1.)), hash(i+vec2(1.,1.)), f.x), f.y); }
void main(void){
  vec4 c = texture(uTexture, vTextureCoord);
  vec2 px = gl_FragCoord.xy / uGrain;
  float fib = vnoise(px * vec2(0.035, 0.22)) * 0.6 + vnoise(px * 0.011) * 0.4;
  float gr = hash(floor(px * 0.75));
  vec2 uv = gl_FragCoord.xy / uRes - 0.5;
  float vig = smoothstep(0.35, 0.95, length(uv * vec2(1.05, 1.0)) * 1.25);
  vec3 col = c.rgb;
  col *= 1.0 + (fib - 0.5) * 0.10 + (gr - 0.5) * 0.06;
  col *= mix(1.0, 0.72, vig);
  col = mix(col, col * vec3(1.02, 0.97, 0.88), vig);
  finalColor = vec4(col, c.a);
}`;

export interface SceneOpts {
  W: number; // logical width
  H: number;
  pixelW: number; // drawing-buffer size, for the shader
  pixelH: number;
  resolution: number;
  fontFamily: string;
  shader: boolean;
}

export class Scene {
  root = new Container();
  private dyn = new Graphics();
  private label: Text;
  private label2: Text;
  private readout: Text;
  private S: number;
  private OX: number;
  private OY: number;
  private fmt = new Intl.NumberFormat('ar-EG-u-nu-arab', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  private lastReadout = '';
  shapeCount = 0;

  constructor(o: SceneOpts) {
    const { W, H } = o;
    this.S = Math.min((W - 44) / (WORLD_X1 - WORLD_X0), (H - 64 - 52) / (WORLD_Y1 - WORLD_Y0));
    this.OX = W / 2 - this.S * ((WORLD_X0 + WORLD_X1) / 2);
    this.OY = H - 52 + this.S * WORLD_Y0;

    const paper = new Graphics().rect(0, 0, W, H).fill(PAPER);
    const orn = new Graphics();
    this.shapeCount = buildOrnaments(orn, W, H);
    const fixed = new Graphics();
    this.shapeCount += this.buildStatic(fixed);

    const mk = (size: number, weight: '400' | '700', fill: number) =>
      new Text({
        text: '',
        style: { fontFamily: o.fontFamily, fontSize: size, fontWeight: weight, fill, align: 'right', padding: Math.ceil(size * 0.6) },
        resolution: o.resolution,
      });
    this.label = mk(22, '700', INK);
    this.label.text = RLM + 'خزّان الماء' + RLM;
    this.label.anchor.set(0.5, 1);
    this.label.position.set(this.x(A_X0 + A_W / 2), this.y(A_Y0 + A_H) - 2);
    this.label2 = mk(18, '400', 0x7a3b1d);
    this.label2.text = RLM + 'الأسطوانة' + RLM;
    this.label2.anchor.set(0, 0.5);
    this.label2.position.set(this.x(PIVOT_X) + 14, this.y(0.62));
    this.readout = mk(20, '400', INK);
    this.readout.anchor.set(1, 0.5); // right-aligned: RTL text starts at the right edge
    this.readout.position.set(this.x(WORLD_X1) - 16, this.y(A_Y0 + A_H * 0.72));

    this.root.addChild(paper, orn, fixed, this.dyn, this.label, this.label2, this.readout);

    if (o.shader) {
      const f = new Filter({
        glProgram: GlProgram.from({ vertex: VERT, fragment: FRAG, name: 'paper-grain' }),
        resources: {
          paperUniforms: {
            uRes: { value: new Float32Array([o.pixelW, o.pixelH]), type: 'vec2<f32>' },
            uGrain: { value: o.resolution, type: 'f32' },
          },
        },
        resolution: o.resolution,
        antialias: 'on',
      });
      this.root.filters = [f];
      this.root.filterArea = new Rectangle(0, 0, W, H);
    }
  }

  setFontFamily(family: string): void {
    for (const t of [this.label, this.label2, this.readout]) {
      t.style.fontFamily = family;
    }
  }

  private x(wx: number): number { return this.OX + wx * this.S; }
  private y(wy: number): number { return this.OY - wy * this.S; }

  /** Static apparatus parts: vessel walls, stand, pivot post. Returns shape count. */
  private buildStatic(g: Graphics): number {
    const S = this.S;
    const wall = Math.max(2, S * 0.008);
    // vessel B (open top)
    g.moveTo(this.x(0), this.y(B_H)).lineTo(this.x(0), this.y(0)).lineTo(this.x(B_W), this.y(0)).lineTo(this.x(B_W), this.y(B_H))
      .stroke({ width: wall, color: COPPER, join: 'round', cap: 'round' });
    g.rect(this.x(-0.02), this.y(0) + wall / 2, (B_W + 0.04) * S, 0.02 * S).fill(INK);
    // tank A
    g.moveTo(this.x(A_X0), this.y(A_Y0 + A_H)).lineTo(this.x(A_X0), this.y(A_Y0)).lineTo(this.x(A_X0 + A_W), this.y(A_Y0))
      .lineTo(this.x(A_X0 + A_W), this.y(A_Y0 + A_H)).stroke({ width: wall, color: COPPER, join: 'round', cap: 'round' });
    // tank A stand (two legs + shelf)
    g.rect(this.x(A_X0 - 0.02), this.y(A_Y0) + wall / 2, (A_W - JET_X + A_X0 * 0 + 0.0) * S, 0.018 * S).fill(INK);
    g.rect(this.x(A_X0 - 0.01), this.y(A_Y0 - 0.018), 0.016 * S, (A_Y0 - 0.018) * S).fill({ color: INK, alpha: 0.9 });
    g.rect(this.x(-0.045), this.y(A_Y0 - 0.018), 0.016 * S, (A_Y0 - 0.018) * S).fill({ color: INK, alpha: 0.9 });
    // spout under the orifice
    g.rect(this.x(JET_X) - 0.008 * S, this.y(A_Y0) , 0.016 * S, 0.02 * S).fill(BRASS);
    // pivot post right of B
    g.poly([this.x(PIVOT_X) - 0.012 * S, this.y(0) + 0.02 * S, this.x(PIVOT_X) - 0.006 * S, this.y(PIVOT_Y), this.x(PIVOT_X) + 0.006 * S, this.y(PIVOT_Y), this.x(PIVOT_X) + 0.012 * S, this.y(0) + 0.02 * S]).fill(INK);
    g.rect(this.x(PIVOT_X) - 0.05 * S, this.y(0) + 0.008 * S, 0.1 * S, 0.016 * S).fill(INK);
    // graduation marks on B every 10 cm
    for (let i = 1; i <= 10; i++) {
      g.moveTo(this.x(B_W), this.y(i * 0.1)).lineTo(this.x(B_W) - (i % 5 === 0 ? 0.03 : 0.018) * S, this.y(i * 0.1)).stroke({ width: 1, color: INK, alpha: 0.6 });
    }
    return 18;
  }

  /** Redraw everything that moves. `st` is the interpolated state; `t` is wall time in s (visual only). */
  update(st: Float64Array, flowing: boolean, t: number): void {
    const g = this.dyn;
    const S = this.S;
    g.clear();
    const h1 = st[IV1] / A1;
    const h2 = st[IV2] / A2;
    const th = st[ITH];

    // --- water in A and B: wave polygons (visual only, Math.sin allowed here) ---
    this.water(g, A_X0, A_W, A_Y0, h1, t, flowing ? 0.003 : 0.0012, 0.0);
    this.water(g, 0, B_W, 0, h2, t, flowing ? 0.006 : 0.0015, 1.7);

    // --- falling stream ---
    if (flowing && h1 > 0) {
      const top = A_Y0 - 0.02;
      const bot = h2 > 0.002 ? h2 : 0;
      const w0 = 0.006 * S, w1 = 0.0035 * S;
      const xs = this.x(JET_X);
      const wob = Math.sin(t * 23) * 0.6;
      g.poly([xs - w0 / 2, this.y(top), xs + w0 / 2, this.y(top), xs + w1 / 2 + wob, this.y(bot), xs - w1 / 2 + wob, this.y(bot)]).fill({ color: WATER, alpha: 0.9 });
      g.moveTo(xs - w0 * 0.15, this.y(top)).lineTo(xs - w1 * 0.1 + wob, this.y(bot)).stroke({ width: 1, color: WATER_HI, alpha: 0.8 });
      // splash rings
      for (let i = 0; i < 3; i++) {
        const ph = (t * 1.6 + i / 3) % 1;
        g.ellipse(xs, this.y(bot) - 1, (0.006 + ph * 0.03) * S, (0.002 + ph * 0.006) * S).stroke({ width: 1, color: WATER_HI, alpha: 0.7 * (1 - ph) });
      }
    }

    // --- float, rod, lever, counterweight ---
    const yf = Y0 + LF * th; // same linearised link as the sim
    const fx = this.x(FLOAT_X - FLOAT_W / 2), fw = FLOAT_W * S;
    g.roundRect(fx, this.y(yf + HF), fw, HF * S, 4).fill(BRASS).stroke({ width: 1.5, color: INK });
    g.moveTo(fx + 3, this.y(yf + HF * 0.5)).lineTo(fx + fw - 3, this.y(yf + HF * 0.5)).stroke({ width: 1, color: INK, alpha: 0.5 });
    const endFy = PIVOT_Y + LF * th; // float-side end of the lever (rises with theta)
    const endCy = PIVOT_Y - LC * th;
    const xF = this.x(FLOAT_X), xP = this.x(PIVOT_X), xC = this.x(PIVOT_X + LC);
    g.moveTo(xF, this.y(yf + HF)).lineTo(xF, this.y(endFy)).stroke({ width: 2, color: INK });
    g.moveTo(xF, this.y(endFy)).lineTo(xC, this.y(endCy)).stroke({ width: Math.max(3, 0.012 * S), color: 0x7a3b1d, cap: 'round' });
    g.circle(xP, this.y(PIVOT_Y), 0.014 * S).fill(BRASS).stroke({ width: 1.5, color: INK });
    g.circle(xF, this.y(endFy), 0.006 * S).fill(INK);
    g.moveTo(xC, this.y(endCy)).lineTo(xC, this.y(endCy - 0.05)).stroke({ width: 1.5, color: INK });
    g.poly([xC - 0.022 * S, this.y(endCy - 0.05), xC + 0.022 * S, this.y(endCy - 0.05), xC + 0.03 * S, this.y(endCy - 0.11), xC - 0.03 * S, this.y(endCy - 0.11)]).fill(0x5d5d63).stroke({ width: 1.5, color: INK });

    // --- read-out (texture re-upload only when the string changes) ---
    const txt = RLM + 'المنسوب: ' + this.fmt.format(h1 * 100) + ' سم' + RLM;
    if (txt !== this.lastReadout) {
      this.lastReadout = txt;
      this.readout.text = txt;
    }
  }

  private water(g: Graphics, x0: number, w: number, y0: number, h: number, t: number, amp: number, phase: number): void {
    if (h <= 0.0005) return;
    const N = 24;
    const a = Math.min(amp, h * 0.5);
    const pts: number[] = [this.x(x0), this.y(y0)];
    const top: number[] = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      const wv = Math.sin(u * 9.0 + t * 3.1 + phase) + 0.5 * Math.sin(u * 17.0 - t * 4.7 + phase * 2.0) + 0.25 * Math.sin(u * 31.0 + t * 7.3);
      const px = this.x(x0 + u * w), py = this.y(y0 + h + a * wv);
      pts.push(px, py);
      top.push(px, py);
    }
    pts.push(this.x(x0 + w), this.y(y0));
    g.poly(pts).fill({ color: WATER, alpha: 0.82 });
    g.poly(top, false).stroke({ width: 1.5, color: WATER_HI, alpha: 0.9 });
  }
}
