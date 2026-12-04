# D — Art, audio and licensing research («الجزري»)

Status: complete for round 1. Sections 1–2 rest on images and API records I loaded myself; sections 4–5 are engineering judgement (no device measurements were made); see "Open questions".
Date of checks: 2026-12-04. Every licence below is either quoted from the page/API or marked UNVERIFIED.

---

## 1. Visual analysis of the manuscript paintings

### 1.1 What was actually looked at

I downloaded and inspected these open-access reproductions (test copies kept outside the repo):

- Met 57.51.23 "The Elephant Clock" (1315 copy) — https://www.metmuseum.org/art/collection/search/451402
- Met 55.121.11 "Waterwheel Worked by Donkey Power" (1315) — https://www.metmuseum.org/art/collection/search/451298
- Met 55.121.15 "Water Clock of the Peacocks" (1315) — https://www.metmuseum.org/art/collection/search/451302
- Met 55.121.14 "Cup to Serve Wine at Drinking Parties" (1315) — https://www.metmuseum.org/art/collection/search/451301
- Met 55.121.13 "Clock in the Form of an Elephant with an Indian Driver" (1315) — https://www.metmuseum.org/art/collection/search/451300
- Cleveland 1945.383.a "Peacock-shaped Hand Washing Device" (14th c. Mamluk) — https://clevelandart.org/art/1945.383.a
- LACMA M.73.5.572 "Time-Keeping Device" (early 14th c.) — https://collections.lacma.org/object/32231

The Met API records all give the medium as "Ink, opaque watercolor, and gold on paper", date "dated 715 AH/1315 CE", geography "probably Syria or Iraq".

### 1.2 Palette

Two columns: **measured** = sampled by script from the museum photographs (median of the most saturated quartile per hue band; these are aged pigments under museum lighting, so they are duller than the fresh paint), and **recommended** = a slightly refreshed game value that keeps the hue but restores some chroma. Measured values are from my own sampling, not from published pigment analysis; pigment names are the conventional identifications for the period and are NOT confirmed by technical analysis of these folios (see Open questions).

| Role | Conventional pigment | Measured (aged, photo) | Recommended game hex |
|---|---|---|---|
| Paper, mid tone | burnished rag paper | `#D0B38E` (Met 57.51.23), `#C9B89C` (Met 55.121.11), `#C3B6A0` (CMA), `#E2C2A2` (Met 55.121.15) | `#E3CFA8` |
| Paper, light | — | `#F3E4CB`, `#E5D1B3` | `#F1E3C6` |
| Paper, shadow/stain | — | `#B08C69`, `#BFA07C` | `#C2A47A` |
| Vermilion / red lead | cinnabar, minium | `#A1402C`, `#A43D2E`, `#9F3C2A`, `#BB503F` | `#B8402B` (fill), `#C8452C` (label letters) |
| Orange | red lead / realgar mix | `#D47E47`, `#C57348` | `#D07A3E` |
| Ultramarine / lapis | lapis lazuli | `#24526F`, `#24495E`, `#223547` (very dark, slightly green in photos) | `#1F4E79` |
| Azurite / lighter blue | azurite | `#3E6876`, `#5E777D` | `#3F7391` |
| Blue-grey (elephant, donkey) | indigo + white | `#6D6E63`–`#7E6C61` (reads grey-violet) | `#6F7480` |
| Verdigris green | copper green | `#535750`, olive `#5F503D` (browned, as verdigris typically does) | `#4F7A5A` (fresh) / `#6B6B45` (aged olive) |
| Orpiment yellow | orpiment | `#D9AA67`, `#E9B56B` | `#E0B23E` |
| Gold | shell gold / leaf | `#B9893C`, `#B18C5A`, `#D7A96C` | `#C9A04A` base, `#F2D58A` highlight, `#8A6A2A` shade |
| Pink / mauve (serpent, shafts) | lac or organic red + white | `#82414F`, visually ~`#B5607A` | `#B86A80` |
| Carbon black ink | lamp black | `#23231A`, `#373536`, `#392F24` | `#2A2520` |
| Brown outline / iron-gall | — | `#63554B`, `#7E6353` | `#5A4636` |

Usage ratio observed: paper is 70–85 % of every page; red is the dominant accent (4–5 % of pixels), then gold/ochre, then blue (1–3 %). Green is rare and usually browned. This strongly suggests a UI rule: **paper ground + ink line + one red + one blue + gold**, everything else sparing.

### 1.3 Line, fill and modelling

- Opaque flat fills inside a thin dark outline (black or brown ink, roughly constant width, slightly wavering). No cast shadows, no light source.
- Modelling is by pattern rather than shading: drapery folds as dark lines, feathers as scale/scallop rows, textile as arabesque scroll bands.
- Frames and structural members are often drawn as thick flat red bars with ochre "joint" blocks (Met 55.121.11) — in effect a colour code for the machine frame.
- Underlying text and offset from facing pages show through the paper as faint grey-brown ghost writing. A cheap, very effective texture idea: a faint mirrored text layer under each level.

### 1.4 Water — checked

- **Standing water (tank/reservoir)**: a flat dark blue rectangle covered with rows of white/pale wavy (zig-zag–scallop) lines, tightly stacked; a submerged object (the scoop wheel) is drawn in ochre with the same wave lines running across it. Seen directly in Met 55.121.11.
- **Falling water**: a thin wiggly blue-green line, sometimes doubled into a braid, from spout to basin. Seen directly in Cleveland 1945.383.a (stream from the peacock's beak).
- So the answer to "flat blue-grey with wave/scallop lines?" is: yes, but the field is a saturated dark blue, not grey; the wave lines are light on dark.

### 1.5 Metal, wood, mechanism parts

- Brass/bronze/gold-coloured parts: flat ochre-yellow or gold with a dark outline; floats and pulleys are plain gold discs with a centre dot.
- Rods, axles and pipes: flat coloured bars (blue-grey, pink/mauve, ochre) — colour differentiates one shaft from another rather than describing the material.
- Gears: a disc or lens shape with triangular teeth all round; a wheel seen edge-on is drawn as a spindle/almond shape with teeth (Met 55.121.11) — plan and elevation mixed in one drawing.
- Chains and ropes: a thin wavy or beaded line; weights as discs or teardrops.
- Wood/structure: red or ochre bars; no wood grain.

### 1.6 Projection conventions

- No linear perspective. Each part is shown in its most informative view: tanks in section, wheels face-on even when their axle is also shown side-on, figures in profile or three-quarter.
- Cut-away is routine: the interior of a housing is shown as if the front wall were removed.
- Scale is by importance and by need to show the mechanism, not by measurement.
- Game consequence: a single flat 2D plane with "impossible" mixed views is historically correct, and it is also the cheapest thing to render.

### 1.7 Ornament

- Bands of scrolling arabesque (gold on red, or red on gold) on bases, saddle-cloths and canopies; a geometric meander/key border on platforms (Cleveland peacock, Met peacock clock).
- Lobed/cusped arches as canopies; gold haloes behind heads (a period convention, not religious).
- Tassels in alternating red/blue/green along the elephant's cloth.
- Text block rules in red; section headings in larger script or red.

### 1.8 Figures

- Stocky, large heads, strong profile or three-quarter faces, heavy outlines; turbans, the fur-trimmed *sharbush* cap on rulers, tiraz bands on sleeves. The 1206 Topkapı copy is attributed to an Artuqid court school (Ward 1985, cited below); the 1315 copy is described by the Met as among the finest surviving Mamluk painting (as reported in a search summary of the Met record; I could not load the Met HTML page myself — HTTP 429).

### 1.9 Label letters — the UI idea

- Every folio inspected carries small letters placed next to components (floats, pulleys, shafts, valves), keyed to the running text. In the Met and Cleveland folios they are written in dark ink, in a small angular hand with no dots; in LACMA M.73.5.572 they sit beside each pulley and weight. I did not find red label letters in the folios I inspected — red is used for rulings, frames and headings. So "red abjad letters" is a design choice we can make, not something I can confirm from these pages. UNVERIFIED for the 1206 Topkapı copy.
- Design recommendation: label every interactive part with an abjad letter (ا ب ج د ه و ز ح ط ي ك ل م ن …) in a small ink or vermilion glyph; hints and the in-game "text" then refer to parts by letter exactly as al-Jazari does ("the float ب pulls the chain ج").

### 1.10 Calligraphy

- Body text is a clear, rounded naskh in black ink, about 15–21 lines to the page, with red overlines/rulings marking chapter and section openings (visible in LACMA M.73.5.572). Captions inside drawings are smaller and looser.

### 1.11 Art-historical sources

- Rachel Ward, "Evidence for a School of Painting at the Artuqid Court", *Oxford Studies in Islamic Art* 1 (1985), 69–83 — the standard study of the 1206 Topkapı copy's style (citation taken from Wikipedia's reference list; article itself not read).
- Donald R. Hill, *The Book of Knowledge of Ingenious Mechanical Devices* (Reidel, 1974) — translation with redrawn figures and the letter keys.
- Constantin Canavas, "Al-Jazarī's Compendium of Ingenious Devices…", in *Le livre technique avant le XXe siècle* (CNRS Éditions, 2017), 71–82, https://books.openedition.org/editionscnrs/27688 — notes each chapter opens with an overview "both in text and illustration", that Hill listed 14 extant manuscripts, and that the illustrations were later valued "as precious examples of manuscript production".
- Lamia Balafrej, article in *Ars Orientalis* (2022) on the mechanical-slave figures, https://journals.publishing.umich.edu/ars/article/id/9312/ — could not be fetched (bot wall); not read.
- Richard Ettinghausen, *Arab Painting* (Skira, 1962) — not available online; NOT consulted. Listed for the team to check in a library.

---

## 2. Open-access manuscript images for the in-game library

### 2.1 Summary of licence findings

- **Met**: all six al-Jazari folios return `isPublicDomain: true` from the Met Collection API. Met Open Access images are released under CC0. Image URLs verified HTTP 200.
- **Cleveland Museum of Art**: API field `share_license_status: "CC0"`. Image URLs verified HTTP 200.
- **LACMA**: page data has `publicDomain: 1` and a "Download Images" control with a TIFF; LACMA's Terms of Use say public-domain high-resolution images are provided free of charge and for use without restriction (as reported by search summary of https://www.lacma.org/about/contact-us/terms-use; I did not load that page directly). The image caption still says "photo © Museum Associates/LACMA". Treat as usable with attribution, second tier.
- **Smithsonian Freer (F1930.71–77, F1932.19, F1942.10, S1986.108)**: NOT confirmed CC0. The Open Access API returned 404 "not found" for `edanmdm:fsg_F1930.76` (the only ID that got through rate-limiting), the Smithsonian sites returned 403 to direct fetches, and search-engine snippets of the object records report "Usage Conditions Apply". The brief assumed CC0; **that assumption appears to be wrong.** The same folios are on Wikimedia Commons tagged PD-Art, with one page noting Smithsonian metadata "Copyright with museum". Do not ship these as CC0.
- **Harvard Art Museums 1965.476**: page says "The Harvard Art Museums encourage the use of images found on this website for personal, noncommercial use" — NOT open; do not ship.
- **MFA Boston (14.533 castle clock, 15.113, 22.1)**: museum site returned 403; only available to us via Commons PD-Art. Institution licence UNVERIFIED.
- **Wikimedia Commons PD-Art**: the paintings are unquestionably public domain (700+ years old). PD-Art rests on the position that a faithful photo of a 2D public-domain work has no new copyright (US: Bridgeman v. Corel). That is sound in the US and now in the EU (DSM Directive art. 14), but it is a legal position, not a licence grant from the photographer/museum.

### 2.2 Tier A — institution-granted CC0, verified loading (ship these)

| # | Institution | Accession / ID | Subject | Page | Direct image | Licence evidence |
|---|---|---|---|---|---|---|
| 1 | Met | 57.51.23 / obj 451402 | The Elephant Clock (1315) | https://www.metmuseum.org/art/collection/search/451402 | https://images.metmuseum.org/CRDImages/is/original/DP234075.jpg (2.7 MB, 200) | API `isPublicDomain: true` |
| 2 | Met | 55.121.13 / 451300 | Elephant clock design with Indian driver (1315) | https://www.metmuseum.org/art/collection/search/451300 | https://images.metmuseum.org/CRDImages/is/original/DP351397.jpg (3.2 MB, 200) | API `isPublicDomain: true` |
| 3 | Met | 55.121.15 / 451302 | Water Clock of the Peacocks (1315) | https://www.metmuseum.org/art/collection/search/451302 | https://images.metmuseum.org/CRDImages/is/original/DP369551.jpg (2.9 MB, 200); verso DP369552.jpg | API `isPublicDomain: true` |
| 4 | Met | 55.121.14 / 451301 | Cup to Serve Wine at Drinking Parties (1315) | https://www.metmuseum.org/art/collection/search/451301 | https://images.metmuseum.org/CRDImages/is/original/DP-38017-001.jpg (4.0 MB, 200); verso DP-38017-002.jpg | API `isPublicDomain: true` |
| 5 | Met | 55.121.12 / 451299 | Figure for Use at Drinking Parties (1315) | https://www.metmuseum.org/art/collection/search/451299 | https://images.metmuseum.org/CRDImages/is/original/sf55-121-12a.jpg (0.24 MB, 200); also DT255349.jpg | API `isPublicDomain: true` |
| 6 | Met | 55.121.11 / 451298 | Waterwheel worked by donkey power — water-raising machine (1315), recto + verso | https://www.metmuseum.org/art/collection/search/451298 | https://images.metmuseum.org/CRDImages/is/original/DT221792.jpg (2.5 MB, 200); sf55-121-11r.jpg, sf55-121-11v.jpg | API `isPublicDomain: true` |
| 7 | Cleveland | 1945.383.a (id 124421) | Peacock-shaped hand-washing device (recto) | https://clevelandart.org/art/1945.383.a | https://openaccess-cdn.clevelandart.org/1945.383.a/1945.383.a_print.jpg (1.6 MB, 200) | API `share_license_status: "CC0"` |
| 8 | Cleveland | 1945.383.b (id 124422) | Text page, Arabic prose (verso) — useful as a naskh sample | https://clevelandart.org/art/1945.383.b | https://openaccess-cdn.clevelandart.org/1945.383.b/1945.383.b_web.jpg | API `share_license_status: "CC0"` |

Web-large derivatives (`/CRDImages/is/web-large/<file>.jpg`, ~70–130 kB each) also verified 200 for items 1–6; these are the right size to bundle offline.

Counting recto/verso and alternate views separately, Tier A yields about 12 distinct images but only 8 objects, and it does NOT cover: castle clock, candle clocks, boat of musicians, fountains/flutes, door/lock devices.

### 2.3 Tier B — public-domain flag from institution, weaker wording

| # | Institution | Accession | Subject | Page | Direct image | Licence evidence |
|---|---|---|---|---|---|---|
| 9 | LACMA | M.73.5.572 | Time-keeping device: candle clock with falcon, scribe and monkey (early 14th c.) | https://collections.lacma.org/object/32231 | https://collections-images.lacma.org/images/32231/32231-1-desktop.jpg (0.4 MB, 200); TIFF …/32231-1-print.tif (1.8 MB, 200) | page JSON `publicDomain: 1`; caption "photo © Museum Associates/LACMA" |

### 2.4 Tier C — Wikimedia Commons PD-Art only (file pages verified; direct downloads returned HTTP 429 from our shared egress IP, so file bytes NOT verified)

| # | Holder / accession | Subject | Commons file page | Commons tags reported |
|---|---|---|---|---|
| 10 | Freer F1930.73 | Boat of musicians (1315) | https://commons.wikimedia.org/wiki/File:Al-Jazarī_(d._1206),_The_Musical_Boat._Mamluk_period,_1315.jpg | PD-Art (PD-old-100-expired), CC-PD-Mark; page notes Smithsonian "Copyright with museum" |
| 11 | Freer F1930.71 | Candle clock (1315) | https://commons.wikimedia.org/wiki/File:Al-Jazari_-_A_Candle_Clock.jpg | PD-Art (PD-old-100-expired), CC-PD-Mark; via Google Arts & Culture |
| 12 | Freer F1930.75 | Hand-washing basin with female attendant (1315) | https://commons.wikimedia.org/wiki/File:Al-Jazari_-_The_Basin.jpg | PD-Art (PD-old-100), CC-PD-Mark; "US public domain tag missing" warning |
| 13 | MFA Boston 14.533 | Castle water clock (1354) | https://commons.wikimedia.org/wiki/File:Al-Jazari's_"Book_of_Knowledge_of_Ingenious_Mechanical_Devices"-_The_Castle_Water_Clock_-_Google_Art_Project.jpg | PD-Art (PD-old-100), CC-PD-Mark |
| 14 | MFA Boston 22.1 (per Commons) | Peacock fountain (1354) | https://commons.wikimedia.org/wiki/File:Peacock_fountain.jpg | PD-old-70-expired, CC-PD-Mark; low resolution 646×850 |
| 15 | Topkapı Ahmet III 3472 | Water-raising machine (1206) | https://commons.wikimedia.org/wiki/File:Ahmed_III,_MS_3472_folio_Water_raising_machine.jpg | PD-Art (PD-old-100-expired); source is a muslimheritage.com scan, folio number not given |

Other Commons categories worth mining (listed, individual files not checked): "Al-Jazari (Ms. Ahmet III 3472)" (14 files incl. mechanical servants, boat), "Al-Jazari (1354)" (11 files), "Arabic machine manuscript" (19 files, a 17th-c. Berlin copy), "Al-Jazari (FGA F1930)" (8 files incl. "A Musical Toy", "A Table Device").

### 2.5 Not found

- No open-access image of the **door / lock devices** (Category VI) was found in any Tier A/B source. UNVERIFIED whether one exists on Commons.
- No Tier A/B **fountain / perpetual flute** folio.

---

## 3. Fonts

### 3.1 Licence and size facts (checked)

Licence headers read from each project's `OFL.txt` (google/fonts or upstream repo). woff2 sizes are the Fontsource npm builds, version 5.3.0, as listed by the jsDelivr package API — "arabic" subset and "latin" subset files, regular weight unless noted.

| Font | Style | OFL header (Reserved Font Name?) | Arabic woff2 | Latin woff2 | Variable? |
|---|---|---|---|---|---|
| Amiri | Naskh, Bulaq-press revival | "Copyright 2010-2022 The Amiri Project Authors" — no RFN | 106.0 kB (400), 97.6 kB (700) | 19.1 kB | No (static 400/700 + italics) |
| Scheherazade New | Traditional naskh, tall | "with Reserved Font Names "Scheherazade" and "SIL"" | 77.5 kB (400), 87.3 kB (700) | 13.6 kB | No |
| Lateef | Naskh, Sindhi-oriented | "Reserved Font Names "Lateef" and "SIL"" | 60.6 kB | 12.6 kB | No |
| Noto Naskh Arabic | Modern naskh, UI-safe | "Copyright 2022 The Noto Project Authors" — no RFN | 51.4 kB static; 91.8 kB variable | 11.2 kB / 19.2 kB var | Yes (wght) |
| Aref Ruqaa | Ruqʿah, display | "with Reserved Font Name EURM10" | 37.2 kB | 14.3 kB | No |
| Reem Kufi | Kufic, geometric display | "with Reserved Font Name "Josefin Sans"" | 8.7 kB static; 12.1 kB variable | 11.8 kB | Yes (wght) |
| Markazi Text | Naskh for text, compact | "Copyright 2017 The Markazi Text Project Authors" — no RFN | 40.4 kB variable | 24.9 kB variable | Yes (wght) |
| Readex Pro | Sans UI | "with Reserved Font Name "RevReading Lexend"" | 22.3 kB variable | 30.7 kB variable | Yes (wght) |
| IBM Plex Sans Arabic | Sans UI | "Copyright © 2017 IBM Corp. with Reserved Font Name "Plex"" | 41.8 kB (400) | 18.7 kB | No (static weights) |
| Vazirmatn | Sans UI (Persian-first, covers Arabic) | "Copyright 2015 The Vazirmatn Project Authors" — no RFN | 45.2 kB variable | 33.7 kB variable | Yes (wght) |
| El Messiri | Semi-display, naskh-flavoured sans | "Copyright 2015 The El Messiri Project Authors" — no RFN | 21.8 kB variable | 23.1 kB variable | Yes (wght) |
| EB Garamond (Latin companion) | Old-style serif | "Copyright 2017 The EB Garamond Project Authors" — no RFN | — | 43.3 kB variable | Yes (wght) |

### 3.2 Subsetting under the OFL

- OFL 1.1 permits modification and redistribution, including subsetting and format conversion. The one constraint is condition 3: a Modified Version may not use a Reserved Font Name.
- Whether a subset/woff2 conversion counts as a "Modified Version" that triggers the rename is exactly the "RFN issue". The safe engineering rule: **prefer fonts with no RFN** (Amiri, Noto Naskh Arabic, Markazi Text, Vazirmatn, El Messiri, EB Garamond), where subsetting needs no rename at all. For RFN fonts (Scheherazade New, Lateef, IBM Plex, Reem Kufi, Aref Ruqaa, Readex Pro) either ship the upstream-built files unmodified, or rename the family in the subset's name table.
- Note that for Aref Ruqaa, Reem Kufi and Readex Pro the reserved name is that of a *different* font whose glyphs were borrowed (EURM10, Josefin Sans, RevReading Lexend), not the font's own name — so subsetting those under their own names does not collide with the RFN. I am reading the licence headers literally here; this is not legal advice.
- Always ship each font's `OFL.txt` and copyright line in the app's licences screen.
- Shaping caveat: never subset away the Arabic presentation logic. Subset by Unicode range but keep all GSUB/GPOS features (`init medi fina liga rlig calt mark mkmk kern curs`). Amiri and Scheherazade rely heavily on contextual alternates and mark positioning; pyftsubset with `--layout-features='*'` keeps them.

### 3.3 Recommended system (3 fonts, ~230 kB total)

| Role | Font | Why | Sizes (CSS px at 1× on a 360-wide phone) |
|---|---|---|---|
| Manuscript voice: level titles, al-Jazari quotations, codex/library text | **Amiri** 400 + 700 | Closest free face to a classical naskh book hand; no RFN; has matching Latin; full harakat support | Titles 28–34; quotations 20–22, line-height 1.9–2.0 (Amiri needs tall lines for marks) |
| UI: buttons, settings, hints, numbers | **Noto Naskh Arabic** variable (or Vazirmatn if a sans is preferred) | Designed for small sizes, low vertical extent, variable weight in one 92 kB file, no RFN | Body 16–17; captions 13–14 minimum; buttons 17–18, weight 500–600 |
| Component label letters and ornamental headers | **Reem Kufi** variable | 12 kB; geometric, reads at tiny sizes as a single isolated letter, visually distinct from body naskh | Labels 12–14 inside a 20–24 px roundel; headers 22–26 |

- Latin companion: use Amiri's own Latin for manuscript voice; for UI Latin use the Noto Naskh Latin subset or EB Garamond (43 kB variable) if a more bookish English localisation is wanted.
- Alternative for a "plainer, more legible" manuscript voice: Markazi Text (variable, 40 kB, no RFN) — less calligraphic than Amiri, noticeably smaller on screen at the same px, so add ~15 % size.
- Not recommended as primary: Scheherazade New and Lateef (beautiful, but very tall line spacing that fights compact mobile UI, and RFN applies); Aref Ruqaa (ruqʿah is an Ottoman-era hand, anachronistic for 1206).
- Isolated abjad label letters: test ه (render as ه or هـ), and decide early whether labels use dotted letters; the manuscripts' labels are mostly undotted, which is authentic but ambiguous for players.

---

## 4. Rendering: cheap water and manuscript feel on mobile

No device benchmarks were run. Costs below are relative engineering estimates for Mali-G52/G57 and Adreno 610 class GPUs (tile-based, fill-rate-limited, typically 1080×2400 panels at DPR 2.6–3), to be confirmed by profiling.

### 4.1 Global rule: control pixels first

- These GPUs are limited by fragment fill rate and memory bandwidth, not vertex count. A 1080×2400 backing store is 2.6 M pixels; three full-screen blended layers is already ~8 M blended fragments per frame.
- **Cap the canvas backing resolution**: `canvas.width = cssWidth * min(devicePixelRatio, 2)`; consider 1.5 on low tiers. Text and UI can stay in DOM at native DPR on top.
- Draw opaque things opaque (blending off), front-to-back where possible; keep blended passes small in area.
- Avoid full-screen multi-pass post-processing (blur, bloom). Any filter kernel wider than ~5 taps at full resolution is a red flag; if needed, do it at ¼ resolution.
- Use `mediump` in fragment shaders, but beware precision loss in UV/time maths (wrap time, keep UVs small).
- Canvas 2D specifically: `filter`, `shadowBlur`, and large `globalCompositeOperation = 'multiply'` fills are slow or CPU-bound on Android WebView; prefer WebGL for the play field, or pre-render textures once.

### 4.2 Technique table

| Technique | How | Relative cost | Pitfalls |
|---|---|---|---|
| Water surface, 1D spring heightfield | N columns (32–96 per tank), each a damped spring to rest height, plus neighbour spreading passes; render as a triangle strip | Negligible CPU (hundreds of floats), 1 draw call | Unstable if stiffness × dt too high — run at the fixed physics step; clamp amplitude; 2–4 spread iterations is enough |
| Manuscript-style wave lines | Flat dark-blue fill + rows of light scallop lines whose phase follows the surface heights; drawn as a tiled texture scrolled in the shader, or as polylines | Very low; one textured quad per tank | Texture needs mipmaps or it shimmers; keep line width ≥ 1.5 px after scaling |
| Meniscus / surface rim | 2–3 px lighter line on the top strip, curling up 1–2 px at walls | Free (part of the strip) | — |
| Falling stream ribbon | Polyline along the ballistic path, width from flow rate, drawn as a wiggly braid (as in the Cleveland peacock folio); UV-scroll a wave texture downwards | Low | Cap segment count; break into droplets below a flow threshold instead of drawing hairlines |
| Splash particles | 8–30 short-lived dots/teardrops per impact from a pooled buffer, drawn in one instanced or batched call | Low | Hard cap total (~200); no per-particle blending layers larger than a few px |
| Caustic / shimmer | Two scrolling noise samples multiplied, thresholded into the light wave-line colour, inside water quads only | Low–medium: 2 texture fetches per water pixel | Do not compute procedural noise in the shader per pixel; sample a small tiling texture. Keep it confined to water area |
| Paper grain | One tiling 256–512 px grain/fibre texture multiplied into the background, drawn once into the opaque background pass | Very low if baked into the background; medium if applied as a full-screen overlay over everything | The full-screen overlay version costs a whole extra blended screen; bake into the background and apply only a light grain inside sprite shaders instead |
| Ink-outline wobble | Pre-author 2–3 jittered variants of each outline and swap at 6–8 fps ("boil"), or offset outline vertices by a low-frequency noise at a stepped time | Very low | Wobble at 60 fps looks like a bug; step it. Keep amplitude ≤ 0.75 px at 1× |
| Gold-leaf shimmer | Gold areas flagged in a mask channel; add a narrow highlight band whose position depends on device tilt or a slow time sweep, modulated by a crackle texture | Low (only on gold pixels) | Use sparingly; a continuously animated shimmer on many elements reads as cheap mobile-game gloss. Trigger on events (level complete) and tilt |
| Multiply pigment look | Render pigments as flat colours multiplied over the paper so paper grain shows through; slightly darken edges (pigment pooling) using a pre-baked edge mask | Low if done in the sprite shader (paper sampled in the same pass); medium if done as a blend mode over a framebuffer | True multiply blending forces blending on for every sprite — overdraw cost. Cheaper: sample the paper texture in the sprite shader and output opaque |
| Vignette / page edge darkening | Bake into the background texture | Free | Do not do it as a full-screen blended quad |
| Show-through "ghost text" | Faint mirrored text baked into the page background per level | Free at runtime | — |

### 4.3 Suggested frame structure

1. Opaque pass: page background (paper + grain + vignette + ghost text baked) — one quad.
2. Opaque/alpha-tested pass: machine parts from an atlas, pigments shaded with paper sample in-shader.
3. Blended pass (small areas): water quads, streams, particles, ink outlines.
4. DOM overlay: text UI, label letters where possible.

Target ≤ 2× average overdraw and ≤ ~60 draw calls. Budget one 2048² atlas plus a few 512² tiling textures; compressed textures (ETC2/ASTC via KTX2/Basis) are optional at this scale.

Reference for the spring-column water model: "Make a Splash With Dynamic 2D Water Effects" (Tuts+) https://code.tutsplus.com/make-a-splash-with-dynamic-2d-water-effects--gamedev-236t and "Modeling 2D Water with Springs" https://prime31.github.io/water2d-part1 (URLs found by search; pages not re-read in this round).

---

## 5. Animation principles for mechanisms with weight

- **Let the simulation be the easing.** Do not tween parts that the physics already moves. A float rising on water, a tipping bucket, a falling ball should take their curves from the integrator; hand-written ease curves on top will fight it. Reserve tweens for UI and for purely decorative figures.
- **Fixed step, interpolated render.** Run physics at a fixed rate (e.g. 120 Hz, or 60 Hz with substeps) with an accumulator; keep previous and current state for every rendered body and draw `lerp(prev, curr, alpha)` with `alpha = accumulator / dt` (angles via shortest-arc). This gives smooth output at 60/90/120 Hz displays from one deterministic simulation. Cost: one frame of latency at most, and double storage of transforms. Clamp the accumulator (e.g. max 5 steps) to avoid a spiral of death after a hitch. Reference: Glenn Fiedler, "Fix Your Timestep!" https://gafferongames.com/post/fix_your_timestep/
- **Teleports and spawns** must reset `prev = curr` or the interpolation will draw a streak.
- **Secondary motion, cosmetic and cheap** (driven by, but not feeding back into, the simulation, so determinism is unaffected):
  - Rope/chain: draw as a catenary-like curve whose sag depends on slack (rest length minus span); add a damped lateral sway driven by anchor acceleration. 6–10 Verlet points per rope is plenty if a real hanging chain is wanted.
  - Lever/balance: an under-damped spring on the *displayed* angle following the simulated angle — small overshoot (5–10 %) and 1–2 settle oscillations. Heavier parts: lower frequency, less overshoot.
  - Floats: bob with the local surface height and tilt with its slope.
  - Figures (the scribe, the mahout, birds): a few frames of follow-through after the mechanism they are attached to stops.
- **Anticipation on release mechanisms.** A tipping bucket should visibly creep and tremble as it nears its tipping point, then go fast; a valve should lift slightly before water appears. This is also the main readability aid for the puzzle: the player sees what is about to trigger.
- **Squash and stretch only for water blobs/drops**, volume-preserving (scale x by s, y by 1/s) and tied to velocity; keep rigid parts rigid — brass that squashes looks like rubber and breaks the manuscript tone.
- **Timing by mass.** Heavy things start slowly and stop with a small impact response (1–2 px shake of the part's support, a puff of dust or ripple, a sound). Light things (birds, flags, pointers) may snap.
- **Hold and stagger.** In chain reactions insert 80–150 ms perceptual gaps between cause and effect where the physics allows, so the causal chain reads; do it by tuning mechanism parameters, not by pausing the simulation.
- **Frame-rate-independent decoration.** Any exponential smoothing in render code must use `1 - exp(-k·dt)`, not a fixed factor, or it will feel different at 120 Hz.
- **Stepped "boil" for hand-drawn feel** (6–8 fps outline variation) sits on top of smooth mechanical motion; do not step the mechanics themselves.

---

## 6. Audio

### 6.1 Licence check of candidate sample sources

| Source | Licence as checked | Usable for a bundled, offline, clean-licence game? |
|---|---|---|
| Freesound, CC0 filter | FAQ lists three licences: "zero (cc0)", "attribution (by)", "attribution noncommercial (by-nc)"; for CC0 "you can do pretty much what you want with the sound" — https://freesound.org/help/faq/ | Yes, per-file. Record each sound's ID, uploader, URL and licence at download time; uploaders can mis-declare ownership, so prefer field recordings from established uploaders |
| Kenney | "all game assets on the asset pages are public domain licensed (CC0)"; "Attribution is not required." — https://kenney.nl/support | Yes. Mostly UI/impact sounds; little that sounds like water or brass |
| Pixabay | NOT CC0. Pixabay Content License: free use without attribution, but "You cannot sell or distribute Content (either in digital or physical form) on a Standalone basis." — https://pixabay.com/service/license-summary/ | Usable inside a game in principle, but it is a custom licence that can change and it is incompatible with releasing our asset folder openly. Avoid |
| Sonniss GDC bundles | NOT CC0. Custom "worldwide, non-exclusive, royalty-free" licence; commercial use without attribution allowed; may not "distribute, publish, sub-license or otherwise supply the sound effects as sound effects"; AI-training use prohibited — https://sonniss.com/gdc-bundle-license/ | Usable in a closed build; not if the repository or asset pack is public. Avoid for clean licensing |
| BBC Sound Effects | RemArc licence: personal, educational or research use only; commercial use needs a paid licence (via Pro Sound Effects). Confirmed only from secondary reports — the BBC licensing page could not be fetched | **No.** Not free for redistribution |

### 6.2 Procedural synthesis (WebAudio) — what is feasible

All of this runs in an AudioWorklet (or, more cheaply, is rendered once at startup into AudioBuffers with OfflineAudioContext and then played as samples — recommended on low-end Android, where long-running worklets can glitch).

| Sound | Model | Notes |
|---|---|---|
| Water trickle / pour / fill | Stochastic bubble model: each bubble is a decaying sinusoid at the Minnaert frequency (f ≈ 3.26 / r in Hz with r in metres, so 1 mm radius ≈ 3.3 kHz), with a slight upward pitch glide; bubble radii and rate drawn from distributions driven by flow rate. Add a little band-passed noise for hiss | Method of K. van den Doel, "Physically based models for liquid sounds", ACM Trans. Applied Perception 2(4), 2005, 534–546 (citation confirmed via secondary sources; paper not read). 20–60 simultaneous bubble voices is enough. Fill level can raise the resonance of the vessel (a swept band-pass), which is a useful gameplay cue |
| Drip | Single large bubble (lower f, longer decay) + short noise click | — |
| Wooden knock / peg / lever stop | Modal synthesis: 3–6 exponentially decaying sinusoids at inharmonic ratios excited by a 1–3 ms noise burst; decay 30–150 ms | Scale pitch by part size, level by impact velocity from the simulation |
| Brass bowl / cymbal / gong (the clock's hour strike) | Modal bank of 8–20 partials with long decays (1–4 s), slight beating between detuned pairs, plus a brief bright noise burst at onset | A struck bowl is convincing with modal synthesis; a large crashing cymbal is harder and will sound synthetic |
| Ball rolling in a channel | Low-passed noise amplitude- and cutoff-modulated by rolling speed, with a slow periodic modulation at rotation rate; a modal "knock" on arrival | — |
| Bird whistle (al-Jazari's whistling birds are air driven through a water whistle) | Sine or narrow pulse at 2–4 kHz with 5–8 Hz vibrato, plus fast random frequency warble (20–40 Hz) and amplitude flutter while "water" is in the whistle; breath noise through a band-pass | Very cheap and very characterful |
| Flute automaton | Band-limited noise through a resonant filter + sine at the resonance | — |
| Rope creak, chain | Stick-slip: short bursts of band-passed noise at irregular intervals tied to rope tension rate; chain = clusters of tiny high modal clicks | Hardest to do well; a good case for 2–3 CC0 samples |

Advantages: zero licensing risk, a few kilobytes of code instead of megabytes of audio, sounds respond continuously to simulation parameters (flow, impact velocity, fill level). Risks: needs tuning time and an ear; iOS/Android autoplay and worklet latency quirks.

### 6.3 Music

- **Recordings**: I found no CC0 or public-domain oud/ney/qanun recording I could verify. The Wikimedia Commons category "Audio files of oud music" has seven files; the two I opened are CC BY-SA 3.0 ("Oud music by Andy R. Jordan 1V2 long.wav", commissioned by the Wikimedia Foundation, 1 min 8 s) and CC BY-SA 3.0 / GFDL ("Oud open Strings.ogg") — https://commons.wikimedia.org/wiki/Category:Audio_files_of_oud_music . CC BY-SA is legally usable with attribution but its share-alike term makes it awkward to mix into our own soundtrack. Musopen and Free Music Archive were not checked for maqam material: UNVERIFIED, no candidates named.
- **Procedural maqam**: feasible in a limited, tasteful form — not a convincing virtual oud player, but sparse ambient phrases:
  - Tune properly: maqam Rast, Bayati, Hijaz, Saba need pitches outside 12-TET (the neutral second/third roughly a quarter-tone flat of the major interval). Store scales in cents and synthesise directly, which sample-based MIDI playback cannot do.
  - Generate phrases with a small rule set: start on or near the tonic, move mostly by step, emphasise the tonic and the ghammaz (4th or 5th), descend to cadence on the tonic (qafla), long rests between phrases, free rhythm.
  - Timbre: plucked string by Karplus–Strong (reads as oud/qanun) and a breathy filtered-noise + sine flute (reads as ney). A tonic drone underneath hides a great deal.
  - Risk: aimless noodling, or a caricature. Keep it very sparse, quiet, and let water and mechanism sounds carry the soundscape. Have a listener who knows the tradition review it.
- **Original composition** by a commissioned musician with a written assignment/CC0 dedication remains the highest-quality clean option if there is any budget.

### 6.4 Recommendation

1. Sound effects: procedural, pre-rendered into buffers at first launch (water bubble model, modal wood and brass, bird whistle, rolling). This guarantees clean licensing and a tiny download.
2. Fill gaps (rope creak, cloth, page turn, ambient courtyard) with a small number of Freesound **CC0-only** files, each logged in an `ASSETS_LICENSES` table (ID, URL, uploader, licence, date retrieved, local filename).
3. Music: sparse generative maqam ambience with drone, in correct tuning, as the default; replace or supplement later with commissioned recordings under written CC0/assignment.
4. Do not use BBC, Pixabay or Sonniss material.

---

## 7. Benchmarks of taste

The observations below are my own critical reading of these games' visual design; only the facts with URLs were checked in this round.

| Work | What works | What to avoid / what looks cheap |
|---|---|---|
| **Pentiment** (Obsidian, 2022) | Art director Hannah Kennedy describes book pages "inspired by late Medieval illumination and early modern woodcuts" (https://www.gamedeveloper.com/art/deep-dive-the-art-of-pentiment). Flat colour with visible line, restrained palette, paper present everywhere; typography is part of the fiction (different hands for different speakers); the page/margin is the UI frame | Its budget for bespoke illustration is far beyond ours; copying the surface (parchment + gothic font) without its line quality gives a "medieval theme pack" look |
| **Inkulinati** (Yaza Games) | Marginalia creatures animated with limited, snappy frames; ink appears to be drawn on the page as things spawn; humour comes from the source material itself | Parchment texture is used very heavily and uniformly; at phone size the fine linework and small text would become illegible — a warning for our label letters |
| **Engare** (Mahdi Bahrami, 2017) | The closest precedent: a puzzle game where the mechanism *is* the art; Ars Technica called it a "clever, deceptively simple, and beautiful rumination on geometry and Islamic art-making traditions" (quoted via https://games.slashdot.org/story/17/10/26/034218/); see also https://hyperallergic.com/416579/engare-game-islamic-design/ . Flat colour, no texture gimmicks, motion draws the ornament | Very austere and short; little sense of material or weight — we want more physicality (water, brass) than it has |
| **Apotheon** (Alientrap, 2015) | Total commitment to one historical convention (black-figure vase painting): strict palette, profile figures, pattern borders as level architecture | Skeletal-rig "paper puppet" animation looks floaty and weightless; a uniform crackle overlay over everything flattens depth and tires the eye. Both are direct risks for us (jointed automata figures; paper grain overlay) |
| **Monument Valley** (ustwo, 2014) — not manuscript-based, included as the mobile quality bar | Impossible flat projection used as the core mechanic; tiny palette per level; every interaction has a sound tuned to it | — |

Distilled rules:

- Commit to the convention fully: no perspective, no gradients, no drop shadows, no bloom. One stray modern effect breaks it.
- Paper is 70–85 % of the screen in the sources; keep it that way. Texture should be felt, not seen: grain at low contrast, never a uniform "old parchment" filter with burnt edges.
- Line quality is where cheapness shows first: perfectly uniform vector strokes look like clip art. Use slightly variable-width, slightly wavering outlines, authored once in the asset pipeline.
- Rigid mechanical parts must move with weight (section 5); puppet-style tweened figures are the commonest way this genre looks cheap.
- Gold is precious: small areas, mostly static.
- Typography is half the art: real naskh with proper shaping and generous line height; never Latin set in a faux-Arabic display face.
- Avoid orientalist clichés (genie lamps, "Arabian Nights" purple-and-gold, generic arabesque wallpaper). The source's own motifs — meander borders, lobed arches, tassels, red frame bars, label letters — are more distinctive.

---

## Sources

Museum records and images (loaded in this round unless noted):

- Met Collection API — https://collectionapi.metmuseum.org/public/collection/v1/objects/451402 (and 451300, 451301, 451302, 451298, 451299); search endpoint https://collectionapi.metmuseum.org/public/collection/v1.1/search?q=al-Jazari
- Met object pages — https://www.metmuseum.org/art/collection/search/451402 etc. (HTML pages returned HTTP 429 to us; data taken from the API)
- Met images — https://images.metmuseum.org/CRDImages/is/original/DP234075.jpg , DP351397.jpg , DP369551.jpg , DP-38017-001.jpg , DT221792.jpg , sf55-121-12a.jpg
- Cleveland Museum of Art Open Access API — https://openaccess-api.clevelandart.org/api/artworks/?q=Jazari ; https://clevelandart.org/art/1945.383.a ; https://openaccess-cdn.clevelandart.org/1945.383.a/1945.383.a_print.jpg
- LACMA — https://collections.lacma.org/object/32231 ; https://collections-images.lacma.org/images/32231/32231-1-desktop.jpg ; terms https://www.lacma.org/about/contact-us/terms-use (terms page known via search summary only)
- Harvard Art Museums — https://harvardartmuseums.org/collections/object/216692
- Smithsonian Open Access API — https://api.si.edu/openaccess/api/v1.0/content/edanmdm:fsg_F1930.76 (404; also 404 for F1930.74, F1930.75); object pages https://asia.si.edu/object/F1930.71/ , https://asia.si.edu/object/F1932.19/ (403 to us; rights wording known via search snippets only)
- Wikimedia Commons — https://commons.wikimedia.org/wiki/Category:Al-Jazari ; https://commons.wikimedia.org/wiki/Category:Al-Jazari_manuscripts and the file pages listed in section 2.4

Art history:

- R. Ward, "Evidence for a School of Painting at the Artuqid Court", Oxford Studies in Islamic Art 1 (1985), 69–83 (not read)
- D. R. Hill, The Book of Knowledge of Ingenious Mechanical Devices, Reidel 1974 (not read)
- C. Canavas (2017) — https://books.openedition.org/editionscnrs/27688
- L. Balafrej (2022) — https://journals.publishing.umich.edu/ars/article/id/9312/ (blocked; not read)
- Wikipedia, "Al-Jazari" — https://en.wikipedia.org/wiki/Al-Jazari
- R. Ettinghausen, Arab Painting, Skira 1962 (not consulted)

Fonts:

- https://raw.githubusercontent.com/aliftype/amiri/main/OFL.txt
- https://raw.githubusercontent.com/silnrsi/font-scheherazade/master/OFL.txt ; https://raw.githubusercontent.com/silnrsi/font-lateef/master/OFL.txt
- https://raw.githubusercontent.com/google/fonts/main/ofl/<family>/OFL.txt for notonaskharabic, arefruqaa, reemkufi, markazitext, readexpro, ibmplexsansarabic, vazirmatn, elmessiri, ebgaramond
- Sizes: https://data.jsdelivr.com/v1/packages/npm/@fontsource/amiri@5.3.0?structure=flat and the equivalent for each package named in 3.1

Rendering / animation:

- https://gafferongames.com/post/fix_your_timestep/
- https://code.tutsplus.com/make-a-splash-with-dynamic-2d-water-effects--gamedev-236t ; https://prime31.github.io/water2d-part1

Audio:

- https://freesound.org/help/faq/ ; https://kenney.nl/support ; https://pixabay.com/service/license-summary/ ; https://sonniss.com/gdc-bundle-license/
- BBC Sound Effects licensing — https://sound-effects.bbcrewind.co.uk/licensing (could not be fetched); secondary: https://www.musicradar.com/news/the-bbc-is-letting-you-download-more-than-16000-free-sound-effect-samples-from-its-archive
- van den Doel 2005, via https://techreports.cs.unc.edu/papers/09-012.pdf and https://gamma.cs.unc.edu/SoundingLiquids/soundingliquids.pdf
- https://commons.wikimedia.org/wiki/Category:Audio_files_of_oud_music ; https://commons.wikimedia.org/wiki/File:Oud_music_by_Andy_R._Jordan_1V2_long.wav ; https://commons.wikimedia.org/wiki/File:Oud_open_Strings.ogg

Games:

- https://www.gamedeveloper.com/art/deep-dive-the-art-of-pentiment ; https://hyperallergic.com/416579/engare-game-islamic-design/ ; https://games.slashdot.org/story/17/10/26/034218/ ; https://en.wikipedia.org/wiki/Engare

---

## Open questions

1. **Freer/Smithsonian folios are probably not CC0.** Three accession IDs returned 404 from the Open Access API and search snippets report "Usage Conditions Apply". I could not load the object pages (403) and could not test the ID format against a known-CC0 Freer object (API rate limit), so this needs one manual browser check of https://asia.si.edu/object/F1930.71/ … F1930.77, F1932.19, F1942.10. If confirmed, the candle clock, boat of musicians and basin folios are only available as Commons PD-Art.
2. **Policy decision: is PD-Art acceptable?** Tier A covers 8 objects (about 12 images with versos) but not the castle clock, candle clocks (except LACMA Tier B), boat, fountains or door devices. Meeting the "12 folios across all categories" goal requires accepting Commons PD-Art files (sound in the US and EU, but not an institutional grant), or showing those machines only as our own redrawings.
3. **Door/lock devices and fountains/flutes**: no open-access image found. Needs a manual search of the Commons categories for Ahmet III 3472, the 1354 copy and the Berlin 17th-century copy.
4. **Commons direct downloads not verified** — upload.wikimedia.org returned 429 to our shared IP. Re-check from a normal connection and record file hashes.
5. **LACMA wording**: confirm on the live Terms of Use page that M.73.5.572 carries the "Public Domain High Resolution Image Available" marking, given the "photo © Museum Associates/LACMA" caption.
6. **Label letters: ink or red?** In the 1315 folios I inspected they are dark ink, not red. Whether the 1206 Topkapı copy uses red letters is unverified. Decide whether vermilion labels are a deliberate stylisation.
7. **Pigment identifications are conventional, not analytical.** No technical study of these folios was found; hex values are sampled from photographs of aged paint. Ward 1985, Ettinghausen 1962 and Hill 1974 were not read and should be checked in a library before any claim is printed in-game.
8. **Met credit text**: the Met HTML pages (429) were not read, so the exact Open Access wording on each page was not quoted; `isPublicDomain: true` from the API is the evidence. Confirm the page shows the "Open Access / Public Domain" badge.
9. **Performance numbers** in section 4 are estimates. Need a profiling pass on a real Mali-G52 and Adreno 610 device, especially DPR cap (1.5 vs 2) and multiply-in-shader vs blend.
10. **Font subsetting and RFN**: confirm the team's reading (ship no-RFN fonts subset freely; ship RFN fonts unmodified or renamed). Test Amiri mark positioning after subsetting.
11. **Music**: is generative maqam ambience acceptable to a listener from the tradition, or should a short commissioned recording be budgeted? Musopen / Free Music Archive were not searched.
12. **BBC licence** text was confirmed only from secondary sources; conclusion (do not use) is safe either way.
