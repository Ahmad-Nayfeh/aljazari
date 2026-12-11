# DECISIONS

Decisions taken without the owner (he is away), each with its reason. Newest last.

| # | Date | Decision | Reason |
|---|---|---|---|
| 1 | 2026-12-04 | Work only on branch `claude/stoic-fermi-b8mr3d` in both repositories; no pull request is opened unless the owner asks. | The session's push permission is limited to this branch. The game will therefore be delivered "ready to deploy" on that branch of the site repo; publishing to the live site needs a merge to `main` by the owner. |
| 2 | 2026-12-04 | Research is split into five parallel tracks per round (history, physics, game design, art/audio/licences, technology); each track writes a sourced report under `research/roundN/`, and `research/ROUND_N.md` is the cross-track analysis. | Matches the agenda in the build prompt §2 (A–E) and lets each track be checked against the others. |
| 3 | 2026-12-04 | The game will follow the site's existing layout: running app at `/apps/aljazari/app/`, APK and `latest.json` at `/apps/aljazari/`. | That is how every other app of the owner is published (site README, "Publishing an app"). |
| 4 | 2026-12-04 | Technology: TypeScript + Vite + PixiJS 8 (WebGL2) + DOM interface + custom fixed-step simulation + vite-plugin-pwa + Capacitor 8 for the APK. Godot 4.7.2 rejected. | Measured in `research/TECH_PROTOTYPES.md`: 0.33 MB vs 7.3 MB download, 1.1 s vs 10 s cold start, offline after one visit vs two, 7.3 ms vs 19 ms CPU per frame (p95, 4× throttle). Determinism and Arabic rendering were equal. |
| 5 | 2026-12-04 | No general rigid-body physics library. Simulation arithmetic is restricted to `+ − × ÷ √`. | Every mechanism in the candidate machines is a single-degree-of-freedom chain (`research/round1/B_physics.md` §9.6). With that restriction the same run gave identical state hashes in V8, QuickJS, and Godot native and WebAssembly builds. Planck.js states it is not cross-platform deterministic. |
| 6 | 2026-12-04 | The 60 fps gate is tested as a main-thread CPU budget under 4× CPU throttling (p95 ≤ 8 ms), because no phone is available. Real-device frame rate is reported as unverified. | Headless Chromium uses a software rasteriser, so its frame rate says nothing about a phone GPU. Claiming a real-device result without a device would be false. |
| 7 | 2026-12-05 | From now on, work serially in the main session; no parallel research or build agents. Research and build are scoped to what the first release actually needs. | The owner reported that about 15 % of his weekly usage was consumed in one hour and asked for the work to continue without wasting usage. Parallel researchers were the main cost. |
| 8 | 2026-12-05 | Manuscript images: ship only files that the holding institution itself marks CC0 or Public Domain Mark (Met, Cleveland, Staatsbibliothek zu Berlin Ms. or. fol. 3306). No Wikimedia "PD-Art"-only files, no Freer or Harvard images. | `research/round2/CD2_licences_priorart.md` §3.4: one-link provenance, no dependence on jurisdiction-specific rules about photographs of old works. |
| 9 | 2026-12-05 | Arabic interface defaults: event timeline runs right-to-left; Arabic-Indic digits; both switchable in settings. The machine and manuscript images are never mirrored. | Material and Apple right-to-left guidance; CLDR `ar-SA` numbering system (`CD2` §5). |

## 10. Android package name `com.ahmadnayfeh.aljazari`, version 0.1.0 (2026-12-05)
Chosen from the site's domain. It cannot be changed after people install the app without making it a different app. Portrait only.

## 11. Machine 3 is shipped reduced (2026-12-05)
One serpent and one falcon instead of two, no diverter level, no hours dial, no commission levels. Reason: usage budget; the timekeeping loop (bowl, scribe, ball, serpent, refloat) is complete and validated, and the reduction is stated in the game's library page and in `HISTORY_NOTES.md`. The plan's level 3.3 «يمنة ويسرة» is not built; the game's 3.3 is the plan's 3.4 «الفيل».

## 12. The web game is added to the site repo on the work branch only (2026-12-05)
`public/apps/aljazari/app/` plus an app page (`content/apps/details/aljazari.ts`) on branch `claude/stoic-fermi-b8mr3d` of the site repo. Nothing is live until the owner merges it. The page offers the browser game only; the APK is not linked there because it has never been run on a device.

## 13. Release signing key (2026-12-05)
Generated outside the repository (never committed) and handed to the owner as files. Whoever holds it can publish updates; if it is lost, an update must be installed as a new app. A GitHub release could not be created from the build session (not permitted for this session type), so the APK was handed to the owner as a file. When it is published it should be marked a pre-release until it has run on a real phone.

## 14. Second pass: finish what was reduced (2026-12-05)
The owner objected to the reductions of #11. Reversed: Machine 3 now has both serpents and falcons, the Balance, the hour dial and five levels; each machine has a commission level. The commission levels differ from the plan where the plan's idea was impossible or tedious: Machine 1 is a 40-minute round with ballast (a two-hour dry launch cannot start with this hull); Machine 3 is twelve strokes within 20 s (29 half-hours would take about five minutes of waiting even at full speed).

## 15. The drawing engine starts at first touch (2026-12-05)
WebGL start-up was blocking the main thread at load (Lighthouse performance 70). It now starts at the first touch or key, or when a level opens; until then a plain ruled frame in CSS stands in for the drawn page. Cost: the first level opens a fraction of a second later.

## 16. Source licence: all rights reserved, for now (2026-12-05)
`LICENSE` states it. Chosen because it is the one choice that can be loosened later without harm; an open licence cannot be taken back.

## 17. APK offered on the site, browser version stays primary (2026-12-05)
A GitHub release cannot be created from the build session, so the signed APK (0.2.0) and `latest.json` sit in the site repo under `public/apps/aljazari/`. The page says plainly that the APK has not been tried on a real phone.

## 18. Four more machines, chosen for variety of principle (2026-12-10)
The owner asked why a book of fifty devices gave only three machines, and then asked for the project to be carried on to a finished, high standard. Added, one at a time, each with its own simulation, tests, drawing, levels and library page: the fountain of the two tipping buckets (IV.1), the two-cylinder pump (V.5), the peacock basin (III.9) and the beaker clock (I.5). They were chosen so that each of the book's categories I–VI now has a machine and each machine teaches a different thing (standing head and jets; valves, suction and gearing; the siphon; the shape of an outflow vessel). The book is still far from covered, and the game says seven of fifty.

## 19. Every machine is open from the start (2026-12-10)
With three machines the levels unlocked in one line. With seven that would hide six machines from a new player. Now the first level of each machine is open, and within a machine each level opens the next.

## 20. Each level opens with its commission on a card (2026-12-10)
The commission text had grown long enough to push the drawing off small screens. It is now shown on a card when the level opens; the goal line stays on screen and reopens the card.

## 21. Levels that cannot fail expensively are allowed (2026-12-10)
Level 5.1 (the flap valves) has only four possible settings and a wrong one costs seconds. It is kept because each wrong fitting fails in its own instructive way (runs dry, locks, pumps backwards), which is the point of the level.

## 22. Site release 0.3.0 merged by the build session (2026-12-10)
The owner gave standing authority to merge the site's pull requests for this game. The site page keeps the browser version as the main offer and the APK as a download marked untested on a real phone.

## 23. Work continues by the owner's standing instruction; machine 8 is the castle clock's water train only (2026-12-11)
The owner asked (through another of his sessions) to keep improving the game unattended: first the fixable items of the unfinished list, then more machines, each by the same gates, serially. For the castle clock (I.1) only the reservoir, float chamber and flow regulator are built: they are the part with physics to get right and the part al-Jazari reports calibrating by trial; its doors are drawn, and its falcons, musicians and discs are left out and listed as such. Each new machine is released to the site as its own minor version.

## 24. Machine 9 is the perpetual flute with two tipping buckets (IV.8) (2026-12-11)
It reuses what the player already knows (the tipping bucket of machine 2, the siphon of machine 6) and adds one new idea: water displacing air through a flute. The text gives no sizes, so all are reconstructed and said to be so. The speaking range of the flute (6–28 m/s of air in the windway) is an estimate. Its one quotation was read from the image of p. 427 of the edition.

## 25. Machine 10 is the candle clock of the swordsman (I.7) (2026-12-11)
It is the first machine without water: time is told by an even candle. The burning rate is not in the text (al-Jazari measures it), so the game fixes it from his own figures (160 dirhams, sixteen marks) and lets the player repeat his measurement. The swordsman is treated as a working part: trimming keeps the flame, and so the hours, even. The numbers for that effect are our estimate and are said to be so in the library page.

## 26. Machine 11 joins V.1 and V.2 as "the ladle machines" (2026-12-11)
The second chapter is the first with more ladles, so both are one machine in the game: the quarter-wheel (11.1), the animal's wheel and lever (11.2), two to four ladles (11.3) and a commission. The animal is a donkey with a fixed pace and a hard limit on its pull; this is said to be an estimate. With several ladles the drawing shows them about one centre, one behind another, since they stand on parallel axles seen from the side.

## 27. Machine 12 is the pitcher of hot, cold and mixed water (III.1) (2026-12-11)
It brings heat into the game for the first time, through al-Jazari's own failed experiment with a single plate. Three ideas, one level each: the air gap (12.1), the float that tips the deflector (12.2), the finger on the air hole (12.3), then a commission. The heat model is two well-mixed chambers with fixed coefficients, said to be approximate in the library page. For the closed chamber we added one thing the text does not discuss: the holes must be narrow enough for surface tension to keep air from coming back through them; the limit used (4σ/d against the head across the group of holes) is a simple criterion of ours. The drawing unfolds the pitcher so that both chambers show, and says so.
