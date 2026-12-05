// Hydraulic laws shared by all machines. SI units. Sources: research/round1/B_physics.md,
// research/round2/scripts/p2_cd.py.
import { exp, PI } from './detmath.ts';

export const G = 9.81; // m/s^2
export const RHO = 1000; // water, kg/m^3
export const NU = 1.0e-6; // kinematic viscosity of water at 20 C, m^2/s
export const SIGMA = 0.0728; // surface tension of water at 20 C, N/m
export const RHO_AIR = 1.2; // kg/m^3
export const RHO_BRASS = 8500; // kg/m^3

export function circleArea(d: number): number {
  return (PI * d * d) / 4;
}

/**
 * Discharge coefficient of a small sharp-edged orifice as a function of Reynolds number.
 * Fit of Merritt's (1967) curve by Wu, Burton & Schoenau (2002):
 *   Cd = 0.61 (1 + 1.07 e^(-0.126 s) - 2.07 e^(-0.246 s)),  s = sqrt(Re),  Re = (Q/a) d / nu.
 * Re contains Cd, so two fixed-point passes are made from Cd = 0.61 (deterministic, converged to <0.1 %
 * for Re > 50). vIdeal = sqrt(2 g h).
 */
export function cdOrifice(vIdeal: number, d: number): number {
  const reh = (vIdeal * d) / NU;
  let cd = 0.61;
  for (let i = 0; i < 3; i++) {
    const s = Math.sqrt(cd * reh);
    cd = 0.61 * (1 + 1.07 * exp(-0.126 * s) - 2.07 * exp(-0.246 * s));
  }
  return cd;
}

/** Volume flow (m^3/s) through a sharp-edged hole of diameter d under head h (m). cdConst > 0 overrides the Re model. */
export function orificeFlow(h: number, d: number, cdConst = 0): number {
  if (h <= 0 || d <= 0) return 0;
  const v = Math.sqrt(2 * G * h);
  const cd = cdConst > 0 ? cdConst : cdOrifice(v, d);
  return cd * circleArea(d) * v;
}

/** Head (m) needed to push water through a DRY hole of diameter d against surface tension: 4 sigma / (rho g d). */
export function capillaryHead(d: number): number {
  return (4 * SIGMA) / (RHO * G * d);
}

/** Air volume flow (m^3/s) through an opening of area a under pressure difference dp (Pa). */
export function airFlow(dp: number, a: number, cd: number): number {
  if (dp <= 0) return 0;
  return cd * a * Math.sqrt((2 * dp) / RHO_AIR);
}
export function airSpeed(dp: number): number {
  return dp <= 0 ? 0 : Math.sqrt((2 * dp) / RHO_AIR);
}
