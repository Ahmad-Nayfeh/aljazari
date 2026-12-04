# Research round 1 — analysis

Date: 2026-12-04. Track reports (full detail and sources): `round1/A_history.md`, `round1/B_physics.md`, `round1/C_gamedesign.md`, `round1/D_art_audio.md`, `round1/E_technology.md`.

Method note: tracks A and B read Hill's 1974 translation and al-Hassan's 1979 Arabic edition (both in copyright) from archive.org OCR, for understanding only. Nothing from them is reproduced. OCR damaged some fractions in dimensions; those are flagged in track A and must be re-read from page images before a player sees them.

## 1. What we learned

### A. The book
- **Structure confirmed from al-Jazari's own preface:** 50 devices (ashkāl) in six categories (anwāʿ): 10 clocks, 10 drinking-session vessels and figures, 10 pitchers/basins for hand-washing and phlebotomy, 10 fountains and perpetual flutes, 5 water-raising machines, 5 miscellaneous.
- **Elephant Clock (I.4)** is one of the most completely specified machines: a perforated bowl (ṭarjahār) sinks in half an *equal* hour → trapped air blows a whistle → a chain trips a one-ball release → ball spins the bird, is routed alternately left/right by a bistable "balance" → falls from a falcon's beak into a serpent's mouth → the overbalanced serpent swings down and its chain hauls up and empties the hinged bowl → ball rolls into a vase, tips a spoon (mahout strikes), hits a cymbal → serpent swings back, bowl floats again. A scribe's pen, driven by a ball riding in the bowl via string and pulley, sweeps 7½ divisions of 4 minutes.
- **Simplest machines (ranked):** the boat that sinks in an hour and whistles (VI.5); the plain ṭarjahār; the tipping bucket (kaffa, defined in I.2); the whistle vessel that empties itself by siphon; the beaker clock (I.5: outflow vessel, float, pulley, pointer); the wine servant (II.10: drip → tipping bucket → weight-released latch → trolley).
- **Other well-specified candidates:** peacock basin (III.9: valve, siphon, two floats at two heights sequencing two servant figures); fountain of two tipping buckets (IV.1: a self-sustaining hourly oscillator); musicians' boat (II.4: tipping bucket → scoop-wheel → peg shaft → whistle vessel with siphon); Castle Clock (I.1: float-chamber constant-head valve + rotating-disc regulator for temporal hours); pump (V.5: paddle wheel → gear → pin-in-slot swinging arm → two opposed cylinders with clack valves and suction pipes, ≈20 cubits lift).
- **Vocabulary:** 70 terms with Arabic script, transliteration and source; several spellings still marked unverified.
- **Images:** six Met folios (incl. Elephant Clock 57.51.23) and Cleveland 1945.383 are CC0 by the museums' own API records.

### B. Physics
- Lumped model is sufficient: vessel **volumes** are the state (mass conserved exactly), level is derived from shape; one orifice law with sourced discharge coefficients (0.61 sharp-edged, 0.80 short tube, 0.98 rounded).
- **Sinking bowl:** quasi-static Archimedes balance. For a cylindrical bowl the driving head is constant, `m/(ρA)`, so sink time is `(AH − m/ρ)/(Cd·a·√(2g·m/(ρA)))`: time ∝ 1/hole area, and a *heavier* bowl sinks faster twice over (less volume to fill, more head). A hemispherical bowl (al-Jazari's) needs quadrature; its head falls about threefold as it fills.
- Siphons and tipping buckets are state machines with hysteresis; floats, the regulator chamber and whistle air are stiff and must be solved algebraically/implicitly.
- **No general rigid-body engine is needed** — every mechanism in the candidate machines is a 1-DOF chain (lever, pulley, drum, pin-in-slot, serpent on an axle). Balls move along authored channels with real kinematics.
- **Determinism:** fixed step, only `+ − × ÷ √` at runtime (exact under IEEE-754 in every JS engine); the other `Math` functions are implementation-approximated and are banned from the simulation.
- 40 hand-calculated validation cases (V1–V13, D1), each recomputed by script.

### C. Game design
- Each machine twice: **Restore** (historical layout present, a subsystem missing or mis-set; everyone finishes) then **Commission** (same parts, changed requirement, open-ended, optional).
- Tuning must be reasoning, not bisection: instruments from level one, quantised parameters with a craft reason (drill bits, weights, peg holes), a target-vs-actual **event timeline** that can be scrubbed, run at 1×–100× and "skip to next event", a notebook that plots runs.
- New part in four beats: see it work → place it (one slot) → tune it (one parameter) → use it in the machine.
- Three conflicting metrics per level with al-Jazari's own design as a marker; local histograms precomputed from the enumerated solution space (no server).
- Payoff order: the machine's own sound → UI fades → it runs a second cycle by itself → manuscript page → only then numbers.
- RTL: mirror the UI, never the machine or the manuscript; timeline direction is a real decision.

### D. Art, audio, licences
- Palette sampled from the museum photographs (paper `#E3CFA8`, vermilion `#B8402B`, lapis `#1F4E79`, verdigris `#4F7A5A`, orpiment `#E0B23E`, gold `#C9A04A`, ink `#2A2520`…). Paper is 70–85 % of every page; standing water is a dark blue field with stacked light wavy lines; falling water is a wiggly braid; projection is flat, mixed side/plan views.
- Fonts (all SIL OFL, subsettable): Amiri (manuscript voice), Noto Naskh Arabic (UI), Reem Kufi (label letters).
- Audio: procedural WebAudio synthesis is the only route with guaranteed clean licensing; a few logged Freesound CC0 files possible; no CC0 oud recording found.

### E. Technology
- Top two: (1) TypeScript + Vite + PixiJS 8 + DOM overlay + Capacitor 8 for the APK; (2) Godot 4.7.2 (Compatibility renderer, single-threaded web export, native APK).
- Measured before any prototype: Godot's web engine alone is 6.9 MB brotli (39.5 MB raw wasm); PixiJS full bundle is 0.2 MB brotli.
- Lighthouse no longer has a PWA category (removed in v12); gate §4 "Lighthouse ≥ 90" therefore means the performance and accessibility categories, as the build prompt already words it.

## 2. What this changed in our understanding

| Before | After round 1 | Consequence |
|---|---|---|
| Elephant Clock uses a float regulator and tells temporal hours (as English Wikipedia says) | It tells **equal** hours; the only timer is the sinking bowl. The regulator belongs to the Castle Clock. | The Elephant Clock level has no flow regulator. Constant-head regulation, if taught, belongs to a Castle Clock level. |
| "Phoenix", "dragons", multicultural symbolism | Text says "a bird" and "serpents"; no symbolism passage found in the chapter | The game says bird and serpents. The symbolism reading may appear only as a labelled modern interpretation, if at all. |
| The mahout strikes a cymbal | The mahout strikes the elephant's head with axe and mallet; the *ball* strikes the cymbal | Animation and sound follow the text. |
| Beaker clock is a sinking-bowl clock | It is an outflow clock with a tapered vessel, a float, a pulley and a pointer | It is the natural level for "vessel shape vs. falling head". |
| "Saqiya" for the pot-chain machine | In the text *sāqiya* is the irrigation channel; the pot chain is the "Sindī wheel" | Glossary must not attribute the modern sense to al-Jazari. |
| "Camshaft", "crankshaft", "double-acting pump", "flush mechanism", "programmable" | All are modern labels; the text has pegs (shaẓiya) on a shaft, a pin in a slotted arm, two opposed single-acting cylinders, a self-priming siphon, and fixed pegs | In-game text uses the text's own description first and names the modern term as modern. |
| A rigid-body physics engine is probably needed | Not needed; and Planck.js is not cross-platform deterministic | Custom reduced-coordinate mechanisms. Removes the biggest determinism risk. |
| The Freer folios are open access | They do not appear to be CC0 (unconfirmed: site blocked automated access) | Only 8 objects are cleanly shippable so far. No open image yet for fountains or door devices. |
| Label letters in the manuscripts are red | In the 1315 folios inspected they are dark ink | Red letters would be our stylisation, to be stated as such if used. |

## 3. Contradictions and disagreements recorded

1. **Dates.** Completion: 16 January 1206 (Oxford colophon, per track A) vs. Hill's "1204 or 1206"; a Leiden colophon reads 606 AH. Death "1206" and birth "1136" have no primary basis found. Service start 570/575/577 AH by source.
2. **Court seat:** Āmid (from the text) vs. Mardin (Wikipedia).
3. **Castle Clock musicians:** five (Hill's reading of the text) vs. six (Unat).
4. **Which falcon fires first** in the Elephant Clock: the text is internally inconsistent. The game must not claim an order as historical.
5. **Fountain interval:** one hour (IV.1, text) vs. "15 minutes" (Unat; that is IV.3).
6. **1354 manuscript location:** Topkapı 3606 (Hill) vs. Süleymaniye Ayasofya 3606 (al-Hassan, Sezgin).
7. **Physics vs. teaching:** game design wants "half the hole area, double the time" to be visibly true; real discharge coefficients at the bowl hole's Reynolds number (≈300–3000) are not constant, and a dry 1 mm hole needs ≈25–30 mm of head to start flowing at all (capillary barrier), more than the ≈18 mm available in the worked example.
8. **Timeline direction** for Arabic: guidelines conflict.

## 4. Gaps

- G1. No primary-source (manuscript) basis has been read yet; everything rests on the two modern editions. No manuscript folio text has been transcribed. No free machine-readable Arabic text was found.
- G2. Chapters not read in full: I.2 (where the tipping bucket is defined), I.6, I.9, I.10, most of II, III.1–2, III.4–8, IV.4–6, IV.9–10, VI.1–4.
- G3. Damaged fractions in dimensions (elephant body sheet, castle clock disc, boat sizes, I.3 float diameter).
- G4. No quantitative reconstruction of any machine yet: masses, lever arms and volumes that make the Elephant Clock's serpent actually haul up a sunken bowl with a 30-dirham ball; whether al-Jazari's numbers close.
- G5. Discharge coefficient in the low-Reynolds regime; capillary start/stop head; a measured sinking-bowl dataset.
- G6. Siphon priming at low inflow; whistle onset.
- G7. Freer/Smithsonian and LACMA licence wording; open images for categories IV and VI; whether any digitised complete manuscript is openly licensed.
- G8. Whether an al-Jazari game already exists (one search only).
- G9. Real-device performance: no phone is available in this environment. Only emulated CPU throttling can be measured.

## 5. Plan for round 2 (derived from the above)

| Track | Questions | Why |
|---|---|---|
| A2 history | (1) Find digitised manuscripts with readable folios (Topkapı A.III 3472, Bodleian Greaves 27, Leiden Or. 656 / Or. 117, Chester Beatty Ar 4187, Süleymaniye, BnF, Met/Cleveland folio text) and their licences; locate the folios for I.4, VI.5, I.2 (kaffa), II.10, III.9, IV.1, I.5, V.5. (2) Re-read from page images of the editions the damaged dimensions for these chapters. (3) Read I.2 in full; second independent scholarly source for each mechanism (Hill's other works, al-Hassan & Hill *Islamic Technology*, Wiedemann & Hauser, museum catalogues, papers on reconstructions). (4) Settle wording for dates, court seat, title. | G1, G2, G3; contradictions 1–6; convergence criterion 2 |
| B2 physics | (1) Quantitative reconstruction of each candidate level machine from the text's numbers: VI.5 boat, kaffa, whistle-siphon vessel, I.5 beaker (taper for linear fall), II.10, III.9, IV.1, I.4 (serpent balance, haul-up torque, bowl tipping, ball path timing), V.5. Report whether the historical numbers close and what must be reconstructed. (2) Cd vs. Reynolds for small sharp orifices; capillary threshold for a *wetted* hole; published sinking-bowl measurements. (3) Siphon priming rule; whistle onset. | G4, G5, G6; contradiction 7; convergence criteria 3 and 5 |
| C2/D2 design & licences | (1) Existing al-Jazari / Islamic-automata games (app stores, itch, Steam; Arabic and Turkish searches). (2) Freer, LACMA, Chester Beatty, Bodleian, Leiden, Topkapı, BnF licence statements, read from the pages themselves; open images for fountains and category VI. (3) Timeline-direction evidence from Arabic apps. | G7, G8; contradiction 8 |
| E technology | Build and measure the two prototypes (already started). | Convergence criterion 4; G9 as far as possible |

## 6. Provisional conclusions (to be confirmed or overturned by round 2)

- Candidate campaign, in teaching order: VI.5 boat (ṭarjahār) → tipping bucket and the wine servant II.10 → whistle vessel / peacock basin III.9 (siphon, floats) → beaker clock I.5 (float, pulley, vessel shape) → fountain IV.1 (oscillator) → **Elephant Clock I.4** → pump V.5 as epilogue. Castle Clock regulator and the musicians' boat are the next in line if quality allows.
- Simulation: custom lumped hydraulics + reduced-coordinate mechanisms + authored ball channels, fixed step, restricted arithmetic.
- Images shipped in the game: museum CC0 records only.
