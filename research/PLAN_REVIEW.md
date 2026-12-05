# Hostile review of PLAN.md

Date: 2026-12-05. Version 1 of the plan was reviewed in five roles, one at a time; version 2 (`PLAN.md`) contains the fixes. Each finding: the objection, whether it is real, what changed.

## 1. Historian of Islamic science
| # | Objection | Real? | Change |
|---|---|---|---|
| H1 | "Wine servant" combines I.2's tipping bucket and II.10 as if one chapter. | Yes | Plan and library name both chapters; the bucket is defined in I.2 §2 and *used* in II.10. |
| H2 | In I.2 al-Jazari actually stops the bucket tipping by itself (adds lead at the heel). Teaching "it tips at one more drop" from I.2 would misrepresent that clock. | Yes | The self-tipping bucket is taught as he defines it (I.2 §2) and as II.10 uses it; `HISTORY_NOTES.md` states that the drummers' clock itself uses a weighted variant. |
| H3 | Reward quotations for II.10 and I.4 are edition readings, not manuscript readings. | Yes | Shown with source and status; manuscript check is a release task per machine (plan §7, §11). |
| H4 | "Half an equal hour" must not be presented as modern minutes without saying equal hours are 1/24 of a day. | Minor | Glossary entry for ساعة مستوية; the timeline is labelled in minutes of an equal hour. |
| H5 | Boat width, bowl diameter, serpent masses are invented. | Yes | All marked R and listed in `HISTORY_NOTES.md`; the library page says which numbers are ours. |
| H6 | Letters labelling parts: al-Jazari uses the abjad order; do not invent a lettering and call it his. | Yes | Labels use abjad order (ا ب ج د ه و ز ح ط…) as our own lettering of our own drawing; not presented as his figure's letters. |
| H7 | "Girl", "slave" wording. | Minor | The Arabic uses his word جارية; the English says "servant figure". |

## 2. Mechanical engineer
| # | Objection | Real? | Change |
|---|---|---|---|
| M1 | Quasi-static floating ignores the boat's bobbing; fine for an hour, but at foundering the dynamics are fast. | Yes | Foundering is an event followed by a short dynamic descent (added mass and drag as tunables), not a teleport. |
| M2 | Discharge coefficient fit uses `exp`, which is banned. | Yes | Rational approximation with a tested error bound (plan §4). |
| M3 | A 0.95 mm dry hole will not start under 26 mm of head. | Yes | Capillary threshold is modelled; the boat is set down wet in levels 1.1–1.3 (as real bowls are) and the threshold becomes a real constraint in the Commission. |
| M4 | Serpent with a constant net torque is unrealistic: the load changes as the bowl leaves the water. | Yes | Load torque is computed from bowl tilt each step (round 3 model), chain one-sided. |
| M5 | Tipping bucket must not chatter at the threshold. | Yes | The bucket is a real 1-DOF body; torque grows with tilt (round 2), which gives hysteresis without a state-machine fudge. |
| M6 | Step-size sensitivity of event times. | Yes | Convergence test added to validation. |
| M7 | Water lost when the bowl pours (splash) and evaporation are ignored. | Accepted limit | Stated in `VALIDATION.md`. |

## 3. Puzzle-game designer
| # | Objection | Real? | Change |
|---|---|---|---|
| D1 | Level 1.2 is bisection if reamers are arbitrary sizes. | Yes | Reamer set chosen so the first two runs let the player predict the answer by proportion; notebook plots time against hole area. |
| D2 | Waiting an hour. | Yes | Skip-to-next-event and 60×; suspense slows to real time only for the last seconds. |
| D3 | Restore levels can feel like one-answer jigsaws. | Partly | Tolerance bands and more than one valid setting where physics allows; Commission variants carry the open-ended play. |
| D4 | 3.2 (serpent) has four failure modes at once. | Yes | The level shows them one at a time: the timeline marks which of the four checks failed (rest, tip, lift, return). |
| D5 | No sandbox in the first release although the build prompt asks for one. | Yes, a real omission | Kept out deliberately under the scope rule; listed first in §10 and in the final unfinished list. |
| D6 | Hints. | Minor | Tier 1: the relevant instrument pulses. Tier 2: the library's explanation opens. No answer is ever given. |

## 4. Art director
| # | Objection | Real? | Change |
|---|---|---|---|
| A1 | Procedural vector art easily looks like clip-art, not a manuscript. | Yes, the main quality risk | Ink lines with width variation and slight wobble, pigment unevenness, paper fibres, gold rulings; slice reviewed by screenshot at phone size before Machine 2 starts. |
| A2 | Figures (sailor, servant, mahout, scribe) are the hardest to draw procedurally. | Yes | Stylised in the manuscripts' own flat manner, kept small, built from a shared figure kit. If a figure looks poor it is redrawn before release, not shipped. |
| A3 | Blue water on beige with red and green: colour-blind traps. | Yes | Water carries wave lines; states differ by shape and line style. |
| A4 | Interface chrome can break the page illusion. | Yes | Controls styled as marginal notes and seals in the page margin, in the same ink. |

## 5. Performance engineer (mid-range Android)
| # | Objection | Real? | Change |
|---|---|---|---|
| P1 | Prototype rebuilt the scene every frame (3 ms p50). | Yes | Static geometry cached; only moving parts updated. |
| P2 | Full-screen shader pass cost on a phone GPU is unknown. | Yes | Paper grain baked into a texture once; optional pass off by default on small devices; canvas resolution capped. |
| P3 | 60× speed means 60 × 2 steps per frame; skip means 216,000 steps at once. | Yes | Step cost budgeted and measured; skip runs in slices across frames so the interface never freezes. |
| P4 | Font files are 62 % of the download. | Yes | Subset to the glyphs used. |
| P5 | WebView audio start needs a user gesture. | Yes | Audio context starts on the first tap. |
| P6 | Nothing here proves 60 fps on a phone. | Yes, and it cannot be fixed here | Stated in risks and release notes. |

## Verdict
No objection invalidates the approach. The two that matter most are A1 (art quality) and P6 (no device). A1 is handled by a review gate on the slice; P6 can only be disclosed.
