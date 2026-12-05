# VALIDATION — the simulation against hand calculations

Run: `cd game && npm test` (17 checks, about 1.5 s). Play-through of the levels in a real browser: `node tools/play.mjs <level> <chip> <out.png>`. Built-app checks: `node tools/check.mjs`.

## Rules that keep it honest
- Fixed step 1/120 s; the same inputs always give the same state hash (recorded in `tests/boat.test.ts`).
- Simulation code may use only + − × ÷, `Math.sqrt`, `Math.floor` and our own `exp/sin/cos` (`src/sim/detmath.ts`). `tests/lint-sim.test.ts` fails the build if any other `Math.*` appears in `src/sim/`.
- Same hash was obtained in V8 and QuickJS during prototyping (`research/TECH_PROTOTYPES.md`).

## Checks
| # | What | Hand calculation | Test |
|---|---|---|---|
| 1 | Own exp, sin, cos | agree with `Math.*` to 1e-13 | detmath |
| 2 | Capillary start head of a dry 1 mm hole | 4σ/(ρ g d) = 29.7 mm | hydraulics V4 |
| 3 | Torricelli, constant Cd | 6 mm hole, 0.5 m head, Cd 0.61 → 54.02 mL/s | hydraulics |
| 4 | Cd(Re) curve | → 0.61 at high Re, peak ≈ 0.69, falls at low Re | hydraulics |
| 5 | Boat sink time, constant Cd | T = (A·H − m/ρ) / (Cd·a·√(2 g m/(ρ A))) | boat V5 |
| 6 | Inflow head of a floating box | constant, = m/(ρ A) | boat |
| 7 | Reference design | 1.0 mm hole → one hour within 1 min | boat |
| 8 | Real Cd(Re) | sink time = fill volume / flow | boat |
| 9 | Sensitivity | time ∝ d^(−1.9 … −2.0) | boat |
| 10 | Dry 0.8 mm hole | needs 37 mm, only 25 mm available → does not start; wet starts | boat |
| 11 | Whistle | longest at shoulder depth; silenced when the head is covered | boat |
| 12 | Determinism | two runs, same hash, equal to the recorded one | boat |

## Results through the real interface (2026-12-05)
| Level | Input | Result |
|---|---|---|
| 1.1 | 2.6 mm, 13 cm | founders at 9 min 17 s, whistles |
| 1.2 | 1.0 mm | 60:02, passes; 1.4 mm → 31:14, "28 min 46 s early" |
| 1.3 | 20 cm | 60:02 but whistle drowned; 13 cm → whistle 5.8 s, passes |

## Not validated
- No comparison with a physical model. The numbers are textbook hydraulics, not an experiment.
- The whistle is an air-flow threshold (jet speed), not an acoustic model.
- Surface ripples and bubbles are decoration and take no part in the simulation.
