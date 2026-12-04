# CD2 — Licences, images, prior art (round 2)

Date: 2026-12-04. Scope: tasks 1–6 of the round-2 brief for «الجزري».

Conventions: a licence is recorded only when the statement was read from the institution's own page, API or file. "UNVERIFIED" = the page could not be opened by any route. "Route" says how the page was reached. Nothing here is legal advice.

---

## 1. Freer / Smithsonian National Museum of Asian Art folios

### 1.1 Result

**None of the Freer/Sackler al-Jazari folios is CC0 / Open Access. Every one is marked "Usage conditions apply".** Round 1's suspicion is now confirmed from the museum's own record pages, cross-checked three ways.

### 1.2 Routes tried

| Route | Outcome |
|---|---|
| `https://asia.si.edu/explore-art-culture/collections/search/edanmdm:fsg_F1930.71/`, `https://asia.si.edu/object/F1932.19/`, `https://collections.si.edu/search/detail/…`, `https://www.si.edu/object/fsg_F1930.71`, `https://www.si.edu/termsofuse` | HTTP 403 ("Smithsonian request verification" / "site temporarily unavailable") from both curl and the fetch tool |
| `https://api.si.edu/openaccess/api/v1.0/…&api_key=DEMO_KEY` from curl | HTTP 429 `OVER_RATE_LIMIT` (shared IP) |
| Same API through the web-fetch tool (different egress) | **Worked.** `search?q=jazari` returns 4 rows, all Smithsonian Libraries book records (`unitCode: SIL`), no museum folio. `content/edanmdm:fsg_F1930.71` and `…fsg_F1932.19` → **HTTP 404**. Control: `content/edanmdm:fsg_F1930.80` → 200 with `"usage": {"access": "CC0"}` on all media. The Open Access API serves only open-access records, so 404 = not in Open Access. |
| Smithsonian Open Access bulk dump on AWS: `https://smithsonian-open-access.s3-us-west-2.amazonaws.com/metadata/edan/fsg/index.txt` (256 files, Last-Modified 30 Nov 2026) | **Worked.** 4,719 FSG records, every one `metadata_usage.access = CC0` and media `usage.access = CC0`. Searched for record IDs `fsg_F1930.71` … `fsg_F1930.77`, `fsg_F1932.19`, `fsg_F1942.10`, `fsg_S1986.108`: **0 hits each** (control `fsg_F1930.80`: 1 hit). No record in the dump contains "Jazari". |
| Legacy collection site `https://asia-archive.si.edu/object/<accession>` (target of the old `freersackler.si.edu/object/…` redirect) | **Worked** (HTTP 200, plain curl). This is the page-level evidence used below. |
| IIIF manifest `https://ids.si.edu/ids/manifest/FS-8141_06` (F1930.71) | **Worked.** Manifest metadata: `"label": "Metadata Usage", "value": "Usage conditions apply"`. |

How the page evidence was read: the legacy record page's HTML contains *both* pop-over templates (`<div id="cc0">` "CC0 - Creative Commons (CC0 1.0) — This image is in the public domain (free of copyright restrictions). You can copy, modify, and distribute this work without contacting the Smithsonian." and `uca` "Usage Conditions Apply — There are restrictions for re-using this image. For more information, visit the Smithsonian's Terms of Use page."). Which one applies to the object is set by the link in the image toolbar: `data-template="uca"` with the visible text "Usage conditions apply", or `data-template="cc0"`. A text-only reading of the page (as a search engine or summariser sees it) shows both statements — that is why round 1 saw "both a CC0 statement and 'Usage conditions apply'". Control record F1930.80 has `data-template="cc0"`; all the folios below have `data-template="uca"`.

### 1.3 Per-folio table

| Accession | Museum title (verbatim, shortened) | MS | Device (my identification; chapter numbers after Hill) | Usage flag on record page | In Open Access dump/API? |
|---|---|---|---|---|---|
| F1930.71 | "recto: A candle clock; verso: text" | 1315 | Candle clock of the swordsman, I.7 | "Usage conditions apply" (`uca`); IIIF manifest "Usage conditions apply" | No (API 404; dump 0) |
| F1930.72 | "recto: illustration: Container for dispensing wine; verso: text" — description: "A container constructed to dispense a combination of four different wines" | 1315 | Category II vessel; chapter UNCERTAIN | "Usage conditions apply" | No |
| F1930.73 | "A musical toy in the form of a boat; reverse: text" | 1315 | Boat of musicians, II.4 | "Usage conditions apply" | No |
| F1930.74 | "recto: text, Water-powered clocks; verso: The face of a water clock with Zodiac signs" | 1315 | Castle clock zodiac disc, I.1 | "Usage conditions apply" | No |
| F1930.75 | "recto: A hand-washing device in the form of a woman holding a pitcher; verso: text" | 1315 | Category III (basin of the slave girl, III.10 per round 1) | "Usage conditions apply" | No |
| F1930.76 | "recto: illustration: The basin of the two scribes; verso: text" — description: "an instrument for use in blood-letting" | 1315 | Phlebotomy basin of the two scribes, III.6 (chapter number to be confirmed by track A) | "Usage conditions apply" | No |
| F1930.77 | "recto: Two drinking men; verso: text, A hydraulic device" | 1315 | Category II; chapter UNCERTAIN | "Usage conditions apply" | No |
| F1942.10 | "recto: text; verso: text and illustration: The water clock of the drummers" | 1315 | Drummers' clock, I.2 | "Usage conditions apply" | No |
| F1932.19 | "recto: part of a water-clock, with a man seated; verso: text" — "Mamluk period, 1354 (755 A.H.)", Egypt; keyword "balcony" | 1354 | Category I; chapter UNCERTAIN | "Usage conditions apply" | No (API 404; dump 0) |
| S1986.108 | "Folio from an Automata by al-Jazari; recto: Mechanical device for pouring a drink; verso: text" — "Mamluk period, 1354", Egypt, Vever collection | 1354 | Category II; chapter UNCERTAIN | "Usage conditions apply" | No |
| F1932.20 | NOT al-Jazari: "Folio from an Arabic translation of De Materia Medica by Dioscorides" | — | — | "Usage conditions apply" | — |

Record URLs that worked: `https://asia-archive.si.edu/object/F1930.71` (same pattern for each accession). The eight 1315 folios are F1930.71–77 + F1942.10 ("one of a group of 8 folios" in the museum descriptions).

Round 1 gap closed: F1930.76 exists and is the basin of the two scribes.

The Smithsonian Terms of Use page itself (`https://www.si.edu/termsofuse`) could not be opened (403): its wording is UNVERIFIED here. It does not matter for the decision: the museum does not mark these images CC0, so they are **not shipped**. The paintings themselves are public domain by age, and the same photographs sit on Wikimedia Commons under PD-Art (see §3), which is a legal argument, not a grant.

