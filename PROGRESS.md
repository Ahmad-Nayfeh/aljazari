# PROGRESS

Updated 2026-12-11 (ninth update: twelve machines, forty-nine levels). One machine is complete at a time; the next starts only when this one is polished.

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
| Level 2.4, commission «مجلس الشراب» (four glasses, each within 30 s of its eighth of an hour, under 60 mL wasted; drip hole, tank height, axle and counterweight all free) | done; only 0.7 mm + 35 cm + 30 mm + 700 g passes (worst glass 13 s off, 41 mL wasted) |
| Drawing: tank, bucket, trough, servant on trolley, door | done, procedural; plainer than Machine 1 (no splash, no ripples in the trough) |
| Sound | own sounds for the tip (slosh), the doors, and the glass set back; water and clicks shared with Machine 1 |
| Library page with the kaffa quotation (read from Berlin f. 24v) and the Oxford variant | done |
| After she comes out, the glass is taken and she is pushed back | done in level 2.4 (a fixed 25 s; no guest is drawn) |

## Machine 3 — فنكان الفيل, the Elephant Clock (book I.4) — playable

| Part | State |
|---|---|
| Simulation: hemispherical bowl with falling head, scribe's pen, ball release, serpent as a balance with chain load, tail and pivot friction, refloating | done, 9 automated checks pass (E1–E9), with the Balance (bistable channel with lead ball) and the centre chain |
| Level 3.1 «الطرجهار» (bowl sinks at 30 min ± 30 s) | done; solution 2.2 mm → 30:01 |
| Level 3.2 «كالميزان» (serpent's tail weight) | done; 40 g works; 5–10 g never returns, 120 g stalls, 200 g never tips |
| Level 3.3 «يمنةً ويسرة» (lead ball of the Balance; four balls must go right, left, right, left) | done; 15 g works (the text's five dirhams); 3–6 g has no memory, 150–250 g is never turned |
| Level 3.4 «الفيل» (hole, tail and lead ball; four strokes in two hours, alternating) | done; 2.2 mm + 40 g + 15 g → last stroke 18 s from true |
| Level 3.5, commission «نهارٌ كامل» (twelve strokes in six hours, each within 20 s; adds a trimming weight in the bowl) | done; needs the 2 g trim (worst stroke 4 s off); without it stroke 5 is 24 s late because each rescue costs about 5.7 s |
| Drawing: elephant with a window on the tank, scribe and scale, castle, bird, two falcons, two serpents, two vases, mahout, the Balance seen through an opening in the castle wall, hour dial of fifteen holes on the dome | done, procedural, new (no manuscript copied) |
| The riding ball in the bowl, the spiral magazine of balls, the figure pointing to the hours | **not drawn** |
| Sound | bird's whistle, cymbal bell, clicks; reused from Machine 1's set |
| Library page | done; the quotation for I.4 is shown after level 3.4 as an **edition reading** (al-Hassan p. 117), not checked against a manuscript |

## Machine 4 — فوّارة الكفّتين, the fountain of the two tipping buckets (book IV.1) — playable

| Part | State |
|---|---|
| Simulation: supply into a rocking pipe, two compartments with downpipes, standing head against nozzle size, six curved jets (ballistic), bleed through an onyx into a tipping bucket that kicks the pipe over | done, 7 automated checks pass (F1–F7) |
| Level 4.1 «قضيبٌ منتصب» (rod ≥ 1.2 m, nothing runs over) | done; 8 mm → 1.29 m; 7 mm runs over, 12 mm gives 0.26 m |
| Level 4.2 «ستة صوالجة» (arcs land 1.1–1.6 m out) | done; 3.5 mm passes; 3.0 mm throws water outside the pool |
| Level 4.3 «التبدّل» (old shape dies within 30 s, nothing runs over) | done; 10 cm compartment → 26 s; 7 cm runs over, 28 cm takes 52 s |
| Level 4.4 «ساعةٌ لكل شكل» (change at 60 ± 1 min) | done; 1.0 mm → 59:11, and the second hour is the same length |
| Level 4.5, commission «بركة القصر» (stronger supply; nozzle, holes, compartment and onyx all free) | done; 10 mm + 4.5 mm + 14 cm + 0.8 mm passes |
| Drawing: machinery house (enlarged), rocking pipe and funnel, buckets, compartments, downpipes, pool and jets to scale with a numbered rule | done, procedural |
| Library page with the heading sentence of IV.1 | done; **edition reading** (al-Hassan p. 394) |

## Machine 5 — المضخّة ذات الأسطوانتين, the two-cylinder pump (book V.5) — playable

| Part | State |
|---|---|
| Simulation: slot-rod kinematics, two opposed cylinders, four flap valves that can be fitted either way, suction limit, riser filling, paddle wheel with thrust ∝ (stream − paddle speed)², gear, stall and end-of-stroke strike | done, 9 automated checks pass (P1–P9) |
| Level 5.1 «الردّادات» (fit the two flaps; turned by hand) | done; one of four ways works; the other three fail differently (runs dry, locks, pumps backwards) |
| Level 5.2 «الوتد في القرص» (dowel distance; ≥ 63 L in 5 min) | done; 8 cm → 65 L; 10 cm → 61 L; 12 cm strikes the cylinder end |
| Level 5.3 «الدولاب والقرص» (gear in a slow stream; ≥ 29 L in 5 min) | done; 3 → 31 L; 1.5 and 2 stall; 4 → 27 L |
| Level 5.4, commission «عشرون ذراعًا» (gear and dowel; ≥ 140 L in 10 min) | done; three answers: 1.5 + 6 cm, 2 + 8 cm, 3 + 10 cm |
| Drawing: paddle wheel, shaft and gear edge-on, toothed disc and dowel, slotted lever, cylinders with pistons and flaps that open and shut, pipes, broken riser, channel | done, procedural, flattened as a manuscript would |
| Library page with the heading of V.5 | done; **edition reading** (al-Hassan p. 458), exact wording of the ornamental heading uncertain, and said so |

## Machine 6 — طاووس الوضوء, the peacock basin (book III.9) — playable

| Part | State |
|---|---|
| Simulation: tail tank, ring valve, body tank, siphon in the neck with a priming rule, basin draining into the pedestal, two floats and their slaves | done, 7 automated checks pass (Q1–Q7) |
| Level 6.1 «عطفة العنق» (pouring lasts 75–105 s and the body empties) | done; 6 mm → 1 min 34 s; 4 mm → 3 min 27 s; 8 mm → 54 s; 14 mm never primes |
| Level 6.2 «الغلامان» (soap 15–25 s after the pouring begins; towel at its end) | done; floats at 6 cm and 24 cm |
| Level 6.3, commission «طاووس الوليمة» (larger vessel; bore and both floats) | done; 8 mm + 7 cm + 23 cm (9 cm for the soap also passes, at 25 s) |
| Drawing: pedestal with floats and rods, basin, hollow columns, castle with two doors and two slaves, peacock cut open (tail tray, ring and plug, body, siphon, bend marked) | done, procedural |
| Library page with the sentence describing the peacock | done; **edition reading** (al-Hassan p. 374) |

## Machine 7 — ساعة الكأس, the beaker water-clock (book I.5) — playable

| Part | State |
|---|---|
| Simulation: outflow through an onyx below the floor, beaker of variable profile, hourly falls, float, pulley and pen | done, 7 automated checks pass (B1–B7) |
| Level 7.1 «كأسٌ يفرغ» (straight-sided beaker empties at 14:30 ± 10 min) | done; 1.4 mm → 14:30; then the level shows the hours were unequal (5.4 cm against 1.7 cm) |
| Level 7.2 «طَرْق الكأس» (equal hourly falls within 6 %) | done; floor 25 cm + middle 43 cm → 3.4–3.5 cm every hour |
| Level 7.3 «بكرة الكاتب» (pen completes one round) | done; 16 cm; 14 cm overshoots to 16.5 h, 20 cm stops at 11.5 h |
| Level 7.4, commission «ساعة السفر» (smaller beaker; floor, middle, onyx, pulley) | done; 19 cm + 32 cm + 0.8 mm + 14 cm → 14:27 |
| Drawing: beaker cut open on its closed base, rule with the hour marks the water leaves, float, two pulleys, weight, scribe, the ring seen from above, strokes for the hourly falls | done, procedural |
| Library page with the commissioning sentence | done; **edition reading** (al-Hassan p. 154), opening words supplied by the editor |

## Machine 8 — ساعة القلعة, the castle clock's water train (book I.1) — playable

| Part | State |
|---|---|
| Simulation: reservoir, tap with float valve, float chamber, disc regulator with the onyx at a chosen distance and angle, twelve doors by day and twelve by night, refill at sunset | done, 8 automated checks pass (C1–C8) |
| Level 8.1 «الرُّبع» (with or without the float chamber; the onyx) | done; without it the first door opens at 0:50 and the last hour takes 2:09; with it and 1.7 mm every door is on its hour |
| Level 8.2 «أوّل الثور» (the pointer's mark for a day of 13 h 9 min) | done; the equal division's 60° runs 34 min early, 48° passes |
| Level 8.3 «النظير» (distance of the onyx from the centre, judged on the night of the longest day) | done; 9 cm (the text's "about 4½ fingers") passes |
| Level 8.4, commission «مدينةٌ أبعد شمالًا» (longest day 15 h: onyx, head at Cancer, distance) | done; two designs pass (1.7 mm + 12.6 cm + 11.2 cm, 1.6 mm + 16.1 cm + 14.3 cm) |
| Drawing: reservoir on its stand, float and string, tap, float chamber with float and plug, the disc with onyx, pointer and the head marked in red, trough, the screen of twelve doors with the crescent, day and night | done, procedural; the chamber and disc are enlarged |
| Sound | door knocks and the water poured back at sunset; shared set |
| Library page with the sentence about the equal division | done; **edition reading** (al-Hassan p. 10), read from the page image |
| Falcons, balls, musicians, zodiac discs, roundels, the wheels behind the screen | **not built** |

## Machine 9 — الزمر الدائم, the perpetual flute with two tipping buckets (book IV.8) — playable

| Part | State |
|---|---|
| Simulation: supply channel, rocking tank, two tipping buckets, funnels, two sealed tanks whose air leaves through a flute, two siphons | done, 9 automated checks pass (F1–F9) |
| Level 9.1 «صوتٌ من ماء» (bucket spout and flute windway, one charge) | done; 10 mm with 3 or 4 mm passes; 16 + 2 shrieks |
| Level 9.2 «السيفون» (bucket charge and siphon bore, one tank, five charges) | done; 2.2 or 2.4 L with 10–16 mm passes |
| Level 9.3 «كفّتان» (the whole machine; the channel's flow) | done; 80 and 95 mL/s pass |
| Level 9.4, commission «نَفَسٌ أطول» (phrases of forty seconds: spout, windway, siphon, flow) | done; six designs pass |
| Drawing: channel, rocking tank, buckets, funnels, tanks cut open, siphons, flutes with their breath, trough | done, procedural |
| Sound | two flute voices (D5, A4) driven by the air speed, harsh when overblown; pour, siphon break |
| Library page with the sentence about the siphon | done; **edition reading** (al-Hassan p. 427), read from the page image |
| The flute as an instrument (pitch from its length, finger holes) | **not modelled**: it speaks or does not, by the speed of the air |

## Machine 10 — فنكان السيّاف, the candle clock of the swordsman (book I.7) — playable

| Part | State |
|---|---|
| Simulation: even candle, burning rate by wick, cap, dish, pulleys and lead weight, channel of fourteen balls, falcon, swordsman who trims the wick | done, 9 automated checks pass (K1–K9) |
| Level 10.1 «ساعةٌ من شمع» (measure an hour's burn, choose the chamber) | done; 2.37 cm passes |
| Level 10.2 «الثقّالة» (the lead weight) | done; 220 and 400 dirhams pass; 200 lets the flame sink 1.2 cm; 150 and 180 go out |
| Level 10.3 «الغلام السيّاف» (the weight on his elbow) | done; 8 and 12 dirhams pass |
| Level 10.4, commission «شمعةٌ أصغر» (100 dirhams of wax: thickness, wick, chamber, ball) | done; one design passes (3.0 cm, 1 dirham, 2.2 cm, 12 dirhams) |
| Drawing: holder, sheath cut open, candle with its marks, dish, strings, pulleys, weight, channel and balls, cap, flame and wick, falcon, swordsman | done, procedural |
| Sound | ball, sword stroke, flame going out; shared set. No sound for the flame itself |
| Library page with the sentence about the even thickness | done; **edition reading** (al-Hassan p. 187), read from the page image |
| The other three candle clocks (I.8–I.10) | **not built** |

## Machine 11 — المغرفة, the ladle machines (book V.1 and V.2) — playable

| Part | State |
|---|---|
| Simulation: animal and lever, two pairs of wheels, quarter-wheel and lantern wheel, one to four ladles that rise, pour down their stems and fall back | done, 9 automated checks pass (M1–M9) |
| Level 11.1 «ربع دولاب» (teeth on the quarter-wheel) | done; five teeth pass |
| Level 11.2 «الدابّة والسهم» (the animal's wheel and the lever, 75 L/min from a donkey) | done; 36 teeth + 2 m and 48 teeth + 2.5 m pass |
| Level 11.3 «أربع مغارف» (number of ladles and the angle between quarter-wheels) | done; four at 90° pass (312 L/min for the pull of one) |
| Level 11.4, commission «ماءٌ أكثر» (lower bank, 280 L/min: teeth, wheel, lever, ladles) | done; two designs pass |
| Drawing: pool, stanchion, lantern wheel, ladles, quarter-wheels, toothed wheels, vertical axle, lever, donkey walking round, irrigation channel | done, procedural; several ladles are drawn about one centre |
| Sound | creak at each lift, splash at each fall; shared set |
| Library page with the sentence about the ladle pouring | done; **edition reading** (al-Hassan p. 441), read from the page image |
| V.3 (the ladle with a slotted crank) and V.4 (the chain of pots) | **not built** |

## Machine 12 — إبريق الحار والبارد, the pitcher of hot, cold and mixed water (book III.1) — playable

| Part | State |
|---|---|
| Simulation: heat between two chambers through one plate or two plates and an air gap, and to the room; the float, its lug and the deflector while filling; pouring through small holes with each chamber's air hole open or closed | done, 11 automated checks pass (P1–P11) |
| Level 12.1 «صفيحةٌ أم صفيحتان» (what stands between the chambers) | done; two plates 1 cm or a finger apart pass |
| Level 12.2 «الصدفة» (the lug's length and the weight under the disc's edge) | done; four of twenty choices pass |
| Level 12.3 «ثقبا العروة» (width and number of the holes into the spout) | done; four of fifteen choices pass |
| Level 12.4, commission «مائدة الأمير» (partition, temperature of the hot water, holes of the hot chamber) | done; four designs pass |
| Drawing: the pitcher cut open with both chambers, plates, deflector, float and lug, walnut and rod, handle with two air holes and a fingertip, spout, stream, basin; it tilts to pour and the water stays level | done, procedural; spout and handle are drawn at the sides (a liberty, said in the library) |
| Sound | click of the deflector, pour, spill; shared set |
| Library page with his sentence about the first pitcher with one plate | done; **edition reading** (al-Hassan p. 316), read from the page image |
| The other pitchers and basins of Category III (III.2–III.8, III.10) | **not built** |

## Release
| Item | State |
|---|---|
| PWA build | builds (`npm run build`), version 0.8.0; the home screen loads from a small script and the drawing engine loads after first paint |
| Copy into site repo `public/apps/aljazari/app/` + app page | 0.8.0 merged into the site's `main` on 2026-12-11 (pull request 31 of the site repo), with eleven in-game screenshots on the app page |
| Signed Android APK | built: `com.ahmadnayfeh.aljazari` 0.8.0 (versionCode 800), 4.2 MB, signature v2+v3 verified, same certificate as 0.2.0–0.7.0, offered for download on the site's app page. **Never installed or run on a device** (no phone or emulator in the build container) |
| GitHub Release | **not created**: this kind of session is not permitted to create releases. The signed APK and the signing key were handed to the owner as files instead |
| Lighthouse (mobile, home page, 2026-12-11, all twelve machines in the build) | performance **100**, accessibility **100** (largest paint 0.8 s, blocking time 30 ms). Measured in software rendering; a real phone is still unmeasured |
| Smoke run (`tools/smoke.mjs`) | on 2026-12-11 all 49 levels opened in Arabic and English at 390×844: no errors, no missing texts |

## Unfinished, honestly
- Twelve machines out of the book's fifty (the pitcher of hot and cold III.1, the ladle machines V.1–2, the swordsman's candle clock I.7, the perpetual flute IV.8, the boat VI.5, the tipping bucket and servant I.2/II.10, the Elephant Clock I.4, the fountain IV.1, the pump V.5, the peacock basin III.9, the beaker clock I.5, the water train of the castle clock I.1). The other forty-odd are not built; of the castle clock only the reservoir, float chamber and regulator are made, not its display; the musical automata are the most obvious absence.
- Every size in Machines 4–7 that the text does not give is our estimate (`HISTORY_NOTES.md`); the target times and volumes of their levels are ours.
- Machines 4–7 now have sounds of their own (jet, valve, creak, clank, spill, siphon breaking, figure, pen, drip); none has been heard on a phone's speaker.
- The peacock is drawn small on a phone because the whole tower is drawn to one scale; touching any drawing now magnifies it twice (touch again to return).
- No test on a real phone or emulator: the APK has never been installed; frame rate, GPU cost, touch feel and sound on a device are unverified.
- Firefox and Safari are untested: the build container has only Chromium.
- No human playtest. Whether the commission levels are fun or tedious is unjudged.
- GitHub Release not created (not permitted for this kind of session); the APK is on the site's app page instead.
- Quotations: q8 (boat), I.4 (elephant), II.10 (servant), IV.1 (fountain), V.5 (pump), III.9 (peacock), I.5 (beaker), I.1 (castle clock), IV.8 (flute), I.7 (candle clock), V.1 (ladle) and III.1 (pitcher) are edition readings (al-Hassan 1979), flagged as such in the game. A try to find q8 in the Berlin scan failed: the two images next to f. 133r belong to another treatise bound in the same volume, and the scan is not in reading order.
- Machine 1's commission is a 40-minute round with ballast, not the plan's two-hour launch (impossible with this hull).
- Machine 2's commission shows the servant's level only; the tank and its height are numbers, not drawn there.
- Elephant Clock: no spiral magazine, no riding ball, no hour-pointing figure; the dial is drawn on the dome.
