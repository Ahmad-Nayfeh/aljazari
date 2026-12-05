# Research round 3 — analysis

Date: 2026-12-05. Done serially by the main session (`DECISIONS.md` #7), scoped to the machines of the first release. Script and output: `round3/serpent.py`, `round3/serpent_out.txt`.

## Questions carried from round 2 and what was found

### 1. Does the Elephant Clock's reset close with the text's 90 g ball?
Yes. Model: the sunk bowl is hinged at one rim point at the water surface; the serpent's chain raises the opposite rim. The water still inside is the spherical cap below the horizontal plane through the hinge, so it never rises above the outside surface and costs no work; only the metal (lightened by buoyancy) and the riding ball are lifted.

| Quantity | Value | Status |
|---|---|---|
| Energy from the ball, drop 0.45–0.65 m | 0.40–0.57 J | ball mass from the text; drop reconstructed from the 3-span pillars |
| Work to tilt the bowl 90°, radius 8 cm (355 g of brass) | 0.15 J | reconstructed |
| Same, radius 11 cm (657 g) | 0.35 J | reconstructed |
| Load torque at the start of the lift vs ball torque (arm 0.30 m, chain groove 0.07 m) | 130–221 mN·m vs 265 mN·m | reconstructed |
| Swing through 110° with 50–150 mN·m net torque | 1.3–2.3 s before water drag | reconstructed |
| Water left in a 10 cm bowl at 0/30/60/75/90° tilt | 2094/654/54/4/0 mL | geometry |

So the reset works, with margin for a light bowl and little margin for a heavy one. This is a real trade-off the player meets: a heavier bowl gives more driving head and a more forgiving hole, but the serpent may fail to lift it. It agrees with the text's instruction to trim the serpent "like a balance", and with round 2's finding that the chains must hang slack while the bowl fills. No change to the design; it confirms it.

### 2. A second independent scholarly source per mechanism
Two targeted searches found no peer-reviewed mechanism analysis of the Elephant Clock or the tipping bucket beyond the two editions. What we have, per mechanism of the first release:
- **Primary:** al-Jazari's text, in the reading of the manuscripts (Berlin Ms. or. fol. 3306, read directly for two passages; folio numbers known for the rest).
- **Scholarly, two independent witnesses of the text:** Hill's 1974 translation (made from the Oxford manuscript, with his engineering notes) and al-Hassan's 1979 critical Arabic edition (base manuscript Topkapı 3472, with variants). Round 1 read every first-release chapter in both, and they agree on the mechanisms; the one difference of sense found (the tipping-bucket remark) is recorded.
- **Modern, non-scholarly, used only as a cross-check:** the hobbyist reconstruction site aljazaribook.com (works from Hill; has its own energy estimates for the Elephant Clock on a LEGO model), the Public Domain Review note on the Berlin codex.

This meets the build prompt's criterion ("one primary-source basis and one reliable scholarly source, or explicitly marked as a reconstruction"). Numbers that the text does not give are marked RECONSTRUCTED in `HISTORY_NOTES.md`.

### 3. Manuscript verification of the reward quotations
Not done in this round (it needs slow, image-by-image reading of the Berlin scan). It is scheduled as a build task for each machine's library page; until verified, a quotation is labelled in the game's sources as "edition reading (al-Hassan 1979), manuscript check pending".

### 4. Siphon priming, whistle onset
No siphon machine is in the first release; deferred with the machines that need it. Whistle onset for the boat and the bowl is covered by round 2's numbers (silent while filling, 4–15 s of sound at foundering).

## Did this round change the design, the physics model, the level list or the technology?
No. It confirmed the Elephant Clock model and the source basis. Nothing new overturned an earlier conclusion.
