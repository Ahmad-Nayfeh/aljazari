# Research round 2 — analysis

Date: 2026-12-05. Track files: `round2/A2_history.md`, `round2/CD2_licences_priorart.md`, `round2/scripts/` (physics computations and their outputs in `round2/scripts/out/`). Technology: `TECH_PROTOTYPES.md`.

**Round 2 was interrupted** by the account's usage limit. History stopped before its sections on second independent sources and spelling checks; the physics track stopped after three of ten reconstructions and wrote no report (its scripts and outputs are kept); the licences track finished its sections. At the owner's request the remaining research is done serially by the main session, not by parallel researchers (`DECISIONS.md` #7).

## 1. What we learned

### History (A2)
- **A primary source is now readable.** Berlin, Staatsbibliothek, Ms. or. fol. 3306 is a complete copy, digitised, and the library itself marks it **Public Domain Mark 1.0**. Two of the eight reward quotations were read directly from its folios (f. 24v, the tipping bucket; f. 133r, the whistling boat); the other six are the edition's reading of the manuscripts and are flagged for manuscript verification.
- **A variant that changes meaning:** on the tipping bucket, the Berlin and Topkapı reading is *istaʿantu* ("I made use of it in many useful works"); the Oxford manuscript reads *istaghnaytu* ("I could dispense with…"), which is what Hill translates. The game uses the first reading and says so.
- Dimensions for the eight chapters re-read from page images of Hill (tables in A2 §3). Chapter I.2 read in full (A2 §4).
- **Wording settled** (A2 §6.2): completed 602 AH / 1206 CE (colophon: 4 Jumādā II 602 ≈ 16 January 1206); 25 years of service by his own account; birth unknown; "dead by April 1206", no recorded date; patron al-Malik al-Ṣāliḥ Nāṣir al-Dīn Maḥmūd; court at Āmid; both titles come from copyists.
- Bodleian Greaves 27 is not online; Leiden copies not found online; Topkapı 3472 not openly online.

### Licences, prior art, conventions (CD2)
- **Freer folios are not open access** (confirmed: "Usage conditions apply"). Harvard's pump folio is non-commercial only.
- **Image policy:** ship only images that the holding institution itself publishes as CC0 or Public Domain Mark: Met (6), Cleveland (2), and the Berlin codex for coverage of every category (later, plainer copy; dated 15th–17th century by different sources). No Wikimedia "PD-Art"-only files. Where no open image exists, show our own redrawn diagram and a link to the museum page.
- **An al-Jazari game now exists:** *Hiyal: Clockwork Puzzle* (iOS, released 18 November 2026, ads and subscription), a 3-D turn-based puzzle with a robot restoring gears; and a browser programming game with a coded elephant-clock level. Neither simulates the hydraulics or asks the player to tune a machine. We must not claim to be the first al-Jazari game.
- **Name:** in Arabic app stores «الجزري» is read first as Ibn al-Jazarī (the tajwīd author). A subtitle is needed, and it should not lead with «حِيَل».
- **Timeline direction:** both Material and Apple guidance say time/progress runs right-to-left in an Arabic interface; media transport buttons are the exception. Default: right-to-left in Arabic, left-to-right in English, with a setting.
- **Digits:** CLDR `ar-SA` is Arabic-Indic; the generic `ar` locale changed to Western digits in CLDR 46, so numbers must be formatted with an explicit numbering system. Default Arabic-Indic, with a setting.
- Fonts (OFL) and Freesound CC0 terms re-confirmed.

### Physics (partial: three machines)
- **VI.5 boat:** a 22.5 × 15 × 6 cm boat of 0.89 kg sinks in one hour through a hole of about 0.93–0.96 mm. Sensitivities: time ∝ d⁻²·⁰ (constant Cd) or d⁻¹·⁹⁴ (Reynolds-dependent Cd). The whistle is silent while the boat fills slowly and sounds for about 5 s once it founders. The tub depth matters (±1 cm): too deep and water floods the whistle — al-Jazari's own remark.
- **Elephant Clock bowl:** a hemisphere of radius 11 cm and 697 g, with the 90 g ball and 15 g counterweight of the text, sinks in 1800 s through a 1.81 mm hole. The head falls from 51 mm to 21 mm. Dropping the riding ball changes the time by +8.8 %; a serpent hanging its weight on the chain would change it by −10 %, so the chains must be slack while the bowl fills (as the text's "like a balance" trimming implies). The trapped air under the deck almost exactly floats the full bowl, so the bowl hangs just under the surface while the whistle sounds for 4–15 s depending on the windway.
- **Tipping bucket:** a 12 × 6 × 10 cm half-boat vessel on an off-centre pivot tips at 300 mL (II.10's 100 dirhams) and snaps over decisively (torque grows with tilt). Player parameters: pivot position (coarse, ≈22 mL per mm) and a rider weight (fine).
- **A draining reservoir gives unequal bucket intervals:** for the musicians' boat (15 bucket-fills from one tank) the last interval is 1.7–7.6 times the first, depending on dead head. "About half an hour" in the text is therefore an average, not a regular beat. The wine servant and fountain have the same property unless the head is kept nearly constant.
- **Discharge coefficient:** a Reynolds-dependent fit exists (`round2/scripts/p2_cd.py`); over the range of holes a player would choose, "half the area, double the time" is off by only about 3 % per halving.
- **Capillary start:** the Elephant Clock bowl's 1.8 mm hole starts on its own (needs 16 mm, has 51 mm). The small boat's ≈0.95 mm hole needs about 31 mm of head to start dry and has only 26 mm: it must be wetted first (true of real sinking bowls, which are set down wet).

## 2. What this changed

| Before round 2 | After | Consequence |
|---|---|---|
| No primary source readable | Berlin codex, public domain, complete | Reward texts can be verified against a manuscript; the library can show a manuscript page for every machine |
| Eight shippable images | Eight museum folios + any folio of the Berlin codex | The "no open image for fountains/category VI" gap is closed |
| "No al-Jazari game exists" | One was released two weeks ago (different mechanic) | No "first" claim; differentiation is the real hydraulics and tuning |
| Title «الجزري» alone | Needs a subtitle | Product name decided in the plan |
| Timeline left-to-right | Right-to-left in Arabic by default, setting provided | Layout code must support both directions from the start |
| Tipping-bucket machines beat regularly | Intervals lengthen as the reservoir drains | This is a real design property the player can discover; do not fake regular beats |
| Teach "time ∝ 1/area" with idealised physics | Real Cd model deviates only ≈3 % | Use the real model everywhere; no idealised early levels |

## 3. Still open after round 2 → round 3 (done serially by the main session)

1. Quantitative reconstruction of the remaining machines that the plan will actually include (at minimum the full Elephant Clock cycle: serpent balance, haul-up, scribe pulley, ball path).
2. A second, independent scholarly source for each mechanism in the campaign.
3. Manuscript verification of the six reward quotations that are still edition readings (Berlin folio numbers are known for the chapters: A2 §1.2).
4. Siphon priming at low inflow and whistle onset: needed only if a siphon machine is in the first release.
