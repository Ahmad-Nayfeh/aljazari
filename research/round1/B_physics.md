# B — Physics models for al-Jazari machines (round 1)

Scope: governing equations, validity limits, parameter values, fixed-timestep integration and hand-checkable validation cases for a deterministic 60 fps lumped-volume simulation.
All validation numbers below were recomputed with `/tmp/claude-0/s/391932468014/scratchpad/physics/validate.py` (Python, plain floating point). Constants used unless stated: $g = 9.81\ \mathrm{m/s^2}$, $\rho = 1000\ \mathrm{kg/m^3}$, $\nu = 1.0\times10^{-6}\ \mathrm{m^2/s}$, $\sigma = 0.0728\ \mathrm{N/m}$ (water, 20 °C), $\rho_{air} = 1.204\ \mathrm{kg/m^3}$.

Sourcing convention: **[Sn]** = page fetched/searched this session (see Sources). **[T]** = standard textbook result derived here from first principles, not checked against a fetched page. **UNCERTAIN** = no sourced coefficient; treat as a tunable to be calibrated.

---

## 0. Summary of modelling decisions

1. Water is a set of **vessel volumes** $V_i$ (state) with level $h_i = h_i(V_i)$ from the vessel shape; flows are **edges** with $Q = C\,a\,\sqrt{2g\,\Delta h}$-type laws. Volume, not level, is the state so mass is conserved exactly.
2. All orifice-like edges use one law: $Q = C_d\,a\,\mathrm{sign}(\Delta h)\sqrt{2g|\Delta h|}$, with $\Delta h$ = difference of the two free surfaces (submerged) or surface-to-hole-centre (free jet). Default $C_d = 0.61$ sharp-edged, 0.80 short tube, 0.98 rounded.
3. The sinking bowl is a vessel-in-vessel with a **quasi-static force balance**; for a cylindrical bowl the inflow head is the constant $m/(\rho A)$ and the sink time is closed-form.
4. Mechanisms are **reduced-coordinate 1-DOF chains** (angles, heights) coupled by ratios; no general rigid-body engine in the game-state path.
5. Determinism: fixed $dt$, IEEE doubles restricted to `+ − × ÷ Math.sqrt` (plus exact integer/rounding helpers); no `Math.sin/cos/pow/exp/cbrt/hypot/atan2` and no `**` at runtime.
6. Stiff sub-systems (float in a small chamber, air in a whistle vessel, the regulator valve) are solved **algebraically or implicitly**, not with explicit Euler.

---

## 1. Orifice discharge

### 1.1 Governing equation
Torricelli efflux speed $v = \sqrt{2gh}$; general form with vessel area $A$ and hole area $a$: $v = \sqrt{2gh/(1-(a/A)^2)}$ [S1]. Real discharge:

$$Q = C_d\,a\,\sqrt{2gh},\qquad C_d = C_c\,C_v$$

($C_c$ contraction of the jet at the vena contracta, $C_v$ velocity coefficient.)

### 1.2 Coefficients (sourced)

| Opening | $C_c$ | $C_v$ | $C_d$ | Source |
|---|---|---|---|---|
| Sharp-edged hole in thin wall | 0.62 | 0.98 | 0.61 | [S2] (Dally/Streeter values); "order of 0.65" for a round hole in a tank [S1]; contraction ≈ 0.61 [S3] |
| Short tube, $L \approx 2.5\,d$, running full | 1.0 | 0.8 | 0.80 | [S2] |
| Well-rounded (bell-mouth) entrance | 1.0 | 0.98 | 0.98 | [S2] |
| Borda re-entrant tube | 0.52 | 0.98 | 0.51 | [S2] |
| Round tube / hose outlet | – | – | "over 0.9" | [S1] |

Notes: 1 % rounding of the upstream corner raises the contraction coefficient about 3 % [S3], so hand-made medieval holes are not exactly 0.61 — a per-part tolerance of ±5 % is realistic. The calculator source states its table is validated for $h > 1.25$ m and $d > 25$ mm [S2]; game-scale holes (1–5 mm, heads 1–50 cm) are outside that range, see 1.4.

Recommended game range: $C_d \in [0.60, 0.65]$ for a drilled hole, default 0.61.

### 1.3 Submerged orifice between two vessels
Same equation with the head replaced by the difference between the two free surfaces; "a submerged orifice and the same orifice discharging freely have nearly the same coefficient of discharge" [S4]; "the equations are the same for both cases" [S2].

$$Q_{1\to2} = C_d\,a\,\mathrm{sign}(h_1-h_2)\sqrt{2g\,|h_1-h_2|}$$

If the upstream surface drops below the top of the opening it behaves as a weir, not an orifice [S4].

### 1.4 Limits of validity for small holes and small heads

**Reynolds number.** $Re = v\,d/\nu$ with $v=\sqrt{2gh}$. Game range ($d$ = 1–5 mm, $h$ = 1–50 cm) gives $v$ = 0.44–3.1 m/s and $Re \approx 4\times10^2$–$1.6\times10^4$.
- Sharp-edged plates show significant $C_d$ variation below $Re \approx 10^4$; as $Re$ falls $C_d$ first rises to a maximum and then drops sharply [S5]. At low $Re$, $C_d \propto \sqrt{Re}$ (flow $\propto \Delta p$, laminar) [S5].
- Simscape's hydraulic orifice uses a laminar/turbulent switch at a critical Reynolds number whose default is 12 "for a round orifice in thin material with sharp edges", citing Merritt 1967 [S6]. So the fully laminar regime is far below game conditions.
- Size of the mid-range bump ($Re \sim 10^2$–$10^3$): **UNCERTAIN** numerically (the literature says "rises to a maximum"; commonly a few percent to ~15 %). Model as constant $C_d$ and expose a per-level calibration factor.
- The laminar coefficient $\delta$ in $C_d = \delta\sqrt{Re}$ is usually quoted as ≈ 0.2 for a sharp edge (Merritt); I could not verify the number from a primary page this session → **UNCERTAIN**.

**Numerical consequence (important).** $\sqrt{h}$ has infinite slope at $h=0$, which causes chatter when two levels equalise. Physically the flow becomes linear in $\Delta h$ at very low $Re$, so a linear region is justified. Use

$$Q = C_d\,a\,\sqrt{2g}\;\frac{\Delta h}{(\Delta h^2 + h_\epsilon^2)^{1/4}}$$

which tends to the Torricelli law for $|\Delta h| \gg h_\epsilon$ and is linear near zero (needs two `sqrt`, no `pow`). Physical $h_\epsilon$ from $Re_{cr}=12$: $h_\epsilon = (Re_{cr}\nu/(C_d d))^2/(2g)$ = 0.02 mm for $d$ = 1 mm — negligible, so $h_\epsilon$ is purely a numerical regulariser; choose $h_\epsilon \approx 0.1$ mm. (The exact functional form is my choice [T]; Simscape describes a smooth transition in words [S6].)

**Surface tension — when does a small hole stop flowing?** Maximum pressure a meniscus pinned on a round hole can hold is the Young–Laplace value for a hemisphere, $\Delta p = 4\sigma\cos\theta/d$ [S7]. A hole discharging into air therefore holds a head up to

$$h_{cap} = \frac{4\sigma}{\rho g d}$$

| $d$ (mm) | $h_{cap}$ (mm) | head at which $We=\rho v^2 d/\sigma = 4$ (mm) |
|---|---|---|
| 0.5 | 59.5 | 29.7 |
| 1 | 29.7 | 14.9 |
| 2 | 14.9 | 7.4 |
| 3 | 9.9 | 5.0 |
| 5 | 5.9 | 3.0 |

- $h_{cap}$ is the **start** threshold for a dry, sharp-edged hole (upper bound; $\cos\theta=1$).
- Once flowing, the jet turns to dripping when the Weber number falls to order 1–10: a plug-profile jet becomes absolutely unstable at $We \approx 6.25$, and the critical value depends on Bond number, with hysteresis between dripping→jetting and jetting→dripping [S8]. The **stop** head for a wetted hole (drops hanging on a wetted underside) is lower than $h_{cap}$ and geometry-dependent: **UNCERTAIN**.
- Game rule: free-jet orifice edge has a `wet` flag; starts when $h > k_{start}\,h_{cap}$, stops when $h < k_{stop}\,h_{cap}$ with defaults $k_{start}=1$, $k_{stop}=0.25$ (tunable, UNCERTAIN). Submerged orifices that are wetted on both sides have no threshold.
- Design guidance for levels: keep holes ≥ 1 mm and working heads ≥ 3 cm, or keep them submerged, so the threshold never decides gameplay.

### 1.5 Drain times (closed form) [T], prismatic form confirmed by [S1]
With $k = C_d a \sqrt{2g}$:

- **Prismatic tank**, area $A$, initial head $H$: $h(t) = H(1-t/T)^2$, $T = \dfrac{A}{C_d a}\sqrt{\dfrac{2H}{g}}$ [S1].
- Partial drain $H_1\to H_2$: $t = \dfrac{2A}{k}(\sqrt{H_1}-\sqrt{H_2})$.
- **Cone, apex down, hole at apex** (radius $R$ at height $H$): $T = \dfrac{2\pi R^2\sqrt{H}}{5\,C_d a\sqrt{2g}}$.
- **Hemispherical bowl, full, hole at the bottom** (radius $R$, $A(y)=\pi(2Ry-y^2)$): $T = \dfrac{14\pi R^{5/2}}{15\,C_d a\sqrt{2g}}$.
- **Two prismatic vessels joined by a submerged orifice**: $\Delta h$ obeys the same law with $1/A \to 1/A_1+1/A_2$: $T_{eq} = \dfrac{2\sqrt{\Delta h_0}}{k\,(1/A_1+1/A_2)}$.
- Outflow clepsydra with uniform level fall needs $r \propto h^{1/4}$ [S1].

### 1.6 Integration
For a lone prismatic vessel the update $\sqrt{h_{n+1}} = \max(0, \sqrt{h_n} - k\,dt/(2A))$ is **exact** and uses only `sqrt`. In the general network use the linearised-implicit scheme of §9.3. Always limit the transferred volume to what the donor holds above the hole.

### Validation cases
- **V1 prismatic drain.** $A$ = 0.01 m², $d$ = 3 mm ($a = 7.0686\times10^{-6}$ m²), $C_d$ = 0.61, $H$ = 0.20 m. $Q_0$ = 8.541 mL/s, $Re_0$ = 5943. **$T$ = 468.31 s**; level at $T/2$ = 0.050 m (exactly $H/4$). Explicit Euler at 1/60 s gives 468.22 s; the exact-sqrt update gives 468.32 s (one step of rounding). Test tolerance ±0.1 s.
- **V2a cone.** $R$ = 0.10 m, $H$ = 0.20 m, same hole: **$T$ = 294.25 s** (numerical quadrature 294.248).
- **V2b hemisphere.** $R$ = 0.10 m, same hole: **$T$ = 485.48 s** (quadrature 485.484).
- **V3 equalisation.** $A_1$ = 0.02, $A_2$ = 0.01 m², $\Delta h_0$ = 0.15 m, same hole: **$T_{eq}$ = 270.38 s**; vessel 1 falls 0.05 m, vessel 2 rises 0.10 m; total volume conserved to rounding.
- **V4 capillary threshold.** $d$ = 1 mm: $h_{cap}$ = **29.7 mm**; $d$ = 2 mm: 14.9 mm.

---

## 2. The sinking bowl (ghatika / tarjahar)

### 2.1 Historical numbers
- Elephant Clock: a deep bowl with a small central hole floats in a hidden tank and "takes half an hour to fill through this hole"; on sinking it pulls a string that releases a ball; the serpent tips and hauls the bowl back out [S9].
- Indian ghati: a hemispherical copper bowl sinks 60 times per day–night, i.e. one ghati = 24 min [S10]; dimensions were fixed by experiment [S10]. One textual recipe: a copper pot of six palas with a hole bored by a gold pin of four mashas, four fingers long [S11] (not converted to SI here — unit values UNCERTAIN).
- Published measurement: *International Scholastic Journal of Science* 13 (2019): near-cylindrical stainless containers with central holes of 2–13 mm; sink time $\propto 1/d^2$ and the constant agreed with a Torricelli + Archimedes model within uncertainties [S12] (abstract only; full data not retrieved).
- Informal data point: 61 mL PVC cap, internal diameter 60 mm, 6 mm hole, sink time 11.5 s (≈ 5.3 mL/s) [S13].
- I found **no** peer-reviewed measurement of a real copper ghatika with mass, hole and time all reported (see Open questions).

### 2.2 Derivation [T]
Assumptions: thin-walled bowl of mass $m$, upright; outer reservoir large (its level fixed); bowl moves slowly so forces balance at every instant (quasi-static); hole at the bottom; inner shape = outer shape with interior volume $V(y)$ below height $y$ above the bowl bottom.

Let $D$ = draft (bowl bottom below outside surface), $z$ = water depth inside. Archimedes:

$$\rho\,V(D) = m + \rho\,V(z)\quad\Longrightarrow\quad V(D) - V(z) = \frac{m}{\rho}\tag{2.1}$$

The hole sees outside pressure $\rho g D$ and inside pressure $\rho g z$, so the driving head is $h = D - z$ and

$$\frac{dV_w}{dt} = C_d\,a\,\sqrt{2g\,(D-z)},\qquad V_w = V(z)\tag{2.2}$$

End condition: rim reaches the outside surface, $D = H_{bowl}$. Water taken in by then: $V_{end} = V_{bowl} - m/\rho$. After that water pours over the rim and the bowl goes down within about a second (treat as an instantaneous event).

**Cylindrical bowl** (inner area $A$, height $H$). (2.1) gives $D - z = m/(\rho A) \equiv h_0$, **constant: verified** — the inside/outside level difference is set only by the bowl's mass. Hence the inflow is constant and the bowl descends at constant speed $Q/A$:

$$Q = C_d\,a\sqrt{\frac{2 g m}{\rho A}},\qquad \boxed{T = \frac{A H - m/\rho}{C_d\,a\,\sqrt{2 g m/(\rho A)}}}$$

Consequences: $T \propto 1/d^2$ (matches [S12]); $T$ has a minimum-flow trade-off in $m$ (heavier bowl → larger head and less volume to fill); the bowl must float initially, $m < \rho A H$.

**Hemispherical bowl** (radius $R$): $V(y) = \pi y^2(R - y/3)$. Head is not constant: it starts at $D_0$ with $V(D_0)=m/\rho$ and ends at $R - z_{end}$ with $V(z_{end}) = \tfrac23\pi R^3 - m/\rho$. No elementary closed form; integrate

$$T = \int_0^{V_{end}} \frac{dV_w}{C_d\,a\,\sqrt{2g\,h(V_w)}},\qquad h(V_w) = V^{-1}(V_w + m/\rho) - V^{-1}(V_w)$$

The head falls as the bowl fills (wider section near the rim), so the bowl sinks progressively more slowly — a real ghatika's descent is visibly non-uniform.

### 2.3 Corrections and validity
- **Wall material buoyancy.** The submerged metal displaces water too. With the whole shell under at the end, replace $m$ by $m(1-\rho/\rho_b)$: factor 0.888 for copper ($\rho_b$ = 8960). This changes $h_0$ by −11 % and the flow by −6 %. Game: define the bowl by an *effective* mass and ignore the correction.
- **Quasi-static check.** Bowl descent speed in V5 is $Q/A$ = 0.035 mm/s; inertia and drag are negligible.
- **Hole regime.** V5 hole $Re \approx 700$: inside the range where $C_d$ is not well pinned (§1.4); expect ±10 % on $T$ in reality. The hole is submerged on the outside and wetted, but a *dry* bowl sees the start threshold of §1.4 at the inner edge: for $d$ = 1.2 mm $h_{cap}$ ≈ 25 mm, larger than $h_0$ = 17.7 mm. Whether a dry bowl self-starts is an open question; in the game the bowl is always wetted.
- Tilt/stability of the bowl is ignored (guided vertical DOF).

### 2.4 Game model
State: $V_w$ (water in bowl), event flags. Each step: compute $D$, $z$ from (2.1) (cylinder: explicit; hemisphere: precomputed monotone table for $V^{-1}$), flow from (2.2), add $Q\,dt$ to the bowl and remove it from the reservoir; fire `bowlSunk` when $D \ge H$. A string attached to the bowl sees tension only after sinking (bowl's apparent weight $m g(1-\rho/\rho_b)$ plus nothing from the contained water while submerged; when hauled out of the water the string carries $mg$ plus the retained water, which drains back through the hole by §1.5).

### Validation cases
- **V5 cylindrical bowl, ≈ 30 min.** $R$ = 60 mm ($A$ = 113.10 cm²), $H$ = 80 mm, $m$ = 200 g, $C_d$ = 0.60. $h_0$ = **17.684 mm**; $V_{end}$ = **704.78 mL**; inflow speed $\sqrt{2gh_0}$ = 0.5890 m/s. Hole for exactly 1800 s: $a$ = 1.1079 mm², **$d$ = 1.188 mm** ($Re$ ≈ 700; with $C_d$ = 0.65, $d$ = 1.141 mm). Forward test: $d$ = 1.200 mm → **$T$ = 1763.24 s (29.39 min)**; step simulation at 1/60 s gives 1763.25 s. For a 24 min ghati with the same bowl: $d$ = 1.328 mm.
- **V6 hemispherical bowl.** $R$ = 70 mm, $m$ = 150 g, $C_d$ = 0.60. Initial draft $D_0$ = **28.06 mm**; $V_{end}$ = **568.38 mL**; head falls from 28 mm to **9.81 mm** at the end. $d$ = 1.0 mm → $T$ = 2495.7 s; $d$ = 1.2 mm → **1733.1 s (28.9 min)**; exactly 1800 s needs $d$ = 1.177 mm; 24 min needs 1.316 mm. (Quadrature with 20 000 slices; test tolerance ±1 s.)
- **V5b scaling.** Doubling hole area halves $T$ exactly; doubling $m$ at fixed geometry multiplies $Q$ by $\sqrt2$ and reduces $V_{end}$ by 200 mL.

---

## 3. Floats

### 3.1 Equilibrium draft [T]
Prismatic float, mass $m_f$, waterplane area $A_f$: draft $D = m_f/(\rho A_f)$. Net upward force at draft $D$: $F = \rho g A_f D - m_f g$; hydrostatic stiffness $k = \rho g A_f$. Maximum lift available (float just fully submerged, height $H_f$): $F_{max} = (\rho A_f H_f - m_f)\,g$; maximum pull-down available: $m_f g$ (float hanging clear).

### 3.2 Stability [T]
Metacentric height $GM = I/V_{disp} - BG$; stable if $GM>0$. Rectangular section of width $b$, height $H$, relative density $s$: stable upright when $b/H > \sqrt{6s(1-s)}$ (worst case $s$ = 0.5: $b/H > 1.225$). In the game floats are vertically guided (al-Jazari's are on strings/rods), so stability is a design note, not simulated.

### 3.3 Float on a string over a pulley with a counterweight (Castle Clock drive)
Al-Jazari's main float descends with the reservoir level over 12 h and pulls a rope round a pulley; a small pulley keeps the rope taut [S14]. With counterweight $m_c$ and bearing friction force $F_{fr}$ (referred to the rope):

$$D = \frac{m_f - m_c}{\rho A_f} \pm \frac{F_{fr}}{\rho g A_f}$$

The float tracks the level with a constant draft offset and a **dead band** $\pm F_{fr}/(\rho g A_f)$ (stick–slip is where jerky hands on a real clock come from). The string is unilateral: tension $T \ge 0$; it goes slack if $m_c$ would have to push.

Dynamics: $(m_f + m_c + I/r^2 + m_{added})\ddot y = -\rho g A_f (y - y_{eq})$ − friction; $\omega_n = \sqrt{\rho g A_f/M_{eff}}$. In a narrow vessel of area $A_v$ the level rises as the float sinks, so the stiffness becomes $k = \rho g A_f A_v/(A_v - A_f)$, unbounded as the float fills the vessel — a **stiff coupling**.

Game model: floats are quasi-static (position = algebraic function of level and loads) with a Coulomb dead band and an optional first-order lag for looks; never an explicit mass–spring.

### 3.4 Float lifting a lever / closing a valve
Force available vs extra immersion $\delta$: $F = \rho g A_f\,\delta$, up to $F_{max}$ above. Through a lever with arm ratio $L_f/L_v$: valve force $F_v = F\,L_f/L_v$, valve travel $= \delta_{travel}\,L_v/L_f$. To seat a plug of seat area $A_s$ against supply head $\Delta H$ needs $F_v \ge \rho g\,\Delta H\,A_s$.

### 3.5 Float-chamber constant-head regulator (Castle Clock)
Sourced description: the reservoir tap discharges into a small float chamber; a small float carries a conical plug that enters the seat at the end of the tap (plug and seat cast bronze, ground together with emery); the chamber outlet is a drilled onyx orifice on a rotatable disc so the head on the orifice can be changed with the season; the system is a feedback regulator [S14][S15]. Reservoir ≈ 5.5 ft high × 1 ft diameter; float chamber ≈ 1.25 ft high × 3.5 in diameter [S15].

Model [T]: chamber level $h_c$, area $A_c$ (net of float); plug lift $x = h_{seat} - h_c - \delta$ (clamped at 0), where $\delta$ is the extra immersion needed to hold the plug against the supply pressure.

$$Q_{in} = C_v\,\pi D_s \sin\theta\;x\;\sqrt{2g\,\Delta H},\qquad Q_{out} = C_d\,a_o\sqrt{2g\,h_o},\qquad A_c\,\dot h_c = Q_{in}-Q_{out}$$

($D_s$ seat diameter, $\theta$ cone half-angle, annular gap area $\approx \pi D_s x\sin\theta$ for small lift; $\Delta H$ = reservoir surface above chamber surface; $h_o$ = chamber surface above the onyx orifice.) $C_v$ for a conical plug valve: **UNCERTAIN** (use 0.6–0.8); it does not affect the steady head materially.

Steady state: $x^* = \dfrac{C_d a_o\sqrt{h_o}}{C_v \pi D_s\sin\theta\sqrt{\Delta H}}$, and the chamber level sits at $h_{seat} - x^* - \delta$ with $\delta = \rho g\,\Delta H\,A_s/(\rho g A_f) = \Delta H\,A_s/A_f$.

Two error terms as the reservoir empties: the lift $x^*\propto 1/\sqrt{\Delta H}$ (tiny) and the plug pressure force $\delta \propto \Delta H$ (**dominant**). Relative flow error $\approx \Delta(\delta + x^*)/(2h_o)$. Design rule the game can teach: small seat area, big float.

Time constant of the loop: $\tau = A_c/(C_v\pi D_s\sin\theta\sqrt{2g\Delta H})$ — tens of milliseconds, comparable with $dt$ → integrate implicitly or put the chamber at its algebraic steady state (§9.3).

Unequal hours: rotating the disc changes $h_o$; $Q\propto\sqrt{h_o}$, so a day-length ratio of $r$ needs a head ratio $r^2$.

### Validation cases
- **V7a draft.** $m_f$ = 0.5 kg, float diameter 100 mm ($A_f$ = 78.54 cm²): **$D$ = 63.66 mm**; with a 0.2 kg counterweight **38.20 mm**; $k$ = 77.05 N/m (0.0770 N per mm); dead band for 0.05 N friction **±0.65 mm**; in a 120 mm vessel $k$ = 252.2 N/m.
- **V7b stability.** Square-section block, $s$ = 0.5: stable iff $b/H >$ **1.2247**.
- **V8 regulator.** Orifice $d$ = 2 mm, $C_d$ = 0.6, $h_o$ = 0.15 m → **$Q_{out}$ = 3.234 mL/s (11.64 L/h)**. Seat $D_s$ = 10 mm, $\theta$ = 30°, $C_v$ = 0.6, float diameter 70 mm:
  - $\Delta H$ = 1.5 m: $x^*$ = **0.063 mm**, plug force 1.156 N, $\delta$ = **30.6 mm**.
  - $\Delta H$ = 0.1 m: $x^*$ = **0.245 mm**, plug force 0.077 N, $\delta$ = **2.04 mm**.
  - Chamber level rises 28.6 mm as the reservoir empties → flow rises ≈ **9.5 %** (linearised; 11.1 % exact with $h_o$ referenced to the final level). With a 5 mm seat the shift is 7.1 mm (≈ 2.4 %). Lift alone would give 0.06 %.
  - Loop time constant with the 3.5 in chamber: 0.046 s (net area) — explicit Euler at 1/60 s is stable here but becomes unstable if the seat is ~3× larger.
  - The sourced reservoir (122.3 L) would last 10.5 h at this flow — consistent with a 12 h device, so these invented valve numbers are the right order.

---

## 4. Siphons

### 4.1 Flow [T], frictionless form in [S16]
Bernoulli from the source surface to the outlet (or to the receiving surface if the outlet is submerged):

$$v = \sqrt{\frac{2g\,\Delta h}{1 + \sum K + f L/D}},\qquad Q = \frac{\pi D^2}{4}v$$

Frictionless limit $v=\sqrt{2g\Delta h}$ [S16]. Standard loss terms [T]: entrance $K\approx0.5$ (sharp), bend $K\approx0.2$–0.5 (UNCERTAIN per geometry), friction factor $f = 64/Re$ ($Re<2300$) or Blasius $f = 0.316\,Re^{-1/4}$ (smooth, turbulent). For the game, precompute one effective coefficient per siphon, $Q = C_e\,a\sqrt{2g\Delta h}$ with $C_e = (1+\sum K+fL/D)^{-1/2}$ evaluated at a typical head; $C_e \approx 0.5$–0.7 for short tubes of a few mm.

### 4.2 Height limit
$h_{crest,max} = p_{atm}/(\rho g) \approx 10.3$ m; with flow $h_B = p_{atm}/(\rho g) - v_B^2/(2g)$; the crest pressure must stay above vapour pressure (2339 Pa at 20 °C) or the column breaks [S16][S17]. With vapour pressure: 10.11 m. Degassed water has been siphoned over 15 m [S17] — irrelevant to the game; table-top machines never approach the limit, so no check is needed beyond a level-design assert.

### 4.3 State machine
`EMPTY → PRIMED → EMPTY`:
- **Prime:** source level reaches the crest. If the level can rise above the crest the siphon self-primes [S16]. Use the *top* of the bore at the crest (invert + $D$) as the certain-prime level.
- **Run:** flow by 4.1 using the instantaneous surfaces; flow reverses sign if the receiving surface is higher.
- **Break:** source level falls to the inlet mouth (air enters) [S16], or head ≤ 0 with the outlet in air. Then the legs drain: instantaneous in the model (add the tube volume to the proper sides if it matters).

### 4.4 Tantalus / Pythagoras cup
Below the crest the cup holds; once the liquid passes the top of the internal bend it spills down the outlet and the siphon drains the whole cup [S18]. Cycle with steady inflow $Q_{in}$, cup area $A$, crest height $h_c$, inlet height $h_i$, outlet $L$ below the cup floor:

- Fill: $t_{fill} = A(h_c-h_i)/Q_{in}$.
- Drain (no inflow): $t_{drain} = \dfrac{2A}{C_e a\sqrt{2g}}\left(\sqrt{h_c+L}-\sqrt{h_i+L}\right)$; with inflow integrate $A\dot h = Q_{in} - C_e a\sqrt{2g(h+L)}$.
- **Never stops** if $Q_{in} \ge C_e a\sqrt{2g(h_i+L)}$: level settles where outflow = inflow.
- **Never starts (dribbling)**: the most common failure of automatic siphons is that liquid "dribbles out slowly, matching the rate that the container is filling" so the level sits at the crest and no surge occurs [S16]; hobby bell-siphon sources report the same low-flow failure and a too-high-flow "never stops" failure [S19].

Priming threshold at low inflow: the down-leg must run full to carry the air out. Small bores seal by surface tension (capillary length $\sqrt{\sigma/\rho g}$ = 2.7 mm, so bores of a few mm plug easily); larger bores need a pipe Froude number $F_D = Q/\sqrt{gD^5}$ above some value [S20 uses this parameter for weir ↔ pressurised transition in drop shafts]. One unverified industrial rule, $Q_{gpm} > 10.2\,D_{in}^{2.5}$ [S19], corresponds to $F_D \approx 2.0$. **The threshold value is UNCERTAIN.** Game rule: tube has a designer-set `Q_seal`; if the level is between crest invert and crest top and $Q_{in} < Q_{seal}$ → dribble (outflow = inflow, level pinned); otherwise prime. Default `Q_seal = 0` for bores ≤ 6 mm (always self-starts), and $F_D$ = 0.5–2 (tunable) for larger.

### Validation cases
- **V9a siphon flow.** $D$ = 6 mm, $L$ = 0.30 m, $\Delta h$ = 0.20 m, $\sum K$ = 0.8 (entrance 0.5 + bend 0.3), Blasius friction: **$v$ = 1.048 m/s, $Re$ = 6287, $f$ = 0.0355, $Q$ = 29.62 mL/s, $C_e$ = 0.529** (frictionless $v$ = 1.981 m/s).
- **V9b Tantalus cycle.** Cup diameter 80 mm, $h_c$ = 60 mm, $h_i$ = 5 mm, $L$ = 100 mm, same tube with $C_e$ = 0.529 held constant, $Q_{in}$ = 5 mL/s: **$t_{fill}$ = 55.29 s**; **$t_{drain}$ = 11.53 s** without inflow, **14.58 s** with inflow; outflow 26.5 → 21.5 mL/s ≫ 5 mL/s so it breaks cleanly. Period ≈ 69.9 s.
- **V9c never-stops.** Same cup with $Q_{in}$ = 22 mL/s (> 21.47 mL/s at the inlet level): siphon must not break; equilibrium level where $C_e a\sqrt{2g(h+L)}$ = 22 mL/s → $h$ = 10.3 mm above the floor.
- **V9d height.** $(101325-2339)/(998.2\times9.81)$ = **10.11 m**.

---

## 5. Tipping buckets

Al-Jazari's tipping buckets "discharge their contents automatically after a set time" [S15]; in the Castle Clock a tilting plate redirects water between trough compartments [S14].

Model [T]: bucket rigid, pivot at origin, angle $\theta$ between two stops. Torque about the pivot (x horizontal, positive toward the pour side):

$$\tau(\theta, V) = g\left[m_b\,x_b(\theta) + \rho V\,x_w(\theta, V)\right]$$

- Empty: $x_b<0$ → rests on the back stop.
- **Tip threshold** (upright): $\rho V_{tip}\,x_w = m_b\,|x_b|$ → $V_{tip} = m_b|x_b|/(\rho\,x_w)$. For vertical-walled buckets $x_w$ is independent of $V$; for a triangular or lopsided bucket use the centroid of the filled cross-section (polygon clip against the water line, precomputed table vs $V$ and $\theta$).
- **Snap action:** once rotating, water runs to the low side, $x_w$ increases → positive feedback, so the tip completes; this gives hysteresis and a clean event.
- **Pour:** tilted past the lip, outflow rate — model as emptying with a time constant or as an orifice/weir on the lip (weir coefficient UNCERTAIN; cosmetic).
- **Reset:** when $\rho V x_w < m_b|x_b|$ in the tipped pose (usually near-empty) it swings back.
- Dynamics: $I(V)\ddot\theta = \tau - b\dot\theta$, inelastic stops ($\dot\theta \to 0$, or restitution ≈ 0.2 for a visible bounce). Period $= V_{tip}/Q_{in} + t_{pour} + t_{return}$. Water arriving during the pour is lost to the wrong side — a real counting error in tipping-bucket gauges and a nice puzzle element.

For an **alternating** fountain use a symmetric two-compartment tipper: the filling side tips, which moves the divider under the jet so the other side fills.

### Validation case
- **V10.** $m_b$ = 0.30 kg with COM 20 mm behind the pivot, water centroid 30 mm in front: **$V_{tip}$ = 200 mL**; at 10 mL/s the bucket tips every **20.0 s** (+ pour and return time). At $V$ = 199 mL torque is negative, at 201 mL positive.

---

## 6. Water wheels and scoop wheels

### 6.1 Power and efficiency
$P = \eta\,\rho g\,Q\,H$, with $H = h_p + v^2/2g$ [S21]; torque $\tau = P/\omega$.

| Wheel | Efficiency | Source |
|---|---|---|
| Undershot, flat boards (historical) | ≈ 20–22 % (Smeaton); 25 % | [S21][S22] |
| Undershot, improved (Poncelet/Zuppinger) | 50–60 %; ≈ 75 % over $0.2<Q/Q_{max}<1$; up to 84–85 % in modern tests | [S21][S23] |
| Breastshot | 50–60 %; 75–80 % modern | [S21][S23] |
| Overshot | ≈ 63–65 % (Smeaton's average); 80–90 %; 85 % properly designed | [S21][S22][S23] |

For medieval woodwork the lower historical figures are the honest defaults: overshot 0.6–0.7, undershot paddle 0.2–0.3.

### 6.2 Overshot bucket model [T] (recommended)
Water enters buckets at angle $\phi_1$ and has spilled by $\phi_2$ (measured from the top); carried drop $h_{eff} = r(\cos\phi_1 - \cos\phi_2)$. Water mass per unit rim length in steady state is $\lambda = \rho Q/(\omega r)$, so

$$\tau(\omega) = \min\!\left(\frac{\rho g Q\,h_{eff}}{\omega},\ \tau_{stall}\right),\qquad \tau_{stall} = \frac{\rho g\,N V_b\,h_{eff}}{2\pi}$$

($N$ buckets of capacity $V_b$; below $\omega_c = 2\pi Q/(N V_b)$ the buckets overfill and the surplus is spilled.) Power in the unsaturated regime is $\rho g Q h_{eff}$ independent of speed, so $\eta = h_{eff}/H$ emerges from geometry. Add impact term $\rho Q\,(v_{in}\cos\alpha - \omega r)\,r$ if wanted (small).

Discrete version for visuals/exactness: each bucket is a small vessel that receives $Q\,dt$ while under the spout, spills by a tilt-dependent capacity $V_{cap}(\phi)$, and contributes $\rho g V r\sin\phi$ to torque. Its time-average equals the formula above; it adds a visible torque ripple at $N\omega/2\pi$.

### 6.3 Undershot / paddle (impulse) wheel [T]
Confined jet on flat paddles: $F = \rho Q(v-u)$, $u = \omega r$; $P = \rho Q (v-u)u$, maximum at $u = v/2$: $P_{max} = \rho Q v^2/4$ = 50 % of the jet's kinetic energy (theoretical ceiling; real 20–30 %). Stall force $\rho Q v$; runaway speed $u=v$. Al-Jazari's small "water-scoop-wheel" under the valve trough and the overshot wheel driving the camshaft [S14] are both covered by 6.2/6.3.

### 6.4 Scoop wheel / chain of pots as a *load* (water raising)
Required torque $\tau = \rho g\,Q_{lift}\,H_{lift}/(\eta_m\,\omega)$ with $Q_{lift} = N V_{pot}\,\omega/2\pi$ → $\tau = \rho g N V_{pot} H_{lift}/(2\pi\eta_m)$, independent of speed. $\eta_m$ UNCERTAIN (0.5–0.8 tunable).

### Validation cases
- **V11a overshot.** $Q$ = 2 L/s, $h_{eff}$ = 0.40 m, $H$ = 0.55 m, $N$ = 12, $V_b$ = 0.5 L: **$P$ = 7.848 W, $\eta$ = 0.727**; $\omega_c$ = **2.094 rad/s (20 rpm)**; $\tau_{stall}$ = **3.747 N·m**; at 4 rad/s $\tau$ = **1.962 N·m**. With a constant 1.962 N·m load the wheel must settle at 4.00 rad/s.
- **V11b undershot.** Jet from 0.20 m head ($v$ = 1.981 m/s), $Q$ = 2 L/s: stall force **3.962 N**, $P_{max}$ = **1.962 W** at $u$ = 0.990 m/s (kinetic flux 3.924 W).

---

## 7. Rigid mechanisms (all [T] unless cited)

### 7.1 Gear trains
$\omega_2 = -\omega_1 N_1/N_2$ (external mesh reverses direction; an idler restores it; lantern/crown pairs turn the axis 90°), $\tau_2 = \eta_g\,\tau_1 N_2/N_1$, reflected inertia $I_{eq} = I_1 + I_2 (N_1/N_2)^2$. Mesh efficiency for wooden/peg gears: UNCERTAIN (tunable 0.85–0.95). Segmental gears (teeth on part of the rim; listed among al-Jazari's techniques [S15]) = ratio constraint active only over an angle window, giving intermittent motion. A whole train is **one DOF**: integrate the input angle with summed reflected inertia and torques; output angles are exact rational multiples (store tooth-count integers, not floats).

### 7.2 Pulleys, weights, drums (Atwood with inertia)
$$a = \frac{(m_1-m_2)g - \tau_f/r}{m_1+m_2+I/r^2},\qquad T_1 = m_1(g-a),\ T_2 = m_2(g+a)$$
Weight-driven drum: $a = \dfrac{(m g r - \tau_{load})\,r}{m r^2 + I}$. Strings are unilateral (slack when tension would be negative) and inextensible.

### 7.3 Levers
$\sum \tau = 0$: $F_1 L_1 = F_2 L_2$; displacement ratio inverse. Dynamic: $I\ddot\theta = \sum F_i L_i\cos\theta_i - \tau_f$ with end stops.

### 7.4 Cam and follower (pegs on an axle)
Al-Jazari's camshaft: an overshot wheel "axially connected to a series of cams" works the musicians' arms [S14]. Peg at radius $r_p$ on the axle; lever tail engaged between axle angles $\theta_0$ and $\theta_1$; lift $s(\theta) = r_p(\sin\theta - \sin\theta_0)$ while engaged, then free drop under gravity (trip-hammer) to its stop. Event `pegEngage` / `pegRelease` by angle window; the lever's weight loads the shaft with torque $W_{lever}\,(L_{tail}\text{-ratio})\,r_p\cos\theta$ during lift. Timing of several levers = peg angular offsets (a drum sequencer).

### 7.5 Crank–slider and slot-rod
- Crank–slider: $x(\theta) = r\cos\theta + \sqrt{l^2 - r^2\sin^2\theta}$; stroke $2r$.
- Scotch yoke: $x = r\cos\theta$ exactly.
- **Al-Jazari's slot-rod pump:** a water wheel drives, through gears, an oscillating slot-rod to which two piston rods are attached; first known true suction pipes and double-acting principle [S24][S15]. Kinematics (crank pin radius $r$ sliding in a slotted rod pivoted a distance $L>r$ from the wheel centre): rod angle $\varphi$ with
$$\sin\varphi = \frac{r\sin\theta}{\sqrt{L^2+r^2+2Lr\cos\theta}},\qquad \sin\varphi_{max} = r/L$$
Piston attached at distance $b$ from the pivot moves $x = b\sin\varphi$; stroke $= 2br/L$. The motion is not sinusoidal (quick-return asymmetry). The formula needs only `sqrt` — no `atan2`.

### 7.6 Reciprocating pump with clack valves
Volume per stroke $V_s = A_p S$; delivery $Q = \eta_v A_p S\,n$ per acting side ($\eta_v$ volumetric efficiency for leather/hemp-packed pistons: UNCERTAIN, 0.6–0.9 tunable). Clack valve = ideal check valve (flow only for positive pressure difference, optional cracking head). Piston force $F = \rho g (h_s+h_d) A_p$ + friction. **Suction limit:** theoretical 10.33 m, practical 7–8 m [S25]; (10.11 m with vapour pressure at 20 °C). The often-quoted 13.6 m lift of al-Jazari's pump is total delivery height and is flagged "citation needed" [S24]. Game: pump edge moves $A_p|\dot x|$ from suction node to cylinder or cylinder to delivery node depending on the sign of $\dot x$; refuse to lift if suction height > 7 m (design-time check).

### 7.7 Ball in a channel, fall, impact
- Solid sphere rolling without slipping on a flat incline: $a = \tfrac57 g\sin\theta$; needs $\tan\theta < \tfrac72\mu$.
- On two rails of separation $w$ (ball radius $R$): $a = g\sin\theta/(1+\tfrac25 R^2/r_e^2)$, $r_e = \sqrt{R^2-w^2/4}$.
- Time along length $L$ from rest: $t=\sqrt{2L/a}$; free fall $t=\sqrt{2h/g}$, $v=\sqrt{2gh}$.
- Impact on a pan: impulse $J = m v(1+e)$; pan on a lever receives angular impulse $J\,L_{arm}$. Restitution $e$ for bronze on brass: UNCERTAIN (tunable 0.3–0.7; use $e$ = 0 for a ball caught in a cup).
- Game: balls are 1-DOF beads on authored path segments (incline, drop, cup); no general collision detection.

### 7.8 Friction and damping that look right
$\tau_f = -\tau_c\,\mathrm{sign}(\omega) - b\,\omega$, with stiction. Stable discrete form: compute $\omega^* = \omega + dt\,\tau_{applied}/I$; if $|\omega^*| \le dt\,\tau_c/I$ set $\omega=0$ (stuck), else $\omega = (\omega^* - \mathrm{sign}(\omega^*)\,dt\,\tau_c/I)/(1+b\,dt/I)$. This never reverses direction through friction and has no jitter at rest. Friction coefficients (wood/bronze bearings): UNCERTAIN, tunable; choose $\tau_c$ as 2–10 % of working torque and $b$ so free spin-down takes 1–3 s.

### Validation cases
- **V12a gears.** 12 : 36 teeth, input 10 N·m at 6 rad/s → output **30 N·m at −2 rad/s** (28.5 N·m at $\eta_g$ = 0.95).
- **V12b Atwood.** $m_1$ = 0.5, $m_2$ = 0.3 kg, disc pulley 0.4 kg, $r$ = 50 mm ($I$ = 5×10⁻⁴ kg·m²): **$a$ = 1.962 m/s²**, 1 m in **1.0096 s**, $T_1$ = 3.924 N, $T_2$ = 3.532 N (massless pulley would give 2.4525 m/s²).
- **V12c drum.** 1 kg weight on a 2 kg solid drum, $r$ = 0.1 m: **$a$ = 4.905 m/s²** ($g/2$).
- **V12d crank–slider.** $r$ = 50, $l$ = 150 mm: $x(0°)$ = 200.0, $x(90°)$ = **141.42**, $x(180°)$ = 100.0 mm.
- **V12e slot-rod.** $r$ = 50, $L$ = 200, $b$ = 300 mm: $\varphi_{max}$ = **14.478°**; at $\theta$ = 90° $\sin\varphi$ = 0.24254; stroke **150 mm**.
- **V12f pump.** Bore 80 mm, stroke 0.30 m: **1.508 L/stroke**; double-acting at 0.5 rev/s → 1.508 L/s ideal; force against 10 m total head **493.1 N**.
- **V12g ball.** 10° incline, 0.5 m: $a$ = **1.2168 m/s²**, $t$ = **0.9066 s**, $v$ = 1.1031 m/s; then 0.30 m fall: **0.2473 s**, 2.4261 m/s; 50 g ball impulse **0.1213 N·s** ($e$=0), 0.1820 N·s ($e$=0.5). On rails $w$ = 12 mm, $R$ = 10 mm: factor 0.6154, $a$ = 1.0483 m/s².

---

## 8. Air: whistles and flutes

Mechanism: water entering a closed vessel displaces air through a whistle; in the Castle Clock an air vessel fills, then a siphon empties it and the flute sounds [S14]; the "perpetual flute" machines form al-Jazari's Category IV [S15].

Model [T]:
- Air is incompressible at these pressures (tens to hundreds of Pa vs 101 kPa): $Q_{air} = Q_{water,in}$ (or $= Q_{water,out}$ for suction through the whistle).
- Pressure to drive it through a windway of area $A_w$: $\Delta p = \tfrac12\rho_{air}(Q/(C_w A_w))^2$ (Bernoulli, as in [S26]: $P \approx \tfrac12\rho v^2$, 1 kPa ↔ ≈ 40 m/s). $C_w$ UNCERTAIN (0.6–1; use 1).
- Back-pressure reduces the water inflow head by $\Delta p/(\rho g)$ (6 mm of water per 60 Pa) — include it as a head correction on the feeding edge.
- **Sounding condition:** jet speed above a threshold. Recorder measurements span blowing pressures 59–1058 Pa [S27], i.e. jet speeds 9.9–41.9 m/s; musical instruments use flows of 0.1–1 L/s and 1–10 kPa for human playing [S26]. Game rule: silent below $v_{min}\approx 10$ m/s (≈ 60 Pa), loudness ∝ flow, overblow to the next harmonic above ≈ 2–3× the design speed (overblow threshold UNCERTAIN). So the windway must be tiny for clock-scale water flows: $A_w = Q/v$.
- Pitch (computed at design time, not per frame): open pipe $f \approx c/(2L)$, stopped pipe $f\approx c/(4L)$, $c$ = 343 m/s; end corrections ignored. For flutes pitch regime depends on jet transit time (distance/jet speed) [S26]; optimum Strouhal number: UNCERTAIN.
- Bird warble: whistle outlet dipped in water → bubbling modulates the tone; cosmetic (audio LFO), not simulated.
- Stiffness: air-spring time constant $\tau \approx 2V_a\Delta p/(p_{atm}Q)$ ≈ 12 ms for 1 L of air, 60 Pa, 0.1 L/s — do **not** integrate air pressure; solve it algebraically.

### Validation cases
- **V13a.** $Q$ = 0.1 L/s through $A_w$ = 10 mm²: $v$ = **10.0 m/s**, $\Delta p$ = **60.2 Pa** = **6.14 mm** water. Same speed for 20 mL/s through 2 mm².
- **V13b silent.** 5 mL/s through 2 mm²: $v$ = 2.5 m/s, 3.76 Pa → below threshold, no sound.
- **V13c pitch.** $L$ = 0.20 m: open **857.5 Hz**, stopped **428.75 Hz**.

---

## 9. Numerical design for determinism

### 9.1 Timestep
Fixed $dt$ = 1/60 s for the fluid network; mechanics use $n$ = 4 sub-steps (1/240 s). Render interpolates; the accumulator consumes real time in whole steps. Fast-forward (a 30-minute bowl!) = more steps per frame, never a bigger $dt$. Cost: ~50 nodes/edges/DOFs × 240 Hz × 60× speed is still only ~10⁶ simple updates per second — fine on mid-range phones. For very long waits allow a "skip to next event" using the closed forms in §§1–2 only when the network is in a provably quasi-steady state, and assert it matches stepped results in tests.

### 9.2 Integrators
- Mechanics: semi-implicit (symplectic) Euler, $v \mathrel{+}= a\,dt$; $x \mathrel{+}= v\,dt$, with the friction clamp of §7.8 and constraints by reduced coordinates (no drift to correct).
- Fluid volumes: conservative transfer per edge, $\Delta V = Q\,dt$, applied as −/+ to the two nodes, limited by donor availability (water above the opening) and receiver capacity (overflow goes to the overflow edge).
- Rotations: store $(\cos\theta, \sin\theta)$ pairs or angles as integers in fixed units (e.g. turns × 2³²) with a table/polynomial sine; never call `Math.sin`.

### 9.3 Stiff couplings
Small vessel + strong level-dependent flow (float valve, two nearly-equal levels, bowl head near zero, air vessel). Options, in order of preference:
1. **Algebraic elimination**: if $\tau < 2\,dt$, replace the dynamic state by its steady state (regulator level, whistle pressure, float position).
2. **Linearised implicit (Rosenbrock-Euler)** for the fluid network: solve $(I - dt\,J)\,\Delta V = dt\,Q(V_n)$, $J_{ij} = \partial \dot V_i/\partial V_j$ from $dQ/dh$ and $dh/dV = 1/A(h)$. The matrix is tiny and sparse; use fixed-order Gaussian elimination (deterministic). Requires the regularised orifice law of §1.4 so $dQ/dh$ is finite.
3. **Exact sub-solutions** where available ($\sqrt h$ update, §1.6).
Explicit Euler stability bound for a level with time constant $\tau$: $dt < 2\tau$ (non-oscillatory: $dt<\tau$).

### 9.4 Events
Bowl sinks, siphon primes/breaks, bucket tips, peg engages/releases, ball released/lands, float hits stop. Quantise events to step boundaries: evaluate guards after each (sub)step in a fixed entity-ID order, apply all triggered transitions, at most one transition per entity per step, with hysteresis on every threshold so no guard can chatter. Timing error ≤ 1/240 s, invisible, and far simpler to keep bit-identical than root-finding. Where exact timing matters for tests, compare against closed forms with a tolerance of one step.

### 9.5 Floating-point determinism in JavaScript
- ECMAScript labels 22 `Math` functions **implementation-approximated**: sin, cos, tan, asin, acos, atan, atan2, sinh, cosh, tanh, asinh, acosh, atanh, exp, expm1, log, log1p, log2, log10, cbrt, hypot, pow — and `**` uses pow. Real divergences exist (e.g. `Math.tan(7)` differs in the last digit between Chrome, Firefox and Safari) [S28]. A physics library has been reported to diverge between JS engines because of `Math.sin/cos` in its integrator [S29].
- **Exact** per spec: abs, sign, max, min, floor, ceil, round, trunc, fround, f16round, clz32, imul; `Math.sqrt` is exact in the spec since ES2025 [S28] and in practice maps to the hardware IEEE instruction (Box2D relies on `sqrtf` for the same reason [S30]). `+ − × ÷` on Numbers are IEEE-754 double operations.
- Native-code hazards that JS mostly avoids but WASM/native ports must handle: fused multiply-add contraction and fast-math must be off; C library trig/atan2 differ by platform [S30].
- Additional rules (engineering judgement): no `Math.random` (use an integer PRNG built on `Math.imul`); iterate arrays, not object keys; no dependence on `Date`/`performance.now` inside the sim; use `x*x`, not `x**2`; no `Math.hypot` (`sqrt(x*x+y*y)`); canonicalise NaN (there should be none — assert); inverse shape functions ($V\to h$ for cones/hemispheres) via monotone tables or fixed-iteration Newton using only exact ops, not `cbrt`/`pow`.
- Own trig: polynomial/CORDIC or a table with linear interpolation, built with exact ops only. Trig is needed only for authored geometry and rendering; rendering may use `Math.sin` freely because it never feeds back into state.
- **Fixed-point alternative:** integers are exact in doubles up to 2⁵³, so volumes in nanolitres and lengths in micrometres as integers are possible, but `sqrt` then needs an integer algorithm and every product needs rescaling. Not required for bit-identical results given the rules above; recommended only for *quantities that must be exactly conserved or compared* (volumes as integer nL, tooth counts, tick counter).
- CI test: run each level's golden input for N steps under V8 (Node/Chrome), JavaScriptCore (Safari/Bun) and SpiderMonkey (Firefox); hash the raw Float64 state every 600 steps; hashes must match.

### 9.6 Is a general rigid-body engine needed?
- **Planck.js** (Box2D 2.x port): reproducible only for the same input *and same JavaScript runtime*; cross-platform determinism "no"; no fixed-point; stability degrades past 10:1 mass ratios; first-order accuracy, ~0.5 cm collision slop [S31]. Bad fit for gear trains, strings and heavy weights on light levers.
- **Box2D v3** achieves cross-platform determinism natively with custom sin/cos/atan2 and FMA disabled [S30]; no official JS build verified here.
- **Rapier**: the JS/WASM docs state it is fully cross-platform deterministic given identical construction order, with the caveat that inputs must not come from `Math.sin`-style functions [S32]; determinism packages are published as `@dimforge/rapier2d-deterministic` (naming differs across doc versions — verify at install) [S33].
- **Recommendation:** no general engine in the game-state path. Every al-Jazari mechanism is a low-DOF kinematic chain with authored contacts (peg/lever, ball/channel, bucket/stop); a constraint-specific reduced-coordinate solver is smaller, exactly testable against the hand calculations here, and deterministic by construction. If loose decorative debris is wanted, run Rapier-deterministic as a non-authoritative visual layer.

---

## 10. Recommended simulation architecture

**A typed bipartite graph + a mechanical DOF list, stepped in a fixed order.**

- **Nodes (hold water):** `Vessel{V, shape h(V), A(h), rim, position y0 (may be driven by a DOF)}`, `Reservoir` (infinite), `Sink`, `AirVolume` (attached to a vessel; algebraic pressure).
- **Edges (move water):** `Orifice` (free/submerged, wet flag, capillary threshold), `Pipe`, `Siphon` (state machine), `Overflow/Spout` (level-above-rim → flow to target node, default "spill everything above the rim this step"), `Valve` (area = f(DOF)), `Pump` (flow = f(DOF velocity), check valves), `Whistle` (air edge).
- **Mechanical DOFs:** one scalar coordinate each (wheel/drum/gear-train angle, lever angle, float or bowl height, bucket angle, ball path parameter) with inertia, friction, stops.
- **Constraints/couplers:** `Ratio` (gears, pulleys — merges DOFs into one), `String` (unilateral), `PegCam` (angle-window unilateral contact), `Float` (level ↔ force/position), `VesselOnBody` (tipping bucket, sinking bowl, wheel bucket: a Vessel whose pose and spill capacity depend on a DOF and whose water weight loads it), `WheelDrive` (flow → torque), `Latch/Release` (ball gate).
- **Step order (per 1/60 s):** (1) read inputs; (2) for each of 4 sub-steps: gather torques/forces from water weights, floats, strings → integrate DOFs semi-implicitly → apply stops; (3) update vessel poses and geometric capacities; (4) compute edge flows from start-of-step levels (implicit solve for flagged stiff groups); (5) apply donor-limited transfers in edge-ID order, then overflows; (6) evaluate event guards in ID order and switch states; (7) hash (debug builds).

Reasons:
1. Matches the physics actually at work — al-Jazari's machines are hydraulic logic: levels, thresholds, discrete releases. Particles would be 100× the cost and non-reproducible.
2. Every part has a closed-form or quadrature test (V1–V13), so "real physics" is verifiable in CI rather than by eye.
3. Mass conservation and determinism are structural properties, not tuning outcomes.
4. The same graph is the level format, the puzzle-editing model (player connects nodes/edges/DOFs) and the hint/solver model (steady-state and cycle times can be computed analytically).
5. Cheap enough to fast-forward 60× on a phone.

Risks: players may expect splashing/particles (answer with a cosmetic layer driven by edge flows); authored contacts limit sandbox freedom (acceptable for a puzzle game; every new part type needs its own model and tests).

---

## Validation case index (for automated tests)

| ID | What | Key expected number |
|---|---|---|
| V1 | Prismatic tank drain | $T$ = 468.31 s; $h(T/2)$ = 0.050 m |
| V2a | Cone drain | 294.25 s |
| V2b | Hemisphere drain | 485.48 s |
| V3 | Two-vessel equalisation | 270.38 s; −0.05 m / +0.10 m |
| V4 | Capillary start head | 29.7 mm (1 mm hole), 14.9 mm (2 mm) |
| V5 | Cylindrical sinking bowl | $h_0$ = 17.684 mm; 704.78 mL; 1763.24 s at $d$ = 1.2 mm; $d$ = 1.188 mm for 1800 s |
| V6 | Hemispherical sinking bowl | $D_0$ = 28.06 mm; 568.38 mL; 1733.1 s at $d$ = 1.2 mm; head 28 → 9.81 mm |
| V7a | Float draft / counterweight / dead band | 63.66 mm; 38.20 mm; ±0.65 mm |
| V7b | Block stability | $b/H$ > 1.2247 |
| V8 | Float-valve regulator | 3.234 mL/s; lift 0.063 → 0.245 mm; level shift 28.6 mm; ≈ 9.5 % flow drift |
| V9a | Siphon with losses | 1.048 m/s; 29.62 mL/s; $C_e$ = 0.529 |
| V9b | Tantalus cycle | fill 55.29 s; drain 11.53 s (14.58 s with inflow) |
| V9c | Siphon never breaks | equilibrium 10.3 mm at 22 mL/s |
| V9d | Height limit | 10.11 m |
| V10 | Tipping bucket | 200 mL; 20.0 s |
| V11a | Overshot wheel | 7.848 W; $\omega_c$ = 2.094 rad/s; stall 3.747 N·m; 4.00 rad/s under 1.962 N·m |
| V11b | Undershot wheel | 3.962 N stall; 1.962 W max |
| V12a–g | Gears, Atwood, drum, crank–slider, slot-rod, pump, ball | 30 N·m/−2 rad/s; 1.962 m/s²; 4.905 m/s²; 141.42 mm; 14.478°/150 mm; 1.508 L; 0.9066 s + 0.2473 s |
| V13a–c | Whistle | 10 m/s, 60.2 Pa; silent at 2.5 m/s; 857.5 / 428.75 Hz |
| D1 | Cross-engine state hash | identical in V8, JSC, SpiderMonkey |

---

## Open questions

1. **$C_d$ at $Re$ ≈ 300–3000** for 1–2 mm drilled holes at 1–5 cm heads (exactly the sinking-bowl regime). Literature says it deviates from 0.61 but I have no sourced curve. Needs a kitchen experiment (bowl + drill bit + stopwatch) or Merritt/Lienhard primary data. Also the laminar coefficient $\delta\approx0.2$ is unverified.
2. **Measured ghatika data.** No retrieved source gives mass + geometry + hole + time for a real copper bowl. The ISJOS 2019 paper [S12] should be obtained in full; Indian Journal of History of Science (2020, vol. 55 no. 3; Kulkarni 1986) was cited by search but the PDF returned 404.
3. **Dry-start of the bowl hole** (capillary barrier 25 mm vs available 18 mm head in V5) and the **stop head** of a wetted dripping hole — both UNCERTAIN; affects whether small-hole puzzles feel right.
4. **Siphon priming threshold** (dribble vs surge) as a function of bore and inflow: only an unverified $F_D\approx2$ rule and qualitative statements. Needs experiment or a hydraulics reference on self-priming siphons.
5. **Loss coefficients** for bends in small tubes, conical plug valve $C_v$, clack valve losses, pump volumetric efficiency, gear mesh efficiency, bearing friction, ball restitution: all tunables without sourced values.
6. **Whistle onset/overblow thresholds and Strouhal number** for a water-driven whistle; actual air flow al-Jazari's devices produced.
7. **Actual al-Jazari dimensions** (Hill 1974 translation) for the elephant-clock bowl, onyx orifice, tipping buckets and pump were not retrieved; only reservoir and float-chamber sizes are sourced [S15].
8. **Wall-buoyancy correction**: keep "effective mass" abstraction or expose material density to players?
9. **Rapier deterministic package name/version** and whether it is bit-identical across iOS Safari and Android Chrome WASM in practice — only needed if a cosmetic rigid-body layer is adopted.
10. **`Math.sqrt` on pre-ES2025 engines**: spec-exact only since ES2025 [S28]; believed exact in all shipping engines, to be confirmed by the D1 hash test on old Android WebViews.

---

## Sources

Fetched or searched this session:

- [S1] Wikipedia, "Torricelli's law" — https://en.wikipedia.org/wiki/Torricelli%27s_law
- [S2] LMNO Engineering, tank discharge calculator and coefficient table (cites Dally et al. 1993; Davis 1942; Streeter et al. 1985) — https://www.lmnoeng.com/TankDischarge.php
- [S3] US Bureau of Reclamation, *Water Measurement Manual*, ch. 2 — https://www.usbr.gov/tsc/techreferences/mands/wmm/chap02_08.html ; University of Houston note on velocity coefficients — https://engines.egr.uh.edu/sites/engines/files/talks/VelocityCoefficients.pdf
- [S4] USBR *Water Measurement Manual*, ch. 9 Submerged orifices — https://www.usbr.gov/tsc/techreferences/mands/wmm/chap09_01.html
- [S5] Low-Reynolds orifice behaviour (search summaries): https://journals.riverpublishers.com/index.php/IJFP/article/download/617/355/1531 ; https://digitalcommons.usu.edu/etd/869/ ; https://imeko.org/publications/tc9-2019/IMEKO-TC9-2019-067.pdf ; https://apps.dtic.mil/sti/pdfs/AD0743479.pdf
- [S6] MathWorks Simscape, Constant Area Hydraulic Orifice (critical Reynolds number default 12; cites Merritt 1967) — https://www.mathworks.com/help/simscape/ref/constantareahydraulicorifice.html (search summary; direct fetch returned 404)
- [S7] Wikipedia, "Capillary flow porometry" ($\Delta P = 4\gamma\cos\theta/D$) — https://en.wikipedia.org/wiki/Capillary_flow_porometry
- [S8] Clanet & Lasheras, "Transition from dripping to jetting" (J. Fluid Mech. 1999) — https://researchportal.ip-paris.fr/en/publications/transition-from-dripping-to-jetting/ ; https://arxiv.org/pdf/2507.06800
- [S9] Wikipedia, "Elephant clock" — https://en.wikipedia.org/wiki/Elephant_clock
- [S10] GKToday, "Ghati Yantra" — https://www.gktoday.in/?p=30785 ; Wikipedia, "Water clock" — https://en.wikipedia.org/wiki/Water_clock
- [S11] Wiktionary, "Appendix: Hindu units of measurement" — https://en.wiktionary.com/wiki/Appendix:Hindu_units_of_measurement
- [S12] *International Scholastic Journal of Science* 13(1), 2019, sinking-bowl ("Fenjaan") clock study (abstract via catalogue) — https://searchworks.jioinstitute.edu.in/articles/edsdoj__edsdoj.f65f6599a275458182759cb0b3762d88
- [S13] Physics Forums thread, sink time vs hole diameter — https://physicsforums.com/threads/relating-sink-time-to-hole-diametre-water-bowls.596385
- [S14] Al-Hassani, "Al-Jazari's Castle Water Clock: Analysis of its Components and Functioning" — https://muslimheritage.com/al-jazaris-castle-water-clock/
- [S15] D. R. Hill, "al-Jazari", *Complete Dictionary of Scientific Biography* — https://www.encyclopedia.com/doc/1G2-2830904902.html
- [S16] Wikipedia, "Siphon" — https://en.wikipedia.org/wiki/Siphon
- [S17] Boatwright et al., "The height limit of a siphon", Sci. Rep. 2015 — https://ui.adsabs.harvard.edu/abs/2015NatSR...516790B ; https://phys.libretexts.org/Courses/Prince_Georges_Community_College/General_Physics_I%3A_Classical_Mechanics/52%3A_Fluid_Dynamics/52.05%3A_The_Siphon
- [S18] Wikipedia, "Pythagorean cup" — https://en.wikipedia.org/wiki/Pythagorean_cup ; University of Oregon demo — https://physdemo.uoregon.edu/index.php/Tantalus_Cup_--_siphon_vase
- [S19] Bell-siphon failure modes (hobby/industrial, unverified numbers) — https://www.physicsforums.com/threads/physics-of-a-bell-siphon.926809/ ; https://industrialmonitordirect.com/blogs/knowledgebase/sizing-air-regulated-covered-siphons-for-water-treatment-pilot-plants
- [S20] "Transitional and Weir Flow in a Vented Drop Shaft with a Sharp-Edged Intake" (2016), pipe Froude number — https://www.iris.unina.it/retrieve/e268a732-5101-4c8f-e053-1705fe0a812c/2016_Transitional%20and%20Weir%20Flow%20in%20a%20Vented%20Drop%20Shaft%20with%20a%20Sharp-Edged%20Intake.pdf
- [S21] Wikipedia, "Water wheel" — https://en.wikipedia.org/wiki/Water_wheel
- [S22] Penn State MTAH, "Vertical waterwheel" (Smeaton) — https://engr.psu.edu/MTAH/articles/vertical_waterwheel.htm
- [S23] Müller & Kauppert, "Performance characteristics of water wheels", J. Hydraulic Research 42(5), 2004, doi 10.1080/00221686.2004.9641215 — https://www.iahr.org/library/info?pid=5387 ; https://eprints.soton.ac.uk/53600 ; Quaranta & Müller, Sagebien and Zuppinger wheels — https://eprints.soton.ac.uk/415215/
- [S24] Wikipedia, "Ismail al-Jazari" (pump description) — https://en.wikipedia.com/wiki/Al-Jazari
- [S25] Suction lift limits — https://www.ksb.com/en-global/centrifugal-pump-lexicon/article/geodetic-suction-lift-1117712 ; https://processengineering.co.uk/article/2019233/maximum-suction ; https://knf.com/en/us/stories-events/news-stories/article/understanding-suction-height
- [S26] J. Wolfe, UNSW, "Air speed and blowing pressure in woodwind and brass instruments" — https://newt.phys.unsw.edu.au/jw/air-speed.html
- [S27] D. McKinnon, recorder air-jet thesis, Univ. of Colorado (blowing pressures 59–1058 Pa) — https://spot.colorado.edu/~pricej/downloads/DanielMcKinnonHonorsThesis.pdf
- [S28] stdlib, "Whose maths is it?" (ECMAScript Math exact vs implementation-approximated) — https://dev.to/stdlib/whose-maths-is-it-knc
- [S29] Bug report: simulation diverges between JS engines due to Math.sin/cos — https://codeberg.org/perplexdotgg/bounce/issues/8
- [S30] E. Catto, "Determinism" (Box2D v3) — https://box2d.org/posts/2024/08/determinism/
- [S31] Planck.js, "Limitations" — https://unpkg.com/planck@1.5.1/docs/pages/limitations.md
- [S32] Rapier JavaScript determinism guide — https://rapier.rs/docs/user_guides/javascript/determinism
- [S33] Rapier determinism packages — https://rapier.rs/docs/user_guides/templates/determinism/ ; https://npmjs.com/package/@dimforge/rapier3d

Checked but not useful: Europhysics News infographic "Physics of the water clock" (doi 10.1051/epn/2025507) — inflow-clepsydra poster only, no sinking-bowl data.

Standard results derived here and marked [T] (Atwood machine, slider-crank, rolling sphere, metacentric stability, Blasius friction, pipe resonances, impulse wheel) are textbook mechanics; they were re-derived and numerically checked, not matched against a fetched page.
