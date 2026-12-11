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

## Checks, Machine 4 (`tests/fountain.test.ts`), added 2026-12-10
F1 standing head settles at (Q / cd a)² / 2g (1.556 m by hand for 8 mm). F2 a narrower nozzle runs the compartment over, a wider one leaves the water in the pipe. F3 landing distance of a curved jet against the ballistic hand calculation. F4 water is conserved (supply = both shapes + standing water + buckets + waste). F5 the hour: two litres through the onyx under the funnel's head; the second hour equals the first. F6 the changeover: a small compartment runs over when the bucket empties into it, a large one keeps the old shape alive. F7 determinism (same hash).

## Checks, Machine 5 (`tests/pump.test.ts`)
P1 piston travel a·r/√(L² − r²) (4.036 cm for r = 8 cm). P2 by hand, two cylinders deliver two swept volumes a turn less slip (7.53 L; 71.9 L/min at 1 rad/s); the 19.6 L riser fills first (16 s). P3 one cylinder gives half. P4 the four ways of fitting the flaps: works, runs dry, locks, pumps backwards. P5 no suction above about 10 m. P6 a dowel too far out strikes the cylinder end. P7 a weak stream stalls a low gear; each stream has a best gear. P8 energy: water power delivered is below what the paddles take. P9 determinism.

## Checks, Machine 6 (`tests/peacock.test.ts`)
Q1 nothing leaves the beak until 0.3 L has come down from the tail. Q2 the siphon empties the body to its mouth; volume conserved to 1e-9 m³; 2.45 L stands 24.5 cm deep in the pedestal. Q3 siphon flow equals cd·a·√(2g(h + drop)). Q4 narrow bore pours long, wide short, too wide never primes. Q5 float height against the slave's time. Q6 the larger vessel needs different answers. Q7 determinism.

## Checks, Machine 7 (`tests/beaker.test.ts`)
B1 a straight vessel empties in (2A / cd·a·√2g)(√(H+e) − √e) = 14 h 30 min by hand. B2 its first hour falls about three times as far as its last. B3 twice the bore area, half the time. B4 the fourth-root shape falls by equal steps (under 3 %), and the text's proportions fit it. B5 the pen turns (fall) / (π × pulley diameter). B6 the commission's smaller beaker. B7 determinism.

## Results through the real interface (2026-12-10)
| Level | Input | Result |
|---|---|---|
| 4.1 | 8 mm / 7 mm / 12 mm | 1.29 m passes / runs over / 0.26 m |
| 4.3 | 10 cm / 7 cm / 28 cm | dies in 26 s passes / runs over / 52 s |
| 4.4 | 1.0 mm | changes at 59:11, second hour 59:11 |
| 4.5 | 10 mm, 4.5 mm, 14 cm, 0.8 mm | rod 1.38 m, arcs 1.24 m, changeover 27 s, passes |
| 5.1 | the four flap fittings | reaches the top in 16 s / dry / locked / backwards |
| 5.2 | 4 / 8 / 10 / 12 cm | 42 L / 65 L passes / 61 L / strikes |
| 5.3 | 1.5 / 3 / 4 | stalls with 9.2 m of water in the pipe / 31 L passes / 27 L |
| 5.4 | 6 + 4 cm / 2 + 8 cm / 3 + 10 cm / 1.5 + 10 cm | 34 L / 146 L passes / 141 L passes / stalls |
| 6.1 | 14 / 4 / 6 / 8 mm | weeps / 3 min 27 s / 1 min 34 s passes / 54 s |
| 6.2 | 10+26 / 6+24 / 6+22 / 4+24 cm | soap late / passes / towel 13 s early / soap at 13 s |
| 6.3 | 8 mm, 7 cm, 23 cm | 1 min 13 s, soap at 19 s, towel at the end, passes; 10 mm → 57 s, too short |
| 7.1 | 1.8 / 1.4 mm | 8:46 / 14:30 passes (falls 5.4 cm and 1.7 cm) |
| 7.2 | 50+50 / 25+43 cm | 3.4 against 1.0 cm / 3.4–3.5 cm passes |
| 7.3 | 20 / 14 / 16 cm | pen at 11.5 h / 16.5 h / one round, passes |
| 7.4 | 19, 32, 0.8, 14 | 14:27, equal hours, one round, passes |

Also on 2026-12-10: `tools/smoke.mjs` opened all 29 levels in both languages (58 screens) and both started: no script error, no missing text, no page taller than a 390 × 844 screen. `tools/check.mjs` on the built app: cold start 140 ms, offline reload works, frame script time p95 6.7 ms at 4× CPU throttle. Lighthouse (mobile, home page): performance 100, accessibility 100.

## Machine 8 (castle clock water train): checks C1–C8, 2026-12-11
| Check | Hand calculation | Simulation |
|---|---|---|
| C1 flow at Cancer | a = 2.2698 mm², v = √(2 × 9.81 × 0.135) = 1.6275 m/s, Cd 0.613: 8.15 L/h = 10.0 kayl of 0.816 L | 10.0 kayl in the first hour |
| C2 the longest day | 145 kayl ÷ 10 = 14.5 h | twelfth door at 14 h 29 min; worst door 0.1 min from its hour |
| C3 float valve | gap needed for 2.27 mL/s at 1.5 m: 2.27e-6 ÷ (0.6 × π × 0.015 × 0.5 × 5.5) ≈ 0.03 mm; near empty ≈ 0.25 mm | the chamber's level never leaves a band of 0.3 mm |
| C4 no chamber | time for a twelfth goes as √(h₁ + e) − √(h₂ + e), e = 0.185 m: last ÷ first = 0.12666 ÷ 0.04908 = 2.58 | 2.58 |
| C5 the night | √(31.5 ÷ 13.5) = 1.528 against 14.5 ÷ 9.5 = 1.526 | night's twelfth door at 24 h 01 min |
| C6 the scale | first of Taurus, 13.15 h: head 13.5 × (14.5 ÷ 13.15)² = 16.41 cm; cos θ = (22.5 − 16.41) ÷ 9; θ = 47.5° | 48° → worst door 0.5 min; 60° → 34 min early |
| C7 another latitude | r = top × ((L ÷ (24 − L))² − 1) ÷ 2: 9.0 cm for 14½ h, 11.2 cm for 15 h with a head of 12.6 cm | passes with 11.2 cm; with 8.9 cm the night runs over by more than half an hour |
| C8 determinism | — | same bits on two runs |

Played through the interface on 2026-12-11:
| Level | Choice | Result |
|---|---|---|
| 8.1 | no chamber 1.1 mm / chamber 1.7 mm / chamber 1.5 mm | first door at 0:50, last hour 2:09 / passes at 14:30 / not finished four hours after sunset |
| 8.2 | 60° / 48° / 42° | 34 min early / passes at 13:08 / 16 min late |
| 8.3 | 5 / 9 / 11 cm | night ends 25:31 / passes (14:30 and 24:02) / 23:29 |
| 8.4 | 1.7 mm + 12.6 cm + 11.2 cm / 1.6 + 16.1 + 14.3 / 1.8 + 11.0 + 9.0 / 1.7 + 12.6 + 14.3 | passes (15:00, 24:03) / passes (15:00, 24:02) / day 41 min early / night ends early |

Not validated, Machine 8: the tap's conical valve is a linear opening with a constant coefficient; the real float has weight and friction and would hunt or stick; the onyx's coefficient follows the same Re fit as Machine 1; evaporation and temperature are ignored; nothing has been compared with a physical model. The small lateness of the night (1–3 min) comes from the coefficient changing with the stronger flow.

## Not validated, Machines 4–7
- Machine 4: jets are ballistic with a fixed efficiency (0.85), no air drag or break-up; the changeover is a fixed kick, not a computed swing.
- Machine 5: the water is rigid (no water hammer, no air vessel); the wheel is a single thrust coefficient; valves open and shut instantly; friction is one constant torque.
- Machine 6: the priming rule (half a bore above the bend) is a threshold standing in for two-phase flow in the bend; surface tension is ignored.
- Machine 7: the coefficient of discharge is constant (0.605) down to an empty beaker; a real small orifice changes with head and temperature.
- None of the four has been compared with a physical model.

## Machine 9 (perpetual flute with two tipping buckets): checks F1–F9, 2026-12-11
| Check | Hand calculation | Simulation |
|---|---|---|
| F1 length of one phrase | funnel 6.67 cm deep over a 10 cm spout, 10 mm bore, Cd 0.6; the air through a 3 mm windway costs a factor √(1 + c²k) = 1.053: t = 2 A (√0.1667 − √0.1) × 1.053 ÷ (4.712e-5 × 4.429) = 27.9 s | flow ends between 27.4 and 29.4 s; the flute speaks for 26.6 s |
| F2 air speed | 80.9 mL/s ÷ (0.7 × 7.069 mm²) = 16.4 m/s | peak 16.2 m/s |
| F3 limits | 2 mm windway: above 28 m/s; 6 mm: below 6 m/s | shrieks for more than 5 s; never speaks |
| F4 the siphon's bend | 2.0 L in a 100 cm² tank stands at 20 cm, the height of the bend | 2.0 L never starts the siphon; 2.2 L does, and the tank empties to the siphon's mouth |
| F5 emptying time | 2 A (√0.32 − √0.11) ÷ (0.55 × 113.1 mm² × 4.429) = 17.0 s | between 14 and 20 s |
| F6 conservation | supplied = held + run out + spilled | equal to nine decimal places |
| F7 taking turns | 2.2 L at 80 mL/s: a bucket every 27.5 s, a phrase of 27 s | no silence over 2 s; the flutes alternate; each tank empty at its turn |
| F8 wrong supply | 50 mL/s: 44 s to fill against 27 s of sound; 110 mL/s: 20 s against 27 + 17 | silence over 10 s; more than a litre still in the tank |
| F9 determinism | — | same bits on two runs |

Played through the interface on 2026-12-11:
| Level | Choice | Result |
|---|---|---|
| 9.1 | 16 + 2 mm / 10 + 3 / 10 + 4 / 10 + 5 / 12 + 3 / 6 + 2 | shrieks 21 s / passes, 27 s / passes, 26 s / speaks 1.8 s then dies / 19 s, too short / 73 s, too long |
| 9.2 | 2.0 L + 20 mm / 2.2 + 12 / 2.4 + 8 / 2.0 + 12 / 2.4 + 16 | siphon trickles, never pulls / passes, shortest 27 s / too narrow, 0.5 L left / one charge does not reach the bend / passes |
| 9.3 | 50 / 65 / 80 / 95 / 110 mL/s | silence 17 s / 6.9 s / passes (0.6 s) / passes (0.0 s) / tank still holds 1.4 L |
| 9.4 | 10 + 4 + 16 + 80 / 6 + 2 + 10 + 40 / 8 + 3 + 10 + 65 / 8 + 2 + 12 + 80 / 6 + 2 + 12 + 30 / 10 + 3 + 12 + 50 | shortest 25 s / passes (72 s, 0.0 s) / passes (40 s, 0.0 s) / 1.9 L left / silence 2.2 s / shortest 27 s |

Not validated, Machine 9: the flute is not simulated as an instrument; "speaks between 6 and 28 m/s" is a threshold of ours, and a real flue pipe's voicing depends on its mouth, not only on the jet's speed. The air is treated as incompressible (the pressures are a few hundred pascals). The siphon starts the instant the water passes its bend and stops the instant air reaches its mouth; the trickling of the widest siphon is a rule of ours. The bucket pours at a fixed rate. Nothing has been compared with a physical model.

## Machine 10 (candle clock of the swordsman): checks K1–K9, 2026-12-11
| Check | Hand calculation | Simulation |
|---|---|---|
| K1 the candle | 4.1 cm thick: 13.203 cm²; sixteen marks of 2.367 cm = 37.87 cm; × 0.96 = 480 g = 160 dirhams; 30 g an hour ÷ (0.96 × 13.203) = 2.367 cm | 160 dirhams; 2.367 cm |
| K2 fourteen hours | chamber = an hour's burn | every ball within a minute of its hour; fourteen cuts |
| K3 chamber of 2.6 cm | T + 0.04 T² = 1.04 × 2.6 ÷ 2.367, T = 1.0944 h; × 14 = 15.32 h | first ball at 1.094 h, last at 15.3 h |
| K4 the lead | 160 + 20 + 25 dirhams must be overcome. 180: free only after 25 dirhams have burned (2½ h), the flame is 3 cm down before that. 200: free after 5 dirhams, ½ h, 1.18 cm down | 180: out between 1.1 and 1.3 h, no ball; 200: sinks 1.1–1.3 cm, then fourteen balls; 220: never sinks |
| K5 no trimming | length = 2.276 (t + 0.04 t²) cm for five hours = 13.66 cm, then 3.186 cm/h; 33.14 cm at 11.1 h | last ball between 10.9 and 11.3 h |
| K6 the sword | counterweight 4 < 5 (hand and sword): lies on the wick; 12: 12 − 7 = 5 ≥ 4 cuts; 16: 12 − 11 = 1 moves, does not cut; 24: does not move; a 6-dirham ball with 8: 3 < 4 | as calculated |
| K7 smaller candle | 3 cm, 1-dirham wick: 15 g ÷ (0.96 × 7.0686) = 2.2105 cm/h; sixteen marks of 2.2 cm = 238.9 g = 79.6 dirhams | 79.6 dirhams; fourteen balls, the worst under 6 min from its hour |
| K8 conservation | burned + left = initial | equal to nine decimal places |
| K9 determinism | — | same bits on two runs |

Played through the interface on 2026-12-11:
| Level | Choice | Result |
|---|---|---|
| 10.1 | 1.90 / 2.10 / 2.37 / 2.60 cm | last ball at 11:19 / 12:28 / passes, 14:01 / 15:19 |
| 10.2 | 150 / 180 / 200 / 220 / 400 dirhams | out at 1:15 / out at 1:15 / flame sinks 1.2 cm / passes / passes |
| 10.3 | 24 / 4 / 8 / 12 / 16 dirhams | sword never moves, last ball 11:08 / sword lies on the wick / passes / passes / weak stroke, 11:08 |
| 10.4 | 3.0 + 1.0 + 2.20 + 12 / same with a 6-dirham ball / 2.5 + 1.0 + 3.20 + 12 / 3.5 + 1.5 + 2.45 + 12 / 3.0 + 1.0 + 1.80 + 6 | passes (80 dirhams, worst ball 3.8 min) / ball too light, 11:04 / candle 51.2 cm, too long / needs 121 dirhams / ball too light, 9:11 |

Not validated, Machine 10: a candle's burning is not simulated from heat and wax flow; the rate is a number per dirham of wick, and the effect of an untrimmed wick is an estimate. Real candles also burn at a rate that depends on thickness, draught and temperature, all ignored. The pulleys' friction is a constant. Nothing has been compared with a real candle.

## Machine 11 (ladle machines): checks M1–M9, 2026-12-11
| Check | Hand calculation | Simulation |
|---|---|---|
| M1 gearing | 5 teeth on 20 rungs: 360 × 5 ÷ 20 = 90°, from 60° below to 30° above | top of the swing 30° |
| M2 the pull | (4 + 12.2) × 9.81 × 1.6 = 254.3 N·m when level; ÷ (2.5 m × 0.8) = 127 N | 127 N |
| M3 a turn | 2π × 2.5 ÷ 0.9 = 17.45 s; 12.2 L a turn = 42 L/min | 17.45 s; 42 L/min |
| M4 four teeth | 12° above the level for 0.73 s; 9.2 L/s at 12°, two thirds of it on average = 4.5 L, about 1.9 L more while falling back to level | 6.3 L from each lift; three teeth: none; six teeth: strikes |
| M5 too much asked | wheel of 36 on a 1.5 m lever: 254.3 × 1.5 ÷ (1.5 × 0.8) = 318 N > 300 | the animal stops; with 2 m, 238 N |
| M6 overlap | two ladles 60° apart: one level (1) while the other starts (cos 60° = 0.5): 1.5 × 238 = 357 N | stops; the pull had reached 350–365 N |
| M7 four ladles | a quarter-turn apart they never overlap | the same greatest pull, 3.9–4.05 times the water |
| M8 conservation | lifted = delivered + fallen back + in the air | equal to nine decimal places |
| M9 determinism | — | same bits on two runs |

Played through the interface on 2026-12-11:
| Level | Choice | Result |
|---|---|---|
| 11.1 | 3 / 4 / 5 / 6 teeth | never reaches the level / 6.3 L a lift / passes, 12.2 L / strikes the wheel |
| 11.2 | 12 + 3.0 m / 36 + 2.0 / 48 + 2.5 / 48 + 2.0 / 24 + 1.5 / 48 + 3.0 | 17 L/min / passes, 79 at 238 N / passes, 81 at 254 N / stops, 318 N asked / 70 L/min / 70 L/min |
| 11.3 | 1 ladle / 2 at 60° / 4 at 90° / 3 at 120° / 4 at 120° / 2 at 180° | 79 L/min / stops, two rising together / passes, 312 L/min at 238 N / 236 / stops / 157 |
| 11.4 | 5 + 24 + 3.0 + 2 / 4 + 48 + 2.0 + 4 / 4 + 36 + 1.5 + 4 / 4 + 48 + 1.5 + 4 / 4 + 48 + 2.5 + 4 / 3 + 48 + 2.0 + 4 / 4 + 48 + 2.0 + 3 / 4 + 36 + 2.0 + 4 | strikes (42° above) / passes, 300 L/min at 254 N / passes, 300 / stops, 339 N asked / 274 / 59 / 227 / 268 |

Not validated, Machine 11: the animal is a constant pace with a hard limit on its pull; the ladle is a point mass on a weightless arm, with no buoyancy and no drag in the pool; the gearing loses a fixed fifth; the pour is orifice flow down the stem with a constant coefficient; the scoop refills in one second. Nothing has been compared with a physical model.

## Machine 12 (pitcher of hot, cold and mixed water): checks P1–P11, 2026-12-11
| Check | Hand calculation | Simulation |
|---|---|---|
| P1 the partition | one plate: 1 ÷ (1/200 + 1/200) = 100 W/m² K × 0.02 m² = 2 W/K; two plates 2 cm apart: 1 ÷ (0.01 + 0.02/0.026) = 1.283 W/m² K → 0.0257 W/K | 2.000; 0.02567 |
| P2 one plate | each chamber 0.6 kg × 4186 = 2511.6 J/K; the difference decays at (2 × 2 + 0.3) ÷ 2511.6 a second: 1/e after 584 s | 0.368 of the first difference after 584.1 s |
| P3 the room | the mean of the two obeys d(mean − 25)/dt = −(0.3 ÷ 2511.6)(mean − 25): from 49 to 44.36 °C in 30 min, with one plate or two | 44.4 °C both ways |
| P4 heat | what both waters lost together = what went to the room | equal to three decimal places of a joule |
| P5 the float | 4 + 3 + 1.5 g on 5.31 cm² sits 1.60 cm deep; edge to be raised to 5.6 cm, lug 2 cm, float 2.5 cm: water at 2.70 cm in the funnel = 584.4 mL, at 30 mL/s 19.5 s | draft 1.60 cm; click at 19.48 s with 584 mL; no cold water in the hot chamber |
| P6 too heavy | 4 dirhams: (4 + 12 + 1.5) g ÷ 5.31 cm² = 3.30 cm > 2.5 cm | the float drowns; 600 mL of cold water reach the hot chamber |
| P7 the lug | shorter than 1.6 cm it cannot tip the disc before the cross-piece stops the float; at 4 cm it holds the disc up from the start; a quarter dirham is less than the friction | three different failures, each named |
| P8 pouring | 5 × 0.6 × π × (1 mm)² × √(2 × 9.81 × 0.05) = 9.33 mL/s a chamber; 300 mL mixed in 16.1 s at the mean, 40 °C | 16.1 s, 40.0 °C; hot alone above 69, cold alone below 11 |
| P9 both holes closed | air 320 mL × (1000 × 9.81 × 0.05 ÷ 101 325) = 1.55 mL from each chamber | 3.1–3.2 mL in all |
| P10 the seal | 4 × 0.07 ÷ (1000 × 9.81 × 0.01) = 2.85 mm for five holes; at 4 mm the closed chamber leaks 0.35 of its flow: (70 + 0.35 × 10) ÷ 1.35 = 54.4 °C | 2.854 mm; 54.4 °C, and over 100 mL for the man refused |
| P11 conservation, determinism | poured in = left in the chambers + poured out | equal to the millilitre; same bits on two runs |

Played through the interface on 2026-12-11:
| Level | Choice | Result |
|---|---|---|
| 12.1 | one plate / ½ cm / 1 cm / a finger | 46 and 42 °C, fails / 73 and 16, fails / passes, 75 and 14 / passes, 76 and 12 |
| 12.2 | lug 1 cm + 4 dirhams / 1.5 + 1 / 4 + 1 / 2 + ¼ / 3 + 2 / 2 + 1 | float drowns (3.3 cm asked) / lug too short / lug too long / weight too light / passes, tips at 19 s with 579 mL / passes, 584 mL |
| 12.3 | 4 mm × 7 / 2 × 5 / 1 × 5 / 1.5 × 7 / 2.5 × 3 / 4 × 3 / 2 × 7 | leaks, 220 mL to the man refused / passes, 16 s, 3.2 mL / only 140 mL in 30 s / 20.4 s, too slow / passes, 17 s / passes, 7 s / leaks, 55 mL |
| 12.4 | one plate + 65 + 5 / finger + 80 + 5 / finger + 65 + 5 / finger + 95 + 5 / finger + 95 + 4 / 1 cm + 80 + 5 / finger + 80 + 7 / finger + 80 + 2 | both near 34 °C / passes, 39, 65, 14 °C / hot only 54 / mixed 45, too hot / passes, 41, 75, 15 / cold 15.4, fails / leaks, cold comes at 30 / 23 s, too slow |

Not validated, Machine 12: each chamber is taken as one temperature; the coefficients are textbook orders of magnitude, not measurements; radiation, movement of the air in the gap and conduction where the plates are soldered together are left out, and each would let more heat across than the game does; the head over the holes is constant while pouring; the rule for when holes let air back in is a simple criterion of ours, and the leak fraction (0.35) is a guess. Nothing has been compared with a real vessel.
