# PLAN — «الجزري: آلات الماء والوقت» / Al-Jazari: Machines of Water and Time

Version 2 (after the hostile review in `research/PLAN_REVIEW.md`). Research basis: `research/CONVERGENCE.md`.

## 1. What is being built, and the scope rule

A puzzle game in which the player restores al-Jazari's machines by placing, connecting and tuning his components under real, deterministic physics. Arabic first (right-to-left), English second. Free, offline, no accounts, no ads, no tracking, no network requests at run time.

**Scope rule (from the build prompt §0): excellence over count.** The first release contains **three machines, done fully**: simulation validated, puzzle, tutorial, art, animation, sound, library page with manuscript image and al-Jazari's words. Everything else is recorded in §10 and in the final "not finished" list. This scope is also what the owner's usage budget allows (`DECISIONS.md` #7).

**Product name.** «الجزري: آلات الماء والوقت» / "Al-Jazari: Machines of Water and Time". A bare «الجزري» is read in Arabic app stores as Ibn al-Jazarī, the tajwīd author; the title screen also shows the full name «بديع الزمان أبو العز إسماعيل بن الرزاز الجزري». No claim to be the first al-Jazari game (one exists since November 2026).

## 2. The player's loop

1. **Commission**: one sentence and a target drawn on the event timeline («يجب أن يغوص الزورق عند تمام الساعة»).
2. **Measure**: every vessel has a level gauge; the timeline records events (sinks, whistles, tips, ball drops).
3. **Adjust**: quantised, craft-motivated parameters only: a set of reamers (hole diameters), a set of weights, pivot holes, chain lengths. No free sliders.
4. **Run** at 1×, 8×, 60×, or "skip to the next event". The simulation is the same at every speed (fixed step; faster means more steps per frame).
5. **Compare**: actual event marker against the target marker, with the signed difference («تأخّر ٤ دقائق»). After a failed run the view goes to the first event that was early, late or missing.
6. **Notebook**: every run is a row (settings → result); after two rows it plots them, so the player sees the law (time against hole size) and not just a verdict.
7. **Payoff** when the target is met: the machine's own sound, the interface fades, the machine runs another cycle on its own, then the manuscript page and al-Jazari's sentence, and only then the numbers.

Each machine is played as **Restore** levels (the historical layout is there; a part is missing or mis-set). After the last Restore level of a machine, a **Commission** variant opens (a changed requirement with more than one answer).

## 3. Machines and levels of the first release

Teaching order: one new idea per level. All numbers marked R are reconstructions, listed in `HISTORY_NOTES.md`.

### Machine 1 — الزورق الصافر, the whistling boat (book VI.5)
*How it works:* a flat-bottomed brass boat (1½ spans ≈ 37 cm long; width R) with a drilled onyx in its floor floats in a tub. Water enters through the hole; the boat settles until its rim goes under at one equal hour. A hollow sailor stands in it; his tunic traps air, and when the boat founders the air is driven through a whistle in his head. The tub must be just deep enough that he sinks to the shoulders.
*Physics:* quasi-static float balance, inflow through the orifice with Reynolds-dependent discharge coefficient; founder event; trapped-air whistle.

| Level | Player does | New idea | Why it satisfies |
|---|---|---|---|
| 1.1 «انظر» | Sets the boat on the water and watches; reads gauge and timeline. Hole is far too big: it sinks in 9 minutes. | A hole turns water into time. Instruments. | First whistle; first data point. |
| 1.2 «المثقب» | Chooses among reamers to hit one hour (±1 min). | Time falls as the hole grows (≈ 1/d²). Two runs are enough to predict the third. | The prediction comes true. |
| 1.3 «الحوض» | The whistle is silent: sets the tub's water depth so the sailor sinks to the shoulders. | The event must also be *noticed*: al-Jazari's own reason for the device. | The sleeper wakes. |
| Commission | "A two-hour watch with the same boat": ballast weights and reamers; lighter boats ride higher and sink later, but a too-small dry hole will not start. | Mass and hole interact. | Several valid answers; notebook shows the trade. |

### Machine 2 — الكفّة وجارية الشراب, the tipping bucket and the wine servant (book I.2 §2 and II.10)
*How it works:* a tank in the top of a cupboard drips into a tipping bucket (kaffa): a half-boat vessel on an axle set off-centre. It sits still while filling and at "one more drop" tips, empties (100 dirhams ≈ 0.3 L) and falls back. The charge runs down a pipe into a glass held by a light figure on a small trolley on sloping channels; a hooked rod on her forearm holds her back until the weight of the wine lowers the hand and lifts the hook; she rolls forward and her other hand pushes the doors open — every eighth of an hour.
*Physics:* drip under a falling head; centre-of-mass tipping with hysteresis; latch released by weight; rolling down an incline with rolling resistance.

| Level | Player does | New idea | Why it satisfies |
|---|---|---|---|
| 2.1 «قطرة أخرى» | Moves the bucket's pivot between holes until it tips at the marked charge. | A steady flow becomes a sudden event; where the pivot sits decides when. | The snap of the tip. |
| 2.2 «ثُمن ساعة» | Chooses the drip hole so the bucket tips after 7½ minutes; discovers the second interval is longer because the tank's head has fallen. | Flow depends on head: intervals stretch as the tank drains. | An honest surprise explained by the gauge trace. |
| 2.3 «الكُلّاب» | Sets the hook's counterweight so an empty glass holds and a full one releases. | Weight as a trigger. | The doors open; she rolls out. |
| Commission | "Four servings, none later than 9 minutes": tank shape/height or dead head, bucket charge, drip hole. | Keeping the head nearly constant. | First taste of regulation, without a regulator. |

### Machine 3 — فنكان الفيل, the Elephant Clock (book I.4)
*How it works:* as in `research/round1/A_history.md` §2(a): the perforated bowl (ṭarjahār) sinks in half an equal hour while the ball riding in it turns the scribe by a string and pulley; foundering blows the whistle (the bird sings) and pulls the release, dropping one ball; the ball spins the bird, is sent left or right by the bistable balance, leaves a falcon's beak into a serpent's mouth; the overbalanced serpent swings down and its chain hauls up and empties the hinged bowl; the ball rolls into the vase, the mahout strikes, the ball rings the cymbal; the serpent's tail lifts it back and the bowl floats again.
*Physics:* hemispherical bowl with falling head; trapped-air whistle; one-ball release; bistable diverter; serpent as a one-degree-of-freedom balance loaded by the bowl through a chain that is slack while the bowl fills; ball kinematics along authored channels.

| Level | Player does | New idea | Why it satisfies |
|---|---|---|---|
| 3.1 «الطرجهار» | Reams the onyx so the bowl, with its riding ball, sinks in half an hour; the scribe's pen must reach 7½ divisions. | The hemisphere's head falls as it fills (the pen moves fast, then slowly). | The scribe writes the half hour. |
| 3.2 «كالميزان» | Trims the serpent's tail weight: it must rest head-up empty, tip with a ball in its mouth, lift the bowl, and return when the ball leaves. Too light a tail: it never returns. Too heavy: it never tips, or stalls with the bowl half out. | A balance with a job to do: an energy budget. | The bowl pours and floats again by itself. |
| 3.3 «يمنة ويسرة» | Sets the small lead ball of the diverter and the chain lengths so balls alternate sides and exactly one ball is released per pull. | Bistability; slack. | Left, right, left. |
| 3.4 «الفيل» | Everything together, with the day's balls loaded: the clock must run four half-hours unattended. | Integration. | The finale: bird, falcons, serpents, mahout, cymbal — the whole page alive. |
| Commission | "A clock for the longest day: 29 half-hours with no cycle more than a minute off." | Accuracy over many cycles (water lost to splashing is not modelled; drift comes from ball and chain weights). | Mastery. |

## 4. Simulation design

- **State** of each machine is a flat `Float64Array`; one pure function advances it by one fixed step (`dt = 1/120 s`). Faster play runs more steps per frame; "skip to next event" steps until the event log grows. The renderer interpolates between the last two states.
- **Arithmetic** in the simulation is restricted to `+ − × ÷` and `Math.sqrt`; a lint test fails the build if any other `Math` function or `**` appears under `src/sim/`. Trigonometric values needed by mechanisms come from our own fixed polynomial routines in `src/sim/detmath.ts`, tested against `Math.*` to a stated tolerance.
- **Hydraulics**: volumes are the state; levels come from vessel shape (prismatic, hemispherical cap, half-boat wedge). One orifice law `Q = Cd(Re)·a·√(2g·Δh)` with the published fit for `Cd(Re)` rewritten without `exp` (rational approximation, error bound tested), and a small-head regularisation. Capillary start threshold for a dry hole.
- **Floating bodies** (boat, bowl) are solved quasi-statically each step from Archimedes (algebraic for the boat, a few fixed Newton iterations for the hemisphere), never integrated explicitly.
- **Mechanisms** are reduced-coordinate single-degree-of-freedom bodies (tipping bucket, forearm with hook, trolley, serpent, diverter, pulleys) with semi-implicit Euler and unilateral stops; chains are one-sided constraints (slack or taut).
- **Balls** travel along authored channel paths with real kinematics (roll with `a = (5/7) g sin α`, free fall, a restitution on impacts marked as a tunable).
- **Events** are quantised to steps and appended to a log (`t`, kind); the timeline, the audio and the win check read only the log.
- **Long runs**: a half-hour is 216,000 steps. Budget: one step ≤ 0.4 µs·(state size), so that a half-hour skips in well under a second; measured in the test suite.
- **Validation** (`VALIDATION.md`, Vitest): the hand-calculated cases from `research/round1/B_physics.md` that apply (prismatic drain V1, cylindrical sinking bowl V5, hemispherical bowl V6, float draft V7a, tipping bucket V10, ball roll and fall V12g), the round-2 reconstructions (boat 3600 s, bowl 1800 s, bucket 300 mL), the serpent energy budget, determinism hashes, and step-size convergence (halving `dt` changes event times by less than a stated tolerance).

## 5. Art, animation, sound

- **Look:** a manuscript page. Paper `#E3CFA8` over 70–85 % of the screen; flat projection with mixed side and plan views; brown-black ink outlines of slightly uneven width; flat pigment fills (vermilion, lapis, verdigris, orpiment, gold) with a light hand-painted unevenness; standing water as a dark blue field with stacked light wavy lines; falling water as a wiggly braid; parts labelled with Arabic letters as al-Jazari labels his drawings. All drawn by our own code (vector shapes generated procedurally); nothing traced from a manuscript or from any other project.
- **Animation comes from the simulation**: positions, angles, levels and flows are read from state. On top, secondary motion that does not feed back into the simulation: water-surface ripples excited by events, chain sag, a settle after stops.
- **Performance budget:** main-thread work p95 ≤ 8 ms under 4× CPU throttling; static parts cached to textures; one optional full-screen paper-grain pass that a quality setting can turn off; canvas resolution capped (device pixel ratio ≤ 2).
- **Sound:** all synthesised with WebAudio from our own code (no samples, so no licences): water trickle and drips (filtered noise and bubble chirps), the whistle (flue-pipe tone with breath noise, pitch from the modelled pressure), brass knocks and the cymbal (modal synthesis), ball rolls. Triggered by the event log. No music in the first release.
- **Fonts:** Amiri (manuscript voice), Noto Naskh Arabic (interface), both SIL OFL, bundled and subsetted.

## 6. Interface, languages, accessibility

- Interface in the DOM over the canvas; `dir` switches with language. Layout mirrors in Arabic; the machine, the manuscript image and rotation directions never mirror. Timeline right-to-left in Arabic by default, with a setting. Arabic-Indic digits by default in Arabic, with a setting; all numbers pass through one formatter.
- Portrait first (phones); landscape and desktop get the same layout with the machine beside the panel.
- Tap-to-select alternatives for every drag; targets ≥ 48 px; no timed input; text-size setting; reduced-motion honoured; no information by colour alone (shapes, hollow/filled markers, line styles); contrast ≥ 4.5:1 for text on paper.
- One glossary file (Arabic, transliteration, English, source) feeds both languages; only verified terms are shown.

## 7. Library «خزانة الكتاب» and sources

Each restored machine gets a page: the manuscript image (only files the holding institution marks CC0 or Public Domain Mark: Met 57.51.23 for the Elephant Clock; Berlin Ms. or. fol. 3306 folios for the others), a short accurate explanation, al-Jazari's sentence in Arabic with our translation and its exact source and verification status, the list of our departures from the text, and a replay of the working machine. Every asset is listed with licence in `SOURCES.md`; departures in `HISTORY_NOTES.md`.

## 8. Technology and delivery

TypeScript, Vite, PixiJS 8 (WebGL2), DOM interface, `vite-plugin-pwa` (precache, works offline after one visit, served under `/apps/aljazari/app/`), Capacitor 8 for the Android APK (signed; the signing key is generated outside the repository and never committed). Tests: Vitest (physics, determinism, lint of the arithmetic rule), Playwright (smoke test of each level's known solution, frame-budget measurement, offline check), Lighthouse (performance and accessibility ≥ 90).

## 9. Build order

1. Project skeleton, simulation core, validation tests for the core laws.
2. **Vertical slice = Machine 1 complete** (all three levels, art, sound, timeline, notebook, library page, both languages, offline). Review against §0 of the build prompt; iterate until it passes; update `PROGRESS.md`.
3. Machine 2. 4. Machine 3. After each: tests, self-playtest as a first-time player, performance check, Arabic check, update `PROGRESS.md`, and ask whether the plan must change.
5. Release: PWA build placed in the site repository branch, signed APK, `README.md` (Arabic and English), `VALIDATION.md`, `HISTORY_NOTES.md`, `SOURCES.md`, the honest list of what is unfinished.

Why the slice is Machine 1 and not the Elephant Clock (the build prompt's suggested candidate): research found the Elephant Clock is the integration of every idea in the game; its bowl is the boat's principle. Building the boat first proves the whole pipeline (physics, timeline, art, sound, library, offline, Arabic) on the smallest machine, and its simulation code is reused directly by the Elephant Clock's bowl.

## 10. Recorded for later (not in the first release)

Sandbox «ورشة الجزري» with free building and design codes; local histograms of the solution space; beaker clock I.5; peacock basin III.9; fountain of two tipping buckets IV.1; Castle Clock regulator I.1; musicians' boat II.4; pump V.5; music; share-as-video; iOS-specific testing; trademark registry search before any store listing. Machines by other engineers (Banū Mūsā) remain out of scope.

## 11. Risks

| Risk | Handling |
|---|---|
| Real-device frame rate cannot be measured here | CPU budget under throttling; quality setting; stated plainly in the release notes |
| APK cannot be run here | Build, align, verify signature; state that it was not launched on a device |
| Usage budget ends before all three machines are excellent | Machines are finished one at a time; a release with fewer complete machines is acceptable, a release with unfinished ones is not |
| A reward quotation is wrong | Shown only with its source and status; manuscript check per machine before release |
| Art looks cheap | Slice review with screenshots at phone size; redo before moving on |
| The teams of the build prompt (§1.3) are one session | Each step is checked in a different role before moving on: physics by tests, history by re-reading the research file, design by a first-time-player pass, art by screenshot review |
