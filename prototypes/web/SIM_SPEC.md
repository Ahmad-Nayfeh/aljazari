# SIM_SPEC — common prototype scene, simulation contract (v1)

This file is the contract between the web prototype (`src/sim/sim.ts`) and any
other implementation (Godot/GDScript). An implementation conforms if, after
every step, its four state values have the **same IEEE-754 binary64 bit
patterns** as the reference, i.e. it reproduces `hashes.json` and
`state_checkpoints.json`.

## 0. Rules

1. All quantities are IEEE-754 binary64 (`float` in GDScript, `PackedFloat64Array`
   for the state; never `Vector2`, which is 32-bit in standard builds).
2. Only `+ − × ÷` and correctly-rounded `sqrt` are used. No `pow`, `sin`, `abs`,
   `min`, `max`, `clamp`, `lerp`, `sign`.
3. **One arithmetic operation per statement**, exactly as listed below, in the
   listed order. Do not merge lines, do not re-associate, do not replace a
   division by a multiplication with a reciprocal, do not precompute a constant
   differently from section 2. (This rules out fused multiply-add and
   compiler reordering.)
4. Comparisons are strict (`<`, `>`) exactly as written. `0.0` assigned on a stop
   is positive zero.
5. The step counter `n` is an integer and never enters float arithmetic.
6. Literals are the decimal strings below, parsed to the nearest binary64.

## 1. Primary constants (decimal literals)

| Name | Literal | Meaning |
|---|---|---|
| `G` | `9.81` | gravity, m/s² |
| `RHO` | `1000.0` | water density, kg/m³ |
| `CD` | `0.61` | discharge coefficient |
| `PI` | `3.141592653589793` | literal — do not use a library constant unless it is this exact double (hex `400921fb54442d18`) |
| `A1` | `0.04` | cross-section of tank A, m² |
| `H1_0` | `0.5` | initial level in tank A, m |
| `D_OR` | `0.006` | orifice diameter, m |
| `A2` | `0.02` | cross-section of vessel B, m² |
| `MF` | `0.3` | float mass, kg |
| `AF` | `0.008` | float waterplane area, m² |
| `HF` | `0.08` | float height, m **(chosen for the prototype; not in the brief)** |
| `C_DAMP` | `2.0` | float linear damping, N·s/m |
| `LF` | `0.15` | lever arm to the float rod, m |
| `MC` | `0.1` | counterweight mass, kg |
| `LC` | `0.2` | lever arm to the counterweight, m |
| `I_LEVER` | `0.004` | lever inertia about the pivot, kg·m² |
| `TH_MAX` | `0.35` | upper stop, rad |
| `TH_MIN` | `-0.35` | lower stop, rad (the negation of the literal `0.35`) |
| `Y0` | `0.06` | `y_pivot_ref`: height of the float **bottom** above the floor of B when `theta = 0`, m **(chosen for the prototype)** |
| `STEP_OPEN` | `120` | integer |
| `STEP_CLOSE` | `2000` | integer |
| `STEP_REOPEN` | `5000` | integer |

## 2. Derived constants — compute once, in this order, one operation per line

```
DT      = 1.0 / 120.0
c01     = PI * D_OR
c02     = c01 * D_OR
A_OR    = c02 / 4.0
CD_A    = CD * A_OR
TWO_G   = 2.0 * G
c03     = RHO * G
K_BUOY  = c03 * AF
MF_G    = MF * G
c04     = MC * G
TAU_CW  = c04 * LC
c05     = MF * LF
c06     = c05 * LF
c07     = MC * LC
c08     = c07 * LC
c09     = I_LEVER + c06
I_EFF   = c09 + c08
V1_0    = A1 * H1_0
```

Expected values (check these first when porting; hex is the big-endian
binary64 bit pattern):

| Name | 17 significant digits | hex |
|---|---|---|
| `DT` | 0.0083333333333333332 | `3f81111111111111` |
| `A_OR` | 0.000028274333882308137 | `3efda5d56df0830d` |
| `CD_A` | 0.000017247343668207962 | `3ef215cc6e9545b3` |
| `TWO_G` | 19.620000000000001 | `40339eb851eb851f` |
| `K_BUOY` | 78.480000000000004 | `40539eb851eb851f` |
| `MF_G` | 2.9430000000000001 | `40078b4395810625` |
| `TAU_CW` | 0.19620000000000004 | `3fc91d14e3bcd35c` |
| `I_EFF` | 0.014749999999999999 | `3f8e353f7ced9168` |
| `V1_0` | 0.020000000000000000 | `3f947ae147ae147b` |

## 3. State

`s = [V1, V2, theta, omega]` (indices 0..3)

- `V1` water volume in tank A, m³
- `V2` water volume in vessel B, m³
- `theta` lever angle, rad; positive = float side up
- `omega` lever angular velocity, rad/s

Initial state (before step 0):

```
V1 = V1_0      V2 = 0.0      theta = TH_MIN      omega = 0.0
```

## 4. Input script

`valve_open(n)` for the step with 0-based index `n` (integer comparisons):

```
if n < 120:   false
elif n < 2000: true
elif n < 5000: false
else:          true
```

So steps 0..119 have no flow, step 120 is the first step with flow, step 2000
is the first closed step, step 5000 is the first re-opened step.

## 5. One step: `step(s, n)` — state after n steps → state after n+1 steps

Read all four state values first; write them back only at the end.

```
V1 = s[0];  V2 = s[1];  th = s[2];  om = s[3]

# 1. levels at start of step
h1 = V1 / A1
h2 = V2 / A2

# 2. orifice: free discharge at the base of A, head = h1; donor-limited
dV = 0.0
if valve_open(n) and h1 > 0.0:
    t1 = TWO_G * h1
    t2 = sqrt(t1)
    q  = CD_A * t2
    dV = q * DT
    if dV > V1:
        dV = V1

# 3. float + lever: ONE degree of freedom (theta). Uses start-of-step h2.
t3  = LF * th
yf  = Y0 + t3            # float bottom height above floor of B
sub = h2 - yf            # submerged depth before clamping
if sub < 0.0: sub = 0.0
if sub > HF:  sub = HF   # (two independent ifs, in this order)
vf  = LF * om            # float vertical velocity
fb  = K_BUOY * sub       # buoyancy, N
fd  = C_DAMP * vf        # damping, N
t4  = fb - MF_G
F   = t4 - fd            # net upward force on float
t5  = F * LF
tau = t5 + TAU_CW        # torque about pivot
alpha = tau / I_EFF
t6  = alpha * DT
om1 = om + t6            # velocity first (semi-implicit Euler)
t7  = om1 * DT
th1 = th + t7            # then position with the NEW velocity
if th1 > TH_MAX:
    th1 = TH_MAX
    if om1 > 0.0: om1 = 0.0
if th1 < TH_MIN:
    th1 = TH_MIN
    if om1 < 0.0: om1 = 0.0

# 4. commit
s[0] = V1 - dV
s[1] = V2 + dV
s[2] = th1
s[3] = om1
```

Modelling simplifications (deliberate, part of the contract):

- `h2 = V2 / A2`: the volume displaced by the float does **not** raise the
  level in B.
- Vessel B has no rim/overflow in the sim (all 20 L end up in B, `h2 → 1.0 m`).
- The orifice always discharges freely (head is `h1`, never `h1 − h2`).
- The rod is a rigid link with the small-angle linearisation `yf = Y0 + LF·theta`;
  the counterweight torque is constant (`MC·G·LC`, no cosine).
- Damping acts whether or not the float is in the water.
- No regularisation of the orifice law near `h1 = 0`; the donor limit makes
  `V1` reach exactly `0.0`.

## 6. Hash

FNV-1a, 64-bit, over the 32 bytes of the state: for `i = 0..3`, the 8 bytes of
`s[i]` in **little-endian** order (this is the raw memory of a `Float64Array` /
`PackedFloat64Array.to_byte_array()` on every supported platform).

```
h = 0xcbf29ce484222325
for each byte b:
    h = h XOR b
    h = (h * 0x100000001b3) mod 2^64
```

Printed as 16 lower-case hex digits. GDScript `int` is a signed 64-bit integer
whose multiplication wraps modulo 2^64, so the same loop works; print with
`"%016x"` (if the value is negative, format the two 32-bit halves separately).

## 7. Reference run

`N = 100000` steps; hash after every 10000 completed steps (10 hashes); numeric
state after 1000, 2000, 5000, 10000 and 100000 completed steps. Reference
values: `hashes.json`, `state_checkpoints.json` (produced by
`scripts/determinism-node.mjs`).

Sanity landmarks (not part of the contract, for a quick eyeball check):
the float leaves the lower stop shortly before step 1500; at step 2000
`theta ≈ −0.2602`; the upper stop is reached before step 10000; `V1` becomes
exactly `0.0` before step 100000 and `V2` ends at `0.019999999999999896`.

## 8. Rendering interpolation (not part of the hash)

The renderer keeps the previous and the current state and draws
`prev + (cur − prev) · a` with `a = accumulator / DT`. Nothing computed by the
renderer is ever written back into the state.
