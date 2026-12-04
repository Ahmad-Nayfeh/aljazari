# D — Art, audio and licensing research («الجزري»)

Status: DRAFT IN PROGRESS (sections 1–2 written from verified data; sections 3–7 being extended).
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

## 3–7. (being written)

## Sources

(see inline URLs; consolidated list to follow)

## Open questions

(to follow)
