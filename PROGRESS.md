# PROGRESS

Updated 2026-12-05 (third update). One machine is complete at a time; the next starts only when this one is polished.

## Machine 1 — الزورق الصافر, the whistling boat (book VI.5) — playable

| Part | State |
|---|---|
| Simulation (fixed step 1/120 s, deterministic) | done, 18 automated checks pass (`VALIDATION.md`) |
| Level 1.1 «انظر» Watch | done, played through the real interface by `game/tools/play.mjs` |
| Level 1.2 «المثقب» The Reamer (founder at 60 ± 1 min) | done; solution 1.0 mm → 60:02 |
| Level 1.3 «الحوض» The Tub (whistle ≥ 5 s) | done; solution 13 cm → 5.8 s |
| Commission level (free design to a new target) | **not built**: see Unfinished |
| Manuscript-style drawing, water, sailor, whistle, bubbles | done, procedural, no copied art |
| Sound (synthesised: water, whistle, reamer, bell) | done; not yet judged by a human ear |
| Timeline, notebook with plot, speeds 1×/60×/600×, skip with slow-down before the event | done |
| Arabic (RTL, Arabic-Indic digits, RTL timeline) and English | done |
| Library page for the machine, with the two quotations and their sources | done |
| Offline after first visit (service worker) | checked by `game/tools/check.mjs` |
| Frame budget: p95 script time 5.9 ms at 4× CPU throttle (gate ≤ 8 ms) | measured in software GL only |

## Machine 2 — الكفّة وجارية الشراب, the tipping bucket and the wine servant (book I.2 and II.10) — playable

| Part | State |
|---|---|
| Simulation: draining tank, tipping bucket (centre-of-mass snap, weir pour, fall back), trough and pipe, glass, hook, trolley on a slope | done, 9 automated checks pass (K1–K9) |
| Level 2.1 «قطرة أخرى» (tip at 300 ± 15 mL by moving the axle) | done; solution 30 mm → 301 mL; 34 mm brims over without tipping |
| Level 2.2 «ثُمن ساعة» (first tip at 7:30 ± 10 s; then the second arrives late) | done; solution 1.0 mm → 7:31, second interval 29 s longer |
| Level 2.3 «الكُلّاب» (counterweight so she leaves with ≥ 280 mL) | done; solution 700 g → 288 mL; lighter spills, 900 g never releases |
| Commission level ("four servings, none later than 9 minutes") | **not built** |
| Drawing: tank, bucket, trough, servant on trolley, door | done, procedural; plainer than Machine 1 (no splash, no ripples in the trough) |
| Sound | reuses Machine 1's water and click sounds; no sound of its own for the tip yet |
| Library page with the kaffa quotation (read from Berlin f. 24v) and the Oxford variant | done |
| After she comes out, nobody takes the glass and pushes her back | **not built**: each run is one serving |

## Machine 3 — فنكان الفيل, the Elephant Clock (book I.4) — playable, reduced

| Part | State |
|---|---|
| Simulation: hemispherical bowl with falling head, scribe's pen, ball release, serpent as a balance with chain load, tail and pivot friction, refloating | done, 7 automated checks pass (E1–E7) |
| Level 3.1 «الطرجهار» (bowl sinks at 30 min ± 30 s) | done; solution 2.2 mm → 30:01 |
| Level 3.2 «كالميزان» (serpent's tail weight) | done; 40 g works; 5–10 g never returns, 120 g stalls, 200 g never tips |
| Level 3.3 «الفيل» (hole and tail together; four strokes in two hours) | done; 2.2 mm + 40 g → last stroke 18 s from true |
| The diverter level of the plan («يمنة ويسرة»: two falcons, two serpents, alternate sides) | **not built**; the game has one serpent and says so in the library |
| Commission level (29 half-hours) | **not built** |
| Drawing: elephant with a window on the tank, scribe and scale, castle, bird, falcon, serpent, vase, mahout | done, procedural, new (no manuscript copied) |
| Hours dial, the riding ball in the bowl, the second serpent | **not drawn** |
| Sound | bird's whistle, cymbal bell, clicks; reused from Machine 1's set |
| Library page | done; **no quotation** (none verified for this machine yet) |

## Release
| Item | State |
|---|---|
| PWA build | builds (`npm run build`), 0.9 MB precache; home screen loads from a 13 KB script, the drawing engine loads after first paint |
| Copy into site repo `public/apps/aljazari/app/` + app page | done on the site repo's work branch; the site builds, the game runs and reloads offline under `/apps/aljazari/app/` (checked locally); **not live until merged** |
| Signed Android APK | built: `com.ahmadnayfeh.aljazari` 0.1.0, 4.1 MB, signature v2+v3 verified. **Never installed or run on a device** |
| GitHub Release | **not created**: this kind of session is not permitted to create releases. The signed APK and the signing key were handed to the owner as files instead |
| Lighthouse (mobile, 2026-12-05) | accessibility **100**; performance **72**, gate of 90 **not met here**: first paint 0.8 s is good, but starting WebGL blocks the main thread and this container has only software rendering, so the number must be re-measured on a real device |

## Unfinished, honestly
- Everything listed as deferred in `PLAN.md` §10, and the Elephant Clock's diverter (second serpent and falcon), hours dial and a verified quotation.
- Commission levels of all three machines; Machine 2's own sounds and the servant's return.
- Machine 1 Commission level. With this hull a dry launch of two hours is impossible (the hole would be too narrow to start), so the level needs a redesign, not just numbers.
- No test on a real phone: frame rate, GPU cost, touch feel and sound on a device are unverified. Firefox and Safari are untested.
- No human playtest.
- Quotation q8 is an edition reading not yet checked against a manuscript (flagged in the game).
- No licence chosen for the source code (the owner's decision).
