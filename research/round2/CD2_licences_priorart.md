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

---

## 2. Other institutions

### 2.1 Summary table (terms read this round unless marked)

| Institution | Al-Jazari holdings checked | Licence / terms statement (quoted from the institution) | Route | Verdict |
|---|---|---|---|---|
| **Met, New York** | 55.121.11–15, 57.51.23 (1315). New search API `…/v1.1/search?q=Jazari` returns 10 IDs: the six known folios + four unrelated objects (watches, a vina, an alabastron). No further folio. | API `isPublicDomain: true` (re-checked for 451402) | Met API (note: `/v1/search` "was retired on 2026-10-01"; use `/v1.1/search`) | **CC0 — ship** (unchanged from round 1) |
| **Cleveland Museum of Art** | 1945.383, .a, .b (1315) | API `"share_license_status": "CC0"` | CMA Open Access API | **CC0 — ship** |
| **Staatsbibliothek zu Berlin** | Ms. or. fol. 3306, "Arabische Sammelhandschrift", 133 leaves, 275 images, digitised by SBB 2024; contains al-Jazari's treatise (ISMI: «كتاب الجامع بين العلم والعمل النافع في صناعة الحيل») | IIIF manifest metadata: `"Lizenz": "Public Domain Mark 1.0"`; OAI-PMH record: `<dc:rights>Public Domain Mark 1.0</dc:rights>`; Deutsche Digitale Bibliothek item: "Rechteinformation: Public Domain Mark 1.0 Universell" | `https://content.staatsbibliothek-berlin.de/dc/PPN1908131519/manifest`; `https://oai.sbb.berlin/?verb=GetRecord&metadataPrefix=oai_dc&identifier=oai:digital.staatsbibliothek-berlin.de:PPN1908131519`; `https://www.deutsche-digitale-bibliothek.de/item/HH2GGMXCZLWDE5MYGPQHNWR4CIPSTGCF` | **Institution-declared public domain — ship (new this round).** See §2.2 |
| **LACMA** | M.73.5.572 (candle clock; "early 14th century") | Terms of Use: "LACMA is providing high resolution images of these works free of charge and for use without restriction." … the mark "indicates that LACMA is unaware of any current copyright restrictions on the Content so designated" … "LACMA does not warrant that the sharing or other use of this Content" [will not infringe] … "Users should cite the author/artist and source of the Public Domain High Resolution images … and citation should include the URL www.lacma.org". Object page data: `"publicDomain":1,"copyrightText":""`, "Download Images" control, TIFF at `collections-images.lacma.org/images/32231/32231-1-print.tif`. Caption still reads "photo © Museum Associates/LACMA". | `https://www.lacma.org/about/contact-us/terms-use` and `https://collections.lacma.org/object/32231` (plain curl, 200) | **Usable ("without restriction"), with citation. Ship as Tier A-minus**: it is a grant in the Terms of Use rather than a CC0 deed, and the new site shows a public-domain flag in page data, not the literal words "Public Domain High Resolution Image Available". |
| **Qatar National Library** | QNL:00048434 — complete later copy, 197 leaves, 18th c., "[شبه القارة الهندية؟]"; QNL:00000359 — incomplete illustrated copy | MODS: `<accessCondition type="use and reproduction">No Known Copyright</accessCondition>` (00048434; 00000359 shows no rights field). Site disclaimer: "Qatar National Library does not warrant that the sharing of Content, including Public Domain or Creative Commons content will not infringe upon the rights of third parties. It is your responsibility to determine and satisfy copyright and other use conditions…" | `https://ediscovery.qnl.qa/islandora/object/QNL:00048434`, `/disclaimer` | "No Known Copyright" is a rights *statement*, not a grant. **Tier B**: usable in my reading, weaker than PD Mark/CC0. Pages not inspected. |
| **Museum of Fine Arts, Boston** | 14.533 Castle water clock; 14.534 Device for raising water; 15.113 Reckoner's bloodletting basin; Beaker water clock (object 13822); Peacock basin (object 16531) — accession numbers 14.534 and 15.113 from search-engine summaries of MFA records, not from the pages. "15.114" from the brief: NOT FOUND. | Terms of Use: "1. ALL WEBSITE CONTENT IS PROTECTED UNDER COPYRIGHT. The MFA retains all rights it may hold, including copyright, in data, images…"; "Some materials are made available for limited non-commercial, educational, and personal use only"; "COPYING OR REDISTRIBUTION IN ANY MANNER FOR COMMERCIAL USE, INCLUDING COMMERCIAL PUBLICATION, OR FOR PERSONAL GAIN IS STRICTLY PROHIBITED." | `https://www.mfa.org/about/terms-of-use` (200). Object pages `collections.mfa.org` and `mfaboston6.emuseum.com`: 403 (bot wall) | **No open licence. Do not ship MFA files.** |
| **Harvard Art Museums** | 1965.476 Pump for raising water (V.5), 1354; 1960.191 (round 1) | Object page: "The Harvard Art Museums encourage the use of images found on this website for personal, noncommercial use, including educational and scholarly purposes." Licensing page: "Images on this website are available to download for personal, noncommercial use, including for publication on personal websites and blogs. As a courtesy, please include the credit line 'Harvard Art Museums' as well as the original image URL." | `https://harvardartmuseums.org/collections/object/216692`, `/licensing` (200) | Non-commercial only; no open licence. **Do not ship** in a repo published under a free licence. (A written permission request is possible: see open items.) |
| **Louvre** | OA 7875 (peacock clock leaf, 1354) | Collections site terms: text is under Etalab; images are not. "4.1.1.2 … The downloading and re-use of medium-format photographs … are permitted, free of charge, for any non-collective use within a strictly private context and for the following exhaustively-listed museographic, scientific and educational purposes…"; "any commercial use such as … audiovisual and multimedia production … must be the subject of a written request … granted against payment". Etalab applies to "The textual content of the entries". | `https://collections.louvre.fr/en/page/cgu` (200); search page 429 | **Images not open. Do not ship.** |
| **Aga Khan Museum** | AKM11, blood-measuring device (1354) | "Copyright: Creative Commons CC BY-NC 4.0 CA"; "© The Aga Khan Museum" | `https://collections.agakhanmuseum.org/collection/artifact/blood-measuring-device-akm11` (200) | NC licence. **Do not ship.** |
| **Bodleian (Greaves 27, Fraser 186)** | Not confirmed digitised | "most of the images on Digital Bodleian are made available under a Creative Commons non-commercial license, with attribution (CC-BY-NC 4.0…)" | `https://digital.bodleian.ox.ac.uk/terms/` (200) | NC. Do not ship. |
| **BnF (Arabe 2477, Gallica)** | not inspected | Gallica terms page: 403. From bnf.fr via search-engine summary only: "La réutilisation non commerciale de ces contenus est libre et gratuite à condition de citer la source… La réutilisation commerciale de ces contenus est payante et fait l'objet d'une licence." **UNVERIFIED (not read on the page).** | search snippet | NC-type terms. Do not ship. |
| **ISMI / MPIWG** (older scan of the same Berlin MS) | "Digitalization of Ms. or. fol._3306" | Record: "Image attribution MPIWG Library / Staatsbibliothek Berlin; Image license https://creativecommons.org/licenses/by-sa/4.0/". But ISMI's licence page says of Berlin codices: "© Staatsbibliothek zu Berlin. Our material can be used under the licence CC BY-NC SA 3.0 DE". The two statements conflict. | `https://ismi.mpiwg-berlin.mpg.de/digitalization/287263`, `/page/license-and-attribution` | Use SBB's own 2024 digitisation (PD Mark) instead; ignore the ISMI scans and the Commons copies of them. |
| **David Collection, Copenhagen** | 20/1988 (wine-pouring automaton, 1315) | Site footer "Copyright 2026 © - The David Collection"; image file names contain "Copyright_David_Collection_Copenhagen". No reuse terms page found. Object page for 20/1988 not located (old URL 404). | davidmus.dk via fetch tool | No open licence found. Do not ship. |
| **Isabella Stewart Gardner Museum** | "A Water Clock" (1354) | UNVERIFIED (403) | — | Do not ship |
| **Chester Beatty (Ar 4187)** | UNVERIFIED (viewer and copyright page 403). A search summary says CBL offers "a Creative Commons license" without naming it. | — | — | Do not ship |
| **Leiden (Or. 656, Or. 117)** | Digital Collections unreachable (connection reset / 503). Leiden's blog shows Or. 117 f. 59b (elephant clock) and Or. 656 f. 167a without a licence statement. | UNVERIFIED | — | Open item |
| **Art Institute of Chicago** | API search "Jazari" / "al-Jazari automata": no relevant object | — | AIC API | No holdings found |
| **Minneapolis Institute of Art** | API `search.artsmia.org/jazari`: 0 hits | — | Mia API | No holdings found |
| **Walters, Yale, Detroit, Brooklyn, Nelson-Atkins** | Walters and DIA 403, Brooklyn 429, Yale site search ignored the query; a web search naming all five returned no al-Jazari object | UNVERIFIED | — | No holdings found (weak evidence) |
| **Kuwait al-Sabah, Khalili, Keir (Dallas), L. A. Mayer, Topkapı, Süleymaniye, British Library/Museum** | Not opened this round (Khalili terms URL 404) | UNVERIFIED; none is known to have an open licence | — | Do not ship |

### 2.2 The Berlin manuscript — the answer to the fountain / category VI gap

- Record: Staatsbibliothek zu Berlin – Preußischer Kulturbesitz, **Ms. or. fol. 3306**, PPN1908131519, persistent URL `https://resolver.staatsbibliothek-berlin.de/SBB000377F700000000`, viewer `https://digital.staatsbibliothek-berlin.de/werkansicht?PPN=PPN1908131519`.
- Licence as stated by the library: **"Public Domain Mark 1.0"** (manifest field "Lizenz", OAI `dc:rights`, DDB "Rechteinformation"). The PD Mark is the library's declaration that the item is free of known copyright; it is the instrument Creative Commons recommends for old works (CC0 is meant for waiving rights one owns). For our purposes it is equivalent to the Met/Cleveland CC0 flags: the holding institution itself says "no rights reserved".
- Dating conflict: SBB metadata "Entstehungszeit … [15. Jahrhundert?]"; Public Domain Review says the codex was "bound in the seventeenth century" and labels it "ca. 17th century". Say "a later copy (15th–17th century), Staatsbibliothek zu Berlin" until track A settles it.
- Images: IIIF Image API 2, full size 3511×5079 px, e.g. `https://content.staatsbibliothek-berlin.de/dc/1908131519-0010/full/full/0/default.jpg`. The server rate-limits hard (HTTP 429 after a short parallel burst; the mirror host `ngcs-chula.staatsbibliothek-berlin.de` kept answering). Fetch sequentially, slowly.
- Style caveat for art direction: this is a later, plainer copy; drawings are less refined than the 1315 Mamluk folios. It is the right source for *coverage* (every category in one openly marked codex), not for the hero image.
- Folio identification: see §2.3.

---

## 3. Wikimedia Commons

### 3.1 Best files per device, with tags and stated sources

Route: Commons API (`action=query&prop=imageinfo&iiprop=extmetadata`) — direct curl got HTTP 429 after two calls; the remaining categories were read through the fetch tool. "PD" below = Commons `LicenseShortName: Public domain` (PD-Art / PD-old family). File bytes were not downloaded.

| Device | Commons file | Size | Tag | Source stated on Commons | Underlying holder's own terms (§1–2) |
|---|---|---|---|---|---|
| Elephant clock (I.4) | Met files in Category "Folios from 'Book of the Knowledge of Ingenious Mechanical Devices' by al-Jazari in the MET" | large | **CC0** | Met Open Access | CC0 — take from the Met directly |
| Peacock basin (III.9) | `File:Syria, Damascus, Mamluk Period, 14th Century - Peacock-shaped Hand Washing Device (recto)… - 1945.383 - Cleveland Museum of Art.tif` | 5302×7489 | **CC0** | clevelandart.org | CC0 — take from Cleveland directly |
| Castle clock (I.1), 1354 | `File:Al-Jazari's "Book of Knowledge of Ingenious Mechanical Devices"- The Castle Water Clock - Google Art Project.jpg` | 3628×5143 | PD | Google Cultural Institute asset DgF6LT4UYXvU4A (= MFA 14.533) | MFA: all rights reserved, commercial redistribution "strictly prohibited" |
| Drummers' clock (I.2) | `File:Al jazari Horloge des tambours.jpg` | 1464×2168 | PD | "Book of Knowledge of Ingenious Mechanical Devices" (no holder named; it is Freer F1942.10 by appearance — UNVERIFIED) | Freer: "Usage conditions apply" |
| Candle clock, swordsman (I.7) | `File:Al-Jazari - A Candle Clock.jpg` (round 1) | — | PD | Google Arts & Culture (= Freer F1930.71) | Freer: "Usage conditions apply" |
| Candle clock, scribe (I.8) | `File:Al-Jazari - The Scribe Candle Clock.jpg` | 1231×1697 | PD | aljazaribook.com blog post | holder not stated |
| Candle clock (LACMA) | `File:Time-Keeping Device, Page from a Manuscript on Mechanical Devices by al-Jazari LACMA M.73.5.572.jpg` | 576×850 | PD | LACMA | LACMA: "free of charge and for use without restriction" — take from LACMA directly (TIFF) |
| Scribe / boat water clock | `File:Al-Jazari horloge hydraulique du Scribe, extérieur.jpg` | 787×1092 | PD | "Manuscrit: Book of Knowledge…" (Topkapı A.III 3472 category) | Topkapı: no open licence |
| Boat of musicians (II.4) | `File:Mechanical boat, probably Amid… 1206 (Ms. Ahmet III 3472).jpg`; Freer F1930.73 file (round 1) | 1066×770 | PD | "[1]" (bare link) | Topkapı none; Freer "Usage conditions apply" |
| Wine servant (II.10) | `File:Mechanical female servant, probably Amid… 1206 (Ms. Ahmet III 3472).jpg` | 497×852 | PD | "[1]" | Topkapı none |
| Wine-pouring automaton, 1315 | `File:Miniature from a copy of al-Jazari's Kitab al-hiyal, Syria or Egypt, 1315, The David Collection, Copenhagen (2) (35600367093).jpg` | 3565×5904 | **CC BY 2.0** | Flickr user prof_richard — a visitor's own photograph in the gallery | David Collection: "Copyright ©", no reuse terms. The CC BY licence is the photographer's own grant over his photograph. |
| Wine-pouring device, 1354 | `File:Al-Jazari, Mechanical device for pouring a drink 1354.jpg` | 2091×3000 | PD | "[1]", author "Smithsonian" (= S1986.108) | Freer/Sackler: "Usage conditions apply" |
| Hand-washing servant (III.3) | `File:Mechanical Slave, probably Amid… 1206 (Ms. Ahmet III 3472, fol. 121v).jpg` | 1398×2050 | PD | "[1]"; a sibling file cites a Heidelberg journal PDF | Topkapı none |
| Blood-measuring basin, 1354 | `File:AKM11, A Blood-Measuring Device… Cairo 1354.jpg` (2022×2774); `…DSC06505.jpg` (2844×3881, visitor photo by Daderot) | — | PD | agakhanmuseum.org; own photo | AKM: CC BY-NC 4.0 |
| Peacock basin, 1354 | `File:Al-Jazari SC117962.jpg` (1119×1572); `File:Peacock fountain.jpg` (646×850) | — | PD | mfa.org object 16531; Public Domain Review | MFA: all rights reserved |
| Pump (V.5) | `File:Al-jazari water device.jpg` | 536×664 | PD | **no source given**; caption "Süleymaniye Library" | unknown — weakest provenance of the set |
| Water-raising machine | `File:Ahmed III, MS 3472 folio Water raising machine.jpg` | 888×1088 | PD | "[1]" | Topkapı none |
| Whole-book later copy | Category "Arabic machine manuscript": 18 files `…Ms. or. fol. 3306 a–q.jpg`, incl. "ship" and "zodiac" | ~1200×1700 | PD | "Max Planck Digital Library" (older MPIWG scans) | SBB's own 2024 scan: Public Domain Mark 1.0 — take from SBB directly |
| Fountain (category IV), doors/lock (VI) | none found in the al-Jazari categories other than possibly inside the Berlin set | — | — | — | see §2.3 |

Also in Commons: photographs of modern reconstructions (CC BY / CC BY-SA, e.g. `File:1001 Inventions-5770568102.jpg` CC BY 2.0; `File:Elephant clock in Mardin, Turkey.JPG` CC BY-SA 3.0). These are photographs of three-dimensional modern objects — the photograph's licence does not clear the rights in the reconstruction itself (sculpture/design rights of the maker; no freedom of panorama for indoor exhibits in most countries). Do not ship.

### 3.2 What PD-Art / PD-scan mean

- **They are not licences.** Nobody grants anything. `{{PD-Art}}` is a Commons template asserting two things: (1) the depicted two-dimensional work is in the public domain (here: yes, beyond doubt — works of 1206–1486), and (2) a faithful photographic reproduction of it has no copyright of its own. `{{PD-scan}}` is the same assertion for scans/photocopies (purely mechanical copies), which is the stronger case. Commons' policy page says the tag "can be used on any such photograph regardless of the source country", calls this "a rare exception to the usual Commons rule that all images must be free both in the US and in the source country", and warns: "depending on local laws it may not always be possible in your country to re-use content" (https://commons.wikimedia.org/wiki/Commons:When_to_use_the_PD-Art_tag). The Wikimedia Foundation position quoted there: "faithful reproductions of two-dimensional public domain works of art are public domain".
- **United States.** *Bridgeman Art Library v. Corel Corp.*, 36 F. Supp. 2d 191 (S.D.N.Y. 1999): exact photographic copies of public-domain paintings lack originality and are not copyrightable. It is a district-court decision (persuasive, widely followed, never overruled; consistent with *Feist*, 499 U.S. 340). (Case citation from general knowledge; the opinion was not opened this round.)
- **European Union.** Directive (EU) 2019/790, Article 14, read from https://www.legislation.gov.uk/eudr/2019/790/article/14 : "Member States shall provide that, when the term of protection of a work of visual art has expired, any material resulting from an act of reproduction of that work is not subject to copyright or related rights, unless the material resulting from that act of reproduction is original in the sense that it is the author's own intellectual creation." Transposition was due 7 June 2021 (date from general knowledge). Residual EU risk: a photographer arguing that a particular photograph is "original" (lighting, raking light, composition of a bound volume) — weak for flat, evenly lit folio shots.
- **United Kingdom.** IPO, "Copyright notice: digital images, photographs and the internet" (last updated 4 January 2021), https://www.gov.uk/government/publications/copyright-notice-digital-images-photographs-and-the-internet : "Simply creating a copy of an image won't result in a new copyright in the new item." and "it seems unlikely that what is merely a retouched, digitised image of an older work can be considered as 'original'." (Both sentences returned verbatim by the fetch tool; the full section was summarised, not quoted.) *THJ Systems v Sheridan* [2023] EWCA Civ 1354 confirmed the "author's own intellectual creation" test in UK law; the case was about software graphics, and commentators disagree on how directly it disposes of museum photographs (secondary sources only). Article 14 itself does not bind the UK.
- **Saudi Arabia: UNCERTAIN.** Copyright Law (Royal Decree M/41, 2003), read on WIPO Lex (https://www.wipo.int/wipolex/en/text/542015): Article 2(8) protects "Photographic works and the like"; Article 19(First)(6): "photographs shall be 25 years from the date of publication". The fetch-tool reading found no provision equivalent to Article 14 and no originality wording in the definition of "work" (Article 1: "Any literary, scientific, or artistic work"), though Article 2 speaks of original works. No Saudi source or decision on whether a faithful reproduction photograph of a public-domain manuscript is a protected "photographic work" was found. Consequence: in Saudi Arabia a museum's recent photograph (under 25 years from publication) could arguably be protected. This is a reading of a translation by a non-lawyer.
- **Contract.** Independently of copyright, museum websites bind *the person who downloads from them* by terms of use (MFA, Harvard, Louvre, Smithsonian). Someone who takes the file from Commons has not accepted those terms; someone who downloads from the museum site has. Another reason not to fetch restricted files from museum sites.

### 3.3 Risk assessment for a free, worldwide app distributed from a personal site and GitHub

| Class of image | Copyright risk | Practical risk | Verdict |
|---|---|---|---|
| A. Institution marks the image CC0 / Public Domain Mark / "use without restriction" (Met, Cleveland, SBB Berlin, LACMA) | None identifiable anywhere, Saudi Arabia included: the only possible right-holder in the photograph has disclaimed it | None. GitHub DMCA exposure nil | Ship |
| B. Institution says "No Known Copyright" (QNL) | Very low | Very low; the statement carries a no-warranty disclaimer | Ship only if a gap needs it; record the statement |
| C. Commons PD-Art, museum photograph, museum says "usage conditions apply" / all rights reserved (Freer, MFA, AKM, Harvard, Louvre, David) | US: none (Bridgeman). EU: none after Art. 14. UK: very low. Saudi Arabia and other non-Art.-14 countries: **not excluded** | A takedown e-mail or a DMCA notice to GitHub is the realistic worst case; a DMCA notice takes the *whole repository* offline until resolved, and counter-noticing means asserting a legal position under penalty of perjury. For a personal, unfunded project the cost is disruption, not damages. Reputational: a game made in the Islamic-heritage space that ignores museums' stated terms starts badly with exactly the institutions one may later want to approach. | Do not ship. Link out instead |
| D. Commons PD-Art with no stated source or a bare "[1]" (Topkapı 3472 files, `Al-jazari water device.jpg`) | As C, plus the scan may come from a recent printed facsimile or book plate (publisher's edition/typographical rights in some countries; a book photographer's rights) | Cannot write an honest credit line; cannot answer a challenge | Do not ship |
| E. Visitor photographs under CC BY / CC BY-SA of a flat folio (David Collection Flickr photo) | The photographer's licence is real and sufficient for the photograph; the folio is PD | Museum photography rules bind the visitor, not us. Glass reflections and perspective reduce quality | Legally shippable with attribution; second-rate image. Only if needed |

### 3.4 Recommended policy (conservative)

1. **Ship only images whose holding institution itself publishes them as CC0, Public Domain Mark, or "without restriction"**, verified by API field or page text, with the evidence (URL, field, date checked, SHA-256 of the downloaded file) recorded in `assets/manuscripts/SOURCES.md` and shown in an in-game credits/"sources" screen.
2. Download from the institution's own endpoint, never from Commons or Google Arts & Culture, so the provenance chain has one link.
3. Credit every image even where not required: institution, shelfmark/accession, folio, date of the copy, licence mark, URL. (LACMA asks for a citation including www.lacma.org; SBB practice is "Staatsbibliothek zu Berlin – PK, Ms. or. fol. 3306, f. …".)
4. No PD-Art-only files in the repository or the build. For devices with no open image, show the game's own redrawn diagram (our own work, in the manuscript palette) and a "see the original" link that opens the museum page in the browser when online. A link is not a copy.
5. Do not mirror, recolour or "restore" a manuscript image without saying so in the caption; crops are labelled "detail".
6. Keep manuscript images out of the app icon, store screenshots' hero position and any merchandise — CC0 does not waive trademark or "no endorsement" expectations (CC0 deed: "you should not imply endorsement by the author or the affirmer").
7. Repository licence: code under its own licence; `assets/manuscripts/` carries a README stating that the images are public-domain reproductions with per-file marks, so nobody assumes the game's licence was applied to them.
8. Optional, later: write to Harvard (pump V.5) and the Freer for permission. A written yes for a free educational game is plausible, but a permission limited to this app is not compatible with an openly licensed repository; keep such files out of git if ever obtained.

---

## 4. Prior art

### 4.1 Search log

| Where | Queries | Result |
|---|---|---|
| App Store (iTunes Search API, storefronts us/sa/tr; several calls were rate-limited and repeated) | jazari, al-jazari, cezeri, elephant clock, الجزري, ساعة الفيل, 1001 inventions, hiyal, automata puzzle, cezeri müzesi | **Hiyal: Clockwork Puzzle** (direct hit); Miras: İz Sürenler; Cezeri (AI assistant); Jazari One (finance); Valley of Inventions (watchmaking puzzle, unrelated to al-Jazari) |
| Google Play (store search page, gl=SA) | al-jazari, cezeri, الجزري, ساعة الفيل, elephant clock al-jazari, hiyal, cezeri oyun | Cezeri Museum Istanbul (museum guide). «الجزري» returns only *متن الجزرية* apps (see §4.4). No al-Jazari game. Hiyal not on Google Play |
| Steam (storesearch API) | jazari, cezeri, elephant clock, ingenious devices, automata islamic | no results returned (the API returned empty lists for every term, including generic ones — treat as "nothing found", low confidence) |
| itch.io (site search) | jazari, cezeri, elephant clock | nothing relevant on the result pages; **KALFA: Code the City** was found through web search instead |
| Web search (English, Arabic, Turkish) | "al-Jazari game elephant clock puzzle…", «لعبة الجزري ساعة الفيل لعبة تعليمية…», "El-Cezeri oyunu mobil oyun…", 1001 Inventions app, AC Mirage codex, Dave Griffiths | KALFA; Al Jazari (livecoding); 1001 Inventions material; TV series in production |

### 4.2 Findings

| # | Title | What it is | Platform / date / price | How it handles the mechanisms | Learn / avoid |
|---|---|---|---|---|---|
| 1 | **Hiyal: Clockwork Puzzle** («حِيَل»), by Tariq Al-aqrabawi, bundle `com.tariq.hiyal`, site hiyal.teknawi.net | A 3-D, turn-based puzzle: a small brass robot, "Bunduq", walks through scale models of historical machines and restores "a single brass gear" to each. Store text: "Al-Jazari's machines have gone silent, each one missing a single brass gear." | iPhone/iPad only (iOS 17+), 217 MB, **released 18 November 2026** (16 days before this report), Arabic + English, 0 ratings at the time of the lookup. Free with ads for chapters 1–3; "Hiyal Full" $1.99/month, $9.99/year or $14.99 lifetime; optional Sign in with Apple; public ranking | Six chapters, 72 levels: "Al-Jazari's twin-cylinder pump, where you learn stairs, cranks and cams"; "scribe clock, with its water and floats"; "elephant clock, with bronze balls that drop into bowls"; "castle clock, with its twelve doors and automaton attendants"; al-Khāzinī's balance; Ibn al-Haytham's "Dark House". The mechanism is **scenery and a discrete rule set** for a grid/step puzzle ("The world only moves when Bunduq takes a step or you turn a crank"; "One crank can drive a whole camshaft"), not a hydraulic simulation: no flow rates, no timing, nothing to tune. Rewards: "The Book of Devices: each solved level leaves a gilded manuscript page, and each chapter a true fact about its machine". Extras: daily level, photo mode, leaderboard drawn as the castle clock. | **This is the closest existing product and it overlaps our framing** (Arabic-first, al-Jazari, "machines have gone silent — restore them", manuscript page as reward, no timer, unlimited rewind). It does *not* overlap our core: real hydraulics, measurement, tuning to a time requirement, the machine running by itself, offline web/Android, free with no ads or accounts. Learn: a calm no-fail tone and "every level proven solvable" are already table stakes in this niche; a mascot makes store art legible. Avoid: the word «حِيَل»/"Hiyal" as title or prominent subtitle; a brass-robot mascot; "missing gear" as the fiction (we restore *settings and subsystems*, which is truer to the book — al-Jazari's clocks have almost no gears); the phrases "camshaft"/"cams" (round 1: modern labels). Their use of "twelve doors and automaton attendants" and "bronze balls that drop into bowls" shows that historical looseness is the norm; our accuracy is a differentiator worth stating. Not played — store text and four screenshots only. |
| 2 | **KALFA: Code the City**, by İbrahim Enes Çolak (qpayk.itch.io/kalfa) | Educational programming game (Python/C++): program a construction robot. v1.3 (devlog 2 Dec 2026) adds a "Science History Park" with al-Jazari pavilions | Browser (desktop and portrait phones), English/Turkish, in development | The elephant clock is a **code-driven replica**: the player writes a loop calling `get_bowl()`, `balls_left()`, `release_ball()`, `lift_bowl()`, `strike()`, `raise_hand()` so that every half hour a ball is released, the bowl lifted and a drum struck. The devlog itself says the original was "entirely mechanical". | The sequence (bowl sinks each half hour → ball → lift bowl → strike) is the same event list our timeline shows; here the player *is* the controller, which is the opposite of al-Jazari's point (the machine controls itself). Useful contrast for our pitch: "no code, no controller: water does it". |
| 3 | **Al Jazari** / Al Jazari 2, by Dave Griffiths (FoAM / Then Try This) | Livecoding performance/installation: robots on a grid programmed by gamepad with a graphical language to trigger sounds; later a voxel world for schools | Fluxus (desktop), 2007 onward; art project, not a store product | Named after and "inspired by al-Jazari's robot musicians"; no historical mechanism modelled | Name precedent only ("Al Jazari" already used as a software title in the livecoding community). |
| 4 | **Cezeri Museum Istanbul** app, by Tekhnelogos (`com.tekhnelogos.cezeriapp`) | Companion app for the exhibition "Cezeri'nin Olağanüstü Makineleri" / Istanbul Jazari Museum | Android (50+ downloads, updated 7 Sep 2025); store text: "By feeding the QR Codes of over 60 pieces in the exhibition to the QR Code Reader in the app, it is possible to do further readings"; trailer, tickets, location | None interactive: QR-triggered texts and media about physical reconstructions | Shows there are 60+ physical reconstructions in Istanbul (a source of reference video for motion and sound — not checked). No game. AR: none claimed in the store text. |
| 5 | **Miras: İz Sürenler**, by Taha Fırat | Turkish children's (7–12) interactive story app: 25 historical figures, 56 chapters, choices; includes "El-Cezerî'nin suyla çalışan Fil Saati" | iOS, 17 Nov 2026, ₺29.99, Turkish | Narrative scene only | Not a mechanism game. |
| 6 | **1001 Inventions** | Exhibitions, the film "1001 Inventions and the Library of Secrets" (Ben Kingsley as al-Jazari), a Google Arts & Culture story "Al-Jazari's Elephant Clock: An amazing feat of early engineering" with animations; classroom LEGO activities; an App Store app "Al-Jahiz's Book of Animals" (about al-Jāḥiẓ, not al-Jazari) | web / exhibitions | Explanatory animation; the 1001 Inventions account is the source of the "multicultural symbolism / phoenix / dragons" reading that round 1 could not find in the text | No al-Jazari game or AR app found. Their elephant-clock narrative is the popular baseline players may know; where we differ (bird and serpents, equal hours) the codex should say why. |
| 7 | **Assassin's Creed Mirage** — "History of Baghdad" | In-game codex of 66 historical sites (9th-century Abbasid Baghdad), written with museum partners; the Banū Mūsā appear as characters | console/PC, 2023 | Encyclopaedia entries; no playable mechanism. An entry on the Elephant Clock specifically: **NOT FOUND** in this search (and al-Jazari postdates the game's setting by three centuries) — UNVERIFIED | The model of a codex unlocked by play, with museum-sourced images, is the nearest mainstream precedent for our library. |
| 8 | **Valley of Inventions**, by Manufacture Jaeger-LeCoultre | Free promotional escape/puzzle game about watchmaking complications; eight languages incl. Arabic | iOS, 18 Nov 2026 | "explore the mechanisms and test your deductions" | Not al-Jazari. A current benchmark for mechanism puzzles with an Arabic localisation. |
| 9 | "Çılgın Mucit El Cezeri" | TV series for TRT's tabii platform (Bozdağ Film), shooting reported June 2026; no air date found | streaming | — | Will raise the name's profile in Turkey; not a conflict. |

**Bottom line.** No existing game simulates al-Jazari's hydraulics or asks the player to tune a machine to keep time. One very recent iOS game (Hiyal) occupies the same *theme and audience* with a different mechanic and a paid/ads model; one browser game (KALFA) has a coded elephant-clock level. The gap this project aims at is open, but it is no longer true that "no al-Jazari game exists" — do not claim it in any store or README text.

### 4.3 Name and trademark check

No trademark registry (SAIP, TÜRKPATENT, EUIPO, USPTO, WIPO Global Brand Database) was searched: registry status is **UNVERIFIED**. Uses of the name found in commerce:

| Name in use | By | Field | Conflict? |
|---|---|---|---|
| Cezeri | Baykar (Turkey) — "Baykar Cezeri" passenger quadcopter / flying car prototype (2019–) | aircraft | Different goods; Turkish spelling. No practical conflict |
| Cezeri | "Cezeri" app by Emre Abdurrahmanoğlu (App Store Turkey, Oct 2026) — Turkish AI assistant with maps | software | Same store category family (apps), Turkish spelling. Avoid "Cezeri" alone as the Turkish-store title |
| Jazari One | Alif Financial Ltd — finance app (iOS and Android) | fintech | Different field |
| İstanbul Cezeri Müzesi / Istanbul Jazari Museum | museum and its app | culture | Descriptive use of a historical person's name |
| Al Jazari | Dave Griffiths' livecoding work | art software | Not commercial |
| Al-Jazary / Aljazary | Iraqi-Kurdish retail/gym apps | retail | Different field |
| Hiyal / حِيَل | Tariq Al-aqrabawi's game | **games** | Avoid in our title |
| Al-Jazari / الجزري | the name of a person dead for eight centuries | — | A historical personal name is weak as a trademark and in general free for descriptive use; nobody can stop a game *about* al-Jazari from saying so |

**The real collision is discoverability, not law.** In Arabic app stores «الجزري» means, first, **Ibn al-Jazarī** (d. 1429), author of the tajwīd poem *al-Muqaddima al-Jazariyya*: the Google Play search for «الجزري» returned eight *متن الجزرية* apps and no engineering result; the App Store search returned Algeria (الجزائر) apps. A bare one-word title «الجزري» will be read by many Arabic speakers as a Qur'an-recitation app and will be buried in search.

**Recommendation: yes, add a subtitle**, and treat title + subtitle as the product name everywhere (page title, manifest `name`, APK label, README):

- Arabic: «الجزري: …» plus a phrase that says machines/water/time and does not use «حِيَل» as the lead word. Candidates to test with Arabic readers: «الجزري: آلات الماء والوقت»، «الجزري: ساعات الماء»، «الجزري: كتاب الآلات البديعة».
- Latin: "Al-Jazari: …" with the same meaning for stores and GitHub. Use the full form «بديع الزمان الجزري» or «ابن الرزاز الجزري» at least once on the title screen to separate him from Ibn al-Jazarī.
- Before any store listing: search the SAIP and TÜRKPATENT databases for الجزري / Cezeri in class 9 and 41. (Open item.)

---

## 5. Timeline direction and digits for Arabic users

### 5.1 What the guidelines say (quoted)

**Material Design** (bidirectionality page, read from the archived v1 text at https://m1.material.io/usability/bidirectionality.html — the m2 page is the same article but is script-rendered and returned no text to the fetcher):

- "The passage of time is depicted from left to right for LTR languages, and from right to left for RTL languages." Table row: "Timeline — An illustrated sequence of events progresses left to right. / An illustrated sequence of events progresses right to left."
- "When text, layout, and iconography are mirrored to support right-to-left (RTL) UIs, most things that relate to time should be depicted as moving from right to left."
- "A progress bar shows 0% on the right, and 100% on the left, and gets filled in from right to left."
- But: "Do not mirror media playback buttons and the media progress indicator as they refer to the direction of the media being played, not the direction of time." and "Media controls for playback are always LTR." / "Do not mirror media playback or progress bars. The direction of these elements represents the direction of the tape, not the direction of time."
- "While the linear representation of time is mirrored in RTL, the circular direction of time is not. Clocks still turn clockwise for RTL languages."
- Not mirrored: "Numbers, such as the clock and phone numbers"; "Charts and graphs".

**Apple Human Interface Guidelines**, "Right to left" (read from https://developer.apple.com/tutorials/data/design/human-interface-guidelines/right-to-left.json, the data file behind https://developer.apple.com/design/human-interface-guidelines/right-to-left):

- "Flip controls that show progress from one value to another. Because people tend to view forward progress as moving in the same direction as the language they read, it makes sense to flip controls like sliders and progress indicators in the RTL context."
- "Reverse the order of numerals that show progress or a counting direction; never flip the numerals themselves."
- "Don't reverse the order of numerals in a specific number."
- "In general, avoid flipping interface icons that depict real-world objects… clocks work the same everywhere, so a traditional clock interface icon needs to look the same regardless of language direction."
- "Avoid flipping images like photographs, illustrations, and general artwork."
- Apple gives no media-player exception in this page.

**Other evidence** (search-engine summaries only, not opened — treat as anecdote): a W3C i18n thread (2022) asks whether a video time bar should be RTL in an RTL UI and leaves it open; a SIL Scripture App Builder forum post says Arabic-speaking users expect playback controls and progress bar "to look the same as they would in a left-to-right language"; an SMPlayer bug (2013) argues the reversed bar is correct; an Android TV app (UrTV) merged a change to make the seek bar run right-to-left in RTL. No controlled study of Arabic users was found. How YouTube, Netflix, Shahid or Anghami draw their seek bars in Arabic was **not verified** (no device or screenshots available here).

### 5.2 Reading of the evidence

The two platform guides agree on the general rule (time and progress run right-to-left in an Arabic interface) and Material adds one exception (media transport), justified by the physical tape. Our timeline is not a recording being played back: it is a diagram of events over time with a target row and an actual row — Material's "illustrated sequence of events" — and it sits inside a mirrored UI under Arabic labels. The contrary pull is habit: every video scrubber an Arabic phone user touches daily may well be LTR.

### 5.3 Recommendation

1. **Default: the event timeline runs right-to-left in the Arabic UI** (time zero at the right edge, later events to the left), and left-to-right in the English UI. This follows both guides' main rule and the direction of the Arabic captions around it.
2. Make direction unmistakable instead of relying on convention: a "٠" origin tick and a small arrowhead at the growing end; the "now" cursor leaves a filled trail behind it.
3. Speed/transport cluster (pause, 1×–100×, skip-to-next-event): keep the play triangle un-mirrored (Material: media buttons always LTR; a play glyph is a universal mark in Apple's sense) but place "skip to next event" on the side toward which time grows.
4. **Never mirror the machine, the manuscript image, clock dials or rotation directions** (both guides; round 1 rule).
5. A one-line setting «اتجاه الخط الزمني» (right-to-left / left-to-right), because the evidence is guidelines, not user data. Decide the default finally with a five-person hallway test in Arabic: show a static timeline with no arrow and ask "which event happened first?" — if more than one of five reads it backwards, flip the default.
6. The notebook's plots (level vs. time) are **charts**: Material lists charts among things not mirrored, Apple does not address them. Recommendation: keep the x-axis direction the same as the timeline's in the same locale, so the two never disagree on screen, and label the axis origin. Record this as our deviation from Material.

### 5.4 Digits

CLDR, read from the repository (`common/main/ar.xml`, `ar_SA.xml`, `ar_AE.xml` at release tags):

| CLDR release | `ar` default | `ar_SA` | `ar_AE` |
|---|---|---|---|
| 41, 42 | `arab` | `arab` (explicit) | `latn` (explicit) |
| 44, 45 | `arab` | inherits (`↑↑↑`) → `arab` | `latn` |
| 46, 47, 48, 49, and `main` (v50 in development) | inherits (`↑↑↑`) → root `latn`; `alt="latn"` also listed | **`arab` (explicit)** | inherits → `latn` |

So the change in recent versions (CLDR 46) was to the *generic* `ar` locale, whose default became Western digits; **`ar-SA` has stayed Arabic-Indic (`arab`) throughout**, as have `ar_EG`, `ar_KW`, `ar_QA`, `ar_BH`, `ar_OM` on `main`; `ar_AE` is Western. Confirmed at runtime in this environment (Node, ICU 78.3 / CLDR 48.0): `new Intl.NumberFormat('ar-SA').format(1234.5)` → `١٬٢٣٤٫٥` (`arab`); `'ar'` → `1,234.5` (`latn`); `'ar-AE'` → `latn`; `'ar-EG'`, `'ar-KW'` → `arab`.

Apple HIG: "Arabic text might use either Western or Eastern Arabic numerals. The use of Western and Eastern Arabic numerals varies among countries and regions and even among areas within the same country or region." … "If your app covers mathematical concepts or other number-centric topics, it's a good idea to identify the appropriate way to display such information in each locale you support."

What actual Saudi/Gulf apps do (banking, government, delivery) was **not verified** here; the common observation that many use Western digits is anecdotal.

Recommendation:

1. Do not rely on the device locale or on bare `'ar'`: the result differs by ICU version (before/after CLDR 46) and by region. Format every number through one function that passes an explicit `numberingSystem`.
2. **Default for the Arabic UI: Arabic-Indic digits (٠١٢٣…)**, matching CLDR `ar-SA` and the manuscript voice, with the Arabic decimal separator «٫»; **a setting to switch to Western digits (0123…)**, remembered locally. First-run default may follow `navigator.language`: `ar-AE`, `ar-MA`, `ar-DZ`, `ar-TN` → Western; otherwise Arabic-Indic.
3. Never mix systems on one screen; instruments, timeline ticks, notebook and codex all go through the same formatter. Digits inside a number keep their order in RTL (Apple, Material).
4. This is a number-centric game: test that tabular Arabic-Indic digits exist in the UI font at the instrument sizes (Noto Naskh Arabic has them; check `tnum`).

---

## 6. Audio and font licences — double-check

### 6.1 Freesound

- Licence choices, from https://freesound.org/help/faq/ : "freesound lets the user select one of three licenses for their sounds" — CC0, Attribution, Attribution NonCommercial; "for the 'zero' license you can do pretty much what you want with the sound"; "You could even sell the sound, ... but you can't claim you are the author!"; "Some sounds you cannot use commercially, and many of the sounds you need to credit the author."
- Terms of use, from https://freesound.org/help/tos_web/ : rights are granted "in accordance with the Creative Commons license/s indicated by the User"; "the User warrants to UPF (as operator of Freesound) that he/she has all necessary rights in the sound and metadata to grant such license to UPF and the public"; "We don't warrant that all the data on the site is correct." FAQ: "there might be cases where the users of our site are (un)knowingly uploading illegal content."
- CC0 itself, from https://creativecommons.org/publicdomain/zero/1.0/ (deed; legal code at `/legalcode`): "The person who associated a work with this deed has dedicated the work to the public domain by waiving all of his or her rights to the work worldwide under copyright law, including all related and neighboring rights, to the extent allowed by law." "You can copy, modify, distribute and perform the work, even for commercial purposes, all without asking permission." "…makes no warranties about the work".
- Conclusion (unchanged from round 1, now with the wording): a CC0 Freesound file may be bundled and modified without attribution, but the dedication is only as good as the uploader's ownership, which Freesound does not vouch for. Per file, record: sound ID, URL, uploader, licence shown **on the day of download** (uploaders can change the licence later; CC0 is irrevocable for copies already obtained), a screenshot or saved HTML of the sound page, and prefer uploaders' own field recordings. Procedural synthesis remains the only zero-provenance-risk route.

### 6.2 Fonts (SIL OFL 1.1) — bundling and subsetting

OFL.txt read from the official repositories:

| Font | OFL.txt copyright line (verbatim) | Reserved Font Name | Source |
|---|---|---|---|
| Amiri | "Copyright 2010-2022 The Amiri Project Authors (https://github.com/aliftype/amiri)." | **None declared** | `raw.githubusercontent.com/aliftype/amiri/main/OFL.txt`; identical in `google/fonts/main/ofl/amiri/OFL.txt` |
| Noto Naskh Arabic | "Copyright 2022 The Noto Project Authors (https://github.com/notofonts/arabic)" | **None declared** | `notofonts/arabic/main/OFL.txt`; identical in `google/fonts/main/ofl/notonaskharabic/OFL.txt` |
| Reem Kufi | "Copyright 2015-2022 The Reem Kufi Project Authors (https://github.com/aliftype/reem-kufi), with Reserved Font Name "Josefin Sans"." | **"Josefin Sans"** (the Latin donor's name — not "Reem Kufi") | `aliftype/reem-kufi/main/OFL.txt`; identical in `google/fonts/main/ofl/reemkufi/OFL.txt` |

Licence text (from the Amiri OFL.txt; the body is the standard OFL 1.1):

- Grant: "Permission is hereby granted, free of charge, to any person obtaining a copy of the Font Software, to use, study, copy, merge, embed, modify, redistribute, and sell modified and unmodified copies of the Font Software, subject to the following conditions:"
- Bundling: "2) Original or Modified Versions of the Font Software may be bundled, redistributed and/or sold with any software, provided that each copy contains the above copyright notice and this license. These can be included either as stand-alone text files, human-readable headers or in the appropriate machine-readable metadata fields within text or binary files as long as those fields can be easily viewed by the user."
- Names: "3) No Modified Version of the Font Software may use the Reserved Font Name(s) unless explicit written permission is granted by the corresponding Copyright Holder. This restriction only applies to the primary font name as presented to the users."
- Definition: ""Modified Version" refers to any derivative made by adding to, deleting, or substituting -- in part or in whole -- any of the components of the Original Version, by changing formats or by porting the Font Software to a new environment."
- Licence stays: "5) The Font Software, modified or unmodified, in part or in whole, must be distributed entirely under this license… The requirement for fonts to remain under this license does not apply to any document created using the Font Software."
- Not sold alone: "1) Neither the Font Software nor any of its individual components, in Original or Modified Versions, may be sold by itself."

Conclusions:

1. **Bundling** all three in a free web app and APK is expressly permitted (condition 2), provided the copyright notice and the OFL text travel with each copy. Ship `licenses/Amiri-OFL.txt`, `NotoNaskhArabic-OFL.txt`, `ReemKufi-OFL.txt`, list them on the in-game licences screen, and keep the name-table copyright/licence fields when subsetting (pyftsubset keeps name IDs 0, 13, 14 unless told to drop them — check with `--name-IDs='*'`).
2. **Subsetting and WOFF2 conversion** make a "Modified Version" by the licence's own definition ("deleting… components", "changing formats"). That is permitted; the only consequence is condition 3, which bites only when a Reserved Font Name is declared.
   - Amiri and Noto Naskh Arabic declare none → subset freely and keep the family names.
   - Reem Kufi reserves "Josefin Sans" only → a subset may keep the name "Reem Kufi"; it must not be called "Josefin Sans" (it never would be).
3. The game's own code and art are not affected by the OFL ("does not apply to any document created using the Font Software"); the font files themselves stay OFL and must not be relicensed under the repository's licence — say so in the README.
4. Do not use the designers' names to promote the game (condition 4).

