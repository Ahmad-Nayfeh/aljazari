# VALIDATION — the simulation against hand calculations

Run: `cd game && npm test` (39 checks, about 2 s). Play-through of the levels in a real browser: `node tools/play.mjs <level> <chip> <out.png>`. Built-app checks: `node tools/check.mjs`.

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

## Checks, Machine 2 (`tests/kaffa.test.ts`)
| # | What | Hand calculation |
|---|---|---|
| K1 | Tip charge | moment balance m(x_b − x_p) + ρV(L·y/(3H) − x_p) = 0 with y = H√(V/V_cap) → 300 mL at a 30 mm axle |
| K2 | Rotated-wedge water routine | equals the closed form at rest (level and centroid to 1e-6 m) |
| K3 | Dynamic run | tips at the closed-form charge, falls back within 1.5 s, leaves < 5 mL |
| K4 | Axle position | charge rises as the axle moves forward; at 34 mm it brims over and never tips |
| K5 | Draining tank | first tip at 450 ± 10 s; ratio of second to first interval = (√0.0875 − √0.075)/(√0.1 − √0.0875) within 3 % |
| K6 | Hook | releases at V = (m·b/a − m_glass)/ρ for 300, 500, 700 g; never at 900 g |
| K7 | Rolling | time down the channel = √(2d / (g(sin θ − c_rr))) |
| K8 | Conservation | wine leaving the tank = bucket + trough + glass + spilt, to 1e-9 m³ |
| K9 | Determinism | same hash twice, equal to the recorded one |
| K10 | Four servings with the servant pushed back; water conserved between tank, bucket, trough, glasses and floor | four glasses > 280 mL, each within 30 s of k × 450 s; balance closes to 2 mL; under 60 mL wasted |

## Checks, Machine 3 (`tests/elephant.test.ts`)
| # | What | Hand calculation |
|---|---|---|
| E1 | Empty draft of the bowl | spherical cap π D²(3R − D)/3 displaces M/ρ |
| E2 | Sink time | equals an independent quadrature of dV / Q(head) (4000 slices) within 0.5 % |
| E3 | Reference design | 2.2 mm hole → 1800 ± 30 s |
| E4 | Falling head | pen is half-way before 45 % of the time |
| E5 | Serpent | outcome for 5, 10, 40, 120, 200 g matches three hand rules: tips if ball torque > tail torque + friction; lifts if ball work − chain work − friction work − tail work > 0; returns if tail torque at the lower stop > friction |
| E6 | Whole loop | four strokes, each within 60 s of n × 30 min, bowl refloats by itself |
| E7 | Determinism | same hash twice, equal to the recorded one |
| E8 | The Balance: holds if lead·g·4 cm > 0.004 N·m; turned if ball·g·5 cm + 0.004 > lead·g·4 cm | 15 g alternates (1,−1,1); 5 g and 150 g send every ball the same way |
| E9 | Centre chain: bowl travel 71 mm while filling, 150 mm more to the floor, release needs 20 mm of pull | 4 cm slack: the bowl hangs; 12 cm: full cycle; 26 cm: no ball released |

## Results through the real interface (2026-12-05)
| Level | Input | Result |
|---|---|---|
| 1.1 | 2.6 mm, 13 cm | founders at 9 min 17 s, whistles |
| 1.2 | 1.0 mm | 60:02, passes; 1.4 mm → 31:14, "28 min 46 s early" |
| 1.3 | 20 cm | 60:02 but whistle drowned; 13 cm → whistle 5.8 s, passes |

| 2.1 | axle 26 / 30 / 34 mm | 211 mL too little / 301 mL passes / brims over |
| 2.2 | drip 1.0 mm | 7:31, second interval 29 s longer, passes; 0.9 mm → 9:14, late |
| 2.3 | 150 / 300 / 500 / 700 / 900 g | leaves empty / 90 mL / 189 mL / 288 mL passes / never leaves |

| 3.1 | 2.2 mm | sinks at 30:01, passes |
| 3.2 | 5 / 40 / 120 / 200 g | never returns / works / stalls / never tips |
| 3.3 | 2.2 mm + 40 g | four strokes, last 18 s from true, passes; 2.6 mm → 21:39, early; 5 g → stays head-down |

## Not validated
- No comparison with a physical model. The numbers are textbook hydraulics, not an experiment.
- The whistle is an air-flow threshold (jet speed), not an acoustic model.
- Machine 2: water in the bucket is treated as level at every instant (no sloshing); the pipe is a short tube with a fixed coefficient 0.6; the hook has no friction; the trolley has no inertia of wheels.
- Machine 3: the chain load is a constant torque over the lift, not a computed tilt of the bowl; the ball's fall and its roll to the cymbal are fixed times, not dynamics; the serpent's numbers have wide uncertainty (`research/ROUND_3.md`).
- Surface ripples and bubbles are decoration and take no part in the simulation.

## Added 2026-12-05 (second pass)
- Boat with ballast: time ratio for 300 g of lead against none equals (free volume ratio) / sqrt(mass ratio) within 1 % (`tests/boat.test.ts`, B-cargo).
- Through the real interface: 1.4 (1.0 mm, 13 cm, 300 g) → 40:34, whistle 5.8 s; 2.4 (0.7 mm, 35 cm, 30 mm, 700 g) → four glasses, worst 13 s, 41 mL wasted; 3.3 (15 g) → right, left, right, left; 3.4 (2.2 mm, 40 g, 15 g) → last stroke 18 s off; 3.5 (2.2 mm, 40 g, 15 g, trim 2 g) → twelve strokes, worst 4 s off.
- Lighthouse, mobile, home page: performance 100, accessibility 100 (software rendering; WebGL starts at first touch).
- Still not validated: any real device, Firefox, Safari, a human player.
