// Deterministic fixed-step simulation of the common prototype scene.
// CONTRACT: SIM_SPEC.md. Any change here must be mirrored there (and in the Godot port).
// Rules: only + - * / and Math.sqrt; every statement holds at most ONE arithmetic
// operation so that no compiler can fuse or reorder anything.

// ---- primary constants (literals) ----
export const G = 9.81;
export const RHO = 1000.0;
export const CD = 0.61;
export const PI = 3.141592653589793;
export const A1 = 0.04;
export const H1_0 = 0.5;
export const D_OR = 0.006;
export const A2 = 0.02;
export const MF = 0.3;
export const AF = 0.008;
export const HF = 0.08;
export const C_DAMP = 2.0;
export const LF = 0.15;
export const MC = 0.1;
export const LC = 0.2;
export const I_LEVER = 0.004;
export const TH_MAX = 0.35;
export const TH_MIN = -0.35;
export const Y0 = 0.06;
export const STEP_OPEN = 120;
export const STEP_CLOSE = 2000;
export const STEP_REOPEN = 5000;

// ---- derived constants (one operation per line, in this order) ----
export const DT = 1.0 / 120.0;
const c01 = PI * D_OR;
const c02 = c01 * D_OR;
export const A_OR = c02 / 4.0;
export const CD_A = CD * A_OR;
export const TWO_G = 2.0 * G;
const c03 = RHO * G;
export const K_BUOY = c03 * AF;
export const MF_G = MF * G;
const c04 = MC * G;
export const TAU_CW = c04 * LC;
const c05 = MF * LF;
const c06 = c05 * LF;
const c07 = MC * LC;
const c08 = c07 * LC;
const c09 = I_LEVER + c06;
export const I_EFF = c09 + c08;
export const V1_0 = A1 * H1_0;

// state layout
export const IV1 = 0;
export const IV2 = 1;
export const ITH = 2;
export const IOM = 3;
export const NSTATE = 4;

export function initState(s: Float64Array): void {
  s[IV1] = V1_0;
  s[IV2] = 0.0;
  s[ITH] = TH_MIN;
  s[IOM] = 0.0;
}

export function valveOpen(n: number): boolean {
  if (n < STEP_OPEN) return false;
  if (n < STEP_CLOSE) return true;
  if (n < STEP_REOPEN) return false;
  return true;
}

/** Advance the state by one step. `n` is the 0-based index of the step being taken. */
export function step(s: Float64Array, n: number): void {
  const V1 = s[IV1];
  const V2 = s[IV2];
  const th = s[ITH];
  const om = s[IOM];

  // 1. levels at start of step
  const h1 = V1 / A1;
  const h2 = V2 / A2;

  // 2. orifice flow (free discharge, head = h1), donor-limited
  let dV = 0.0;
  if (valveOpen(n) && h1 > 0.0) {
    const t1 = TWO_G * h1;
    const t2 = Math.sqrt(t1);
    const q = CD_A * t2;
    dV = q * DT;
    if (dV > V1) dV = V1;
  }

  // 3. float + lever (one DOF theta), semi-implicit Euler
  const t3 = LF * th;
  const yf = Y0 + t3;
  let sub = h2 - yf;
  if (sub < 0.0) sub = 0.0;
  if (sub > HF) sub = HF;
  const vf = LF * om;
  const fb = K_BUOY * sub;
  const fd = C_DAMP * vf;
  const t4 = fb - MF_G;
  const F = t4 - fd;
  const t5 = F * LF;
  const tau = t5 + TAU_CW;
  const alpha = tau / I_EFF;
  const t6 = alpha * DT;
  let om1 = om + t6;
  const t7 = om1 * DT;
  let th1 = th + t7;
  if (th1 > TH_MAX) {
    th1 = TH_MAX;
    if (om1 > 0.0) om1 = 0.0;
  }
  if (th1 < TH_MIN) {
    th1 = TH_MIN;
    if (om1 < 0.0) om1 = 0.0;
  }

  // 4. commit
  s[IV1] = V1 - dV;
  s[IV2] = V2 + dV;
  s[ITH] = th1;
  s[IOM] = om1;
}

// ---- FNV-1a 64-bit over the raw little-endian bytes of the state ----
const FNV_OFFSET = 0xcbf29ce484222325n;
const FNV_PRIME = 0x100000001b3n;
const MASK64 = 0xffffffffffffffffn;

export function hashState(s: Float64Array): string {
  const dv = new DataView(new ArrayBuffer(s.length * 8));
  for (let i = 0; i < s.length; i++) dv.setFloat64(i * 8, s[i], true);
  let h = FNV_OFFSET;
  for (let i = 0; i < dv.byteLength; i++) {
    h = h ^ BigInt(dv.getUint8(i));
    h = (h * FNV_PRIME) & MASK64;
  }
  return h.toString(16).padStart(16, '0');
}

export function hexOfDouble(x: number): string {
  const dv = new DataView(new ArrayBuffer(8));
  dv.setFloat64(0, x, false);
  return dv.getBigUint64(0, false).toString(16).padStart(16, '0');
}

export interface DetResult {
  hashes: { step: number; hash: string }[];
  checkpoints: { step: number; state: string[]; hex: string[] }[];
}

/** Headless run used by all determinism measurements. */
export function runDeterminism(total: number, every: number, checkpointSteps: number[]): DetResult {
  const s = new Float64Array(NSTATE);
  initState(s);
  const out: DetResult = { hashes: [], checkpoints: [] };
  for (let n = 0; n < total; n++) {
    step(s, n);
    const done = n + 1;
    if (done % every === 0) out.hashes.push({ step: done, hash: hashState(s) });
    if (checkpointSteps.indexOf(done) >= 0) {
      out.checkpoints.push({
        step: done,
        state: Array.from(s, (x) => x.toPrecision(17)),
        hex: Array.from(s, hexOfDouble),
      });
    }
  }
  return out;
}

export function derivedConstants(): Record<string, number> {
  return { DT, A_OR, CD_A, TWO_G, K_BUOY, MF_G, TAU_CW, I_EFF, V1_0 };
}
