# C — Game design research for «الجزري» (round 1)

Scope: lessons from the best engineering/physics puzzle games, then answers to the nine design questions for a tune-and-connect puzzle game built on al-Jazari's machines (phone + web, Arabic-first, deterministic physics, no time pressure).

**How to read the evidence.** Every claim is tagged:

- **[S n]** — read in a source this session (numbered in the Sources list).
- **[snippet n]** — seen only as a search-result excerpt; the page itself was not opened or refused the fetch. Treat as probable, not confirmed.
- **[K]** — my own knowledge of the game, not checked against a source this session. Verify before quoting it anywhere public.
- **[R]** — my recommendation or reasoning, not a finding.

Things I could not get: the GDC talk videos themselves (Barth's "Open-Ended Puzzle Design at Zachtronics", Blow's talks, the Cut the Rope / Trainyard level-design session, Ken Wong's talks) were only reachable as abstracts; the Red Bull Poly Bridge interview, the O'Reilly Where's My Water chapter and the Game Maker's Toolkit transcripts refused the fetch. I found no usable design source for Bridge Constructor, Besiege (beyond reviews), KOHCTPYKTOP or Contraption Maker, so those entries are mostly [K].

---

## Part 1 — What each reference game teaches

### Zachtronics (SpaceChem, Infinifactory, Opus Magnum)

What makes it excellent

- **Tools and challenges are designed separately.** Barth: "The tools and the challenges are specifically designed separately so you can apply the tools in any number of ways." [S2] The designers often ship puzzles they have not solved, or not solved optimally [S4]. Barth's SpaceChem postmortem calls open-ended puzzles "unquestionably the biggest thing we did right"; players felt ownership of their solutions [S1].
- **Histograms instead of leaderboards.** They avoid cheating and discouragement; SpaceChem used three competing metrics (cycles, symbols, reactors), so there is no single best answer, and most players found their first solution weak and replayed to improve it [S1]. Opus Magnum uses cost, cycles and area, with no cap on cost, part count or space in most puzzles [S5].
- **The solution is a watchable object.** SpaceChem found screenshots of solutions hard to follow and moved to recorded video [S1]. Opus Magnum exports seamlessly looping GIFs that need little context; Barth called them "the closest thing to our elevator pitch" and did essentially no other marketing [S2][S5]. He also passed his GIF encoder to the Poly Bridge developer [snippet 13].
- **Early-access surveys.** Infinifactory asked players to rate difficulty and enjoyment after every puzzle and used the answers to tune the final set [snippet 6].

Failure modes

- **Tutorial.** Barth calls SpaceChem's tutorial "awful, unusable". Specific faults: the goal ("inputs to outputs") was unclear; the first level needed five components at once; too many rules appeared too fast; players formed wrong beliefs (that red waldos only work on top); and too much text, which he reads as a sign the design itself needed changing [S1][S3]. Half of players got stuck and nobody had playtested enough to see it [S3].
- **Difficulty and gating.** "An oppressive 40+ hour difficulty curve that only 2 percent of players reach the end of"; story was locked behind puzzles, so most never saw the ending. His fix: put the hardest content after the story ends [S1]. He never beat his own last level [S3].
- **Theme as a barrier.** People said "but I'm not good at chemistry" [S1]. The equivalent risk for us is "I'm not good at physics" — the manuscript/craft framing should lead, not the physics.
- **Metrics blind spot.** Data uploaded only at game start missed everyone who quit in the tutorial [S1].
- The *Zach-Like* book is about 90% design sketches and 10% text [snippet 7]: a design archive, not a theory book. Useful as a model for our "manuscript page" unlocks, not as a source of rules.

### The Incredible Machine / Contraption Maker

- Each puzzle gives a goal, a partial machine of fixed parts and a tray of loose parts [S8]. This is the closest precedent to our "repair" framing.
- Puzzles run as a real simulation, not a scripted answer, so many have several solutions, some the designers never anticipated [S8].
- The first puzzle is trivial; difficulty rises steadily, modelled on Lemmings (Kevin Ryan confirmed the influence) [S8].
- The sandbox was a late, cheap addition: the team noticed their own puzzle editor was nearly shippable [S8]. Lesson: build the level editor as the sandbox from day one.
- Failure modes [K]: pixel-hunting for exact placement, red-herring parts in the tray, and no explanation of why a run failed — the player watches a ball miss and guesses.

### Poly Bridge, Bridge Constructor, World of Goo, Besiege

- Poly Bridge: budget as the optimisation metric, a stress overlay that colours members as they approach failure, and GIF replays [K]; the GIF feature came directly from Zach Barth's urging and code [snippet 13]. Community sandbox and shared campaigns drove much of its success [snippet 13].
- Bridge Constructor: simpler, mobile-first version of the same idea; stress colouring is its main diagnostic [K]. No design source found.
- World of Goo: 48 levels in four chapters [snippet 14]; each level introduces one goo type or one idea, with a diegetic sign-painter giving one-line hints and a limited "time bug" undo [K]. The makers "chose work by asking what was fun" rather than writing design documents [snippet 14].
- Besiege: reviewers say "the best and funniest way of learning in Besiege is through failure" [snippet 15]. Failure is a spectacle, not a punishment.
- Shared failure mode [K]: when physics has any jitter, a marginal design passes one run and fails the next, and the player stops trusting the simulation. Our determinism removes this, provided the same design gives the same result on every device (fixed timestep, no dependence on frame rate).

### The Witness, and Jonathan Blow's talks

- Rules are taught only through puzzles; clusters of panels introduce a single rule; the opening area is the tutorial and took considerable iteration to be clear without words [S9].
- Blow: explaining an idea immediately "kills epiphany and related things like the joy of discovery". His intended player is "inquisitive and likes to be treated as an intelligent person". Puzzles should be "as simple as they can be" [S9].
- A good puzzle "knows what it's about", is as simple as possible and has no decoys; "a bad puzzle is afraid that you won't like it" [S10].
- Design method: build a situation, look for the truth inside it, and make puzzles that show that truth; pursue completeness (test every object against a mechanic); surprise is information [S11].
- The open island lets a stuck player walk away and return [S9].
- Failure modes: critics said there was "too much going on" to give feedback on errors, and that the lack of guidance makes some players bounce off entirely [S9]. Motion sickness needed a post-launch patch [S9]. Some puzzle families rely on colour or sound and exclude colour-blind and deaf players [K].

Application: our "truths" are physical laws (drain time depends on hole area; a siphon empties once primed; a float valve holds a level). Each level should exist to show one of them, and a panel sequence of three or four tiny stages can teach it with no text.

### Kerbal Space Program

- "Failure is fun" is the stated identity of the game [snippet 16]; a CMU/ETC paper notes that failure provides a useful context for learning in KSP [snippet 17].
- The manoeuvre-node tool shows the predicted orbit before you commit, so players learn orbital mechanics by experimenting with a prediction, not by formula [snippet 17].
- Failure mode [K]: for years the stock game had no delta-v readout, so players either guessed or installed mods (Kerbal Engineer). The lesson is the strongest one in this report: **if the game hides the one number the player needs, tuning becomes guessing.**

### Baba Is You

- Areas are organised by the word they introduce; harder uses of that word sit in the same area, marked "extra" to steer new players away [S12].
- Levels were cut when the intended idea could be bypassed, or when the setup needed "too many supporting rules"; levels "very easily become overwhelming as the number of initially-active rules increases" [S12].
- "Variant" levels reuse a layout and disable the trick that worked last time [S12] — a cheap way to get a second lesson from one machine.
- Teikari: a single designer "very easily becomes blind to the difficulty" [snippet 18]; numbering levels fights against "come back later" [S12].

### Mini Metro, Monument Valley

- Mini Metro: self-imposed constraints ("no hand-built levels", "nothing art-heavy"); a subject you understand from one screenshot; procedural audio driven by game events, which won the IGF audio award; a free web build drove awareness [S13]. Failure mode: starting mobile before the core was finished delayed both versions, and a UI redesign grew into a full graphical overhaul [S13].
- Monument Valley: the team treated the game as a user experience, traded hard puzzles for a short journey, and held that every screen should be a piece of art [S14]. One principle was "a game that anyone could engage with" [snippet 19]. Failure mode [K]: criticised as too short and too easy — acceptable for them, not for our stated quality bar, so we borrow the polish and not the difficulty.

### Human Resource Machine

- A whole computer disguised as an office; design decisions were judged by whether they made the machine "simpler / more intuitive for players" [S15].
- Boss instructions were heavily playtested for brevity and consistent vocabulary, even though players click through them [S15].
- Each level has two optional optimisation targets, size and speed, which often conflict [K].
- Failure mode [K]: a sharp difficulty wall in the last third, and no debugging aid beyond stepping.

### Cut the Rope, Where's My Water

- Where's My Water began as a prototype of diverting flowing water with a finger [snippet 20]; the finger acts directly on the world.
- Cut the Rope: level design was "the core of the game"; the team worried about the split between players chasing three stars and players who get frustrated, and wanted nobody to replay a level "a hundred times" [snippet 21].
- Both use three optional pickups as a second difficulty layer on the same level [K].
- Failure mode [K]: particle water is approximate and timing-dependent; fine for a casual game, wrong for us. Our water should be a level in a vessel with a flow rate, drawn clearly, not a particle soup.

### Factorio and other debugging-heavy games

- Blueprint strings: a version byte, then base64 of zlib-compressed JSON [S16]. This is the proven server-free sharing format.
- Debug overlays (for example showing circuit network numbers) exist but are hidden in a debug menu, and the community wrote mods to inspect signals [snippet 22]. Lesson: inspection tools belong in the main UI.
- KOHCTPYKTOP: the puzzle is verified against a target waveform shown on a scope, and the player sees their output trace under the target trace [K]. This is the exact model for our timing chart.
- Plasma: praised as a toybox for the technically minded, criticised for a steep learning curve [snippet 23]. A sandbox without a teaching campaign reaches only people who already know the subject.

### Historical-machine, clockwork and tactile games

- The Room: chosen specifically to use touch well; the tactile feel comes from "the marriage of physics to [the visuals]"; made for under £80,000 by narrowing the scene to one box [snippet 24]. Failure mode: a UX critique notes hidden affordances, where the only clue that a part turns is subtle ribbing [snippet 24].
- Assemble with Care: goal was to make a digital object feel physical; reviewers single out haptics when unscrewing a screw; the team recorded real sounds for each action; the lead designer wanted a "meditative head space" [snippet 25]. Failure mode [K]: almost no challenge.
- Machinarium: no words at all. Hints come in two tiers — a vague picture, then a full comic-page walkthrough that must be earned by a mini-game; reviewers were split on whether hints were too vague or too specific [snippet 26].
- **No existing game about al-Jazari's machines turned up.** The search found museum replicas, 1001 Inventions films and a LEGO rebuild only [snippet 27]. One search is weak evidence of absence; someone should check the App Store and Google Play in Arabic and Turkish before we claim to be first.

---

## Part 2 — Answers to the nine questions

### 1. Core loop: making tuning feel like discovery

The danger is that a slider plus a "run" button is a guessing game: try 4 mm, too fast; try 3 mm, too slow; try 3.5. That is bisection, not insight. KSP without a delta-v readout is the cautionary case; KOHCTPYKTOP's target-versus-actual trace is the model [K].

Recommended loop [R]:

1. **Read the commission.** One sentence and a target drawn on a chart: "the bowl must sink in one hour", shown as a marked band on a timeline.
2. **Measure before changing.** The player has instruments from the first level: a dipstick or level gauge on every vessel, a sand-glass stopwatch, later a flow meter and a balance. Running the unmodified machine once produces a first data point on the chart.
3. **Predict.** Before each run the game shows a prediction marker on the timeline, but only as good as the instruments the player has placed. With no gauge, there is no prediction. This is the manoeuvre-node idea [snippet 17]: reward measuring by replacing a guess with a forecast.
4. **Run, at any speed.** 1×, 10×, 100× and "skip to next event". An hour-long clock must be testable in a few seconds. Determinism makes this free.
5. **Compare.** The run draws its trace over the target. The error is shown as a number and a direction ("11 minutes early").
6. **Reason, then adjust.** A notebook keeps every run as a row (hole size, time). After two or three rows the notebook draws the points on a small plot, and the player can see the curve.

Teaching proportional reasoning [R]. For a straight-sided vessel draining through a hole, drain time = (vessel area ÷ hole area) × √(2 × starting height ÷ g), ignoring the discharge coefficient. So time is proportional to vessel area, inversely proportional to hole area (so to 1 ÷ diameter²), and proportional to the square root of the height. Three things follow:

- Offer the parameter the law is simple in. Let the player choose hole **area** in early levels (a set of drill bits labelled by area, 1, 2, 4, 8 units). Halving the area doubles the time and the player sees it in two runs. Introduce diameter later as a deliberate complication ("the drill is marked in diameter; area goes with its square").
- Make the first tuning levels solvable by exact proportion: target 60 minutes, first run 30 minutes with a 4-unit hole, so the answer is a 2-unit hole. The player who reasons gets it in one step; the player who guesses needs four.
- Award an optional mark for solving within N runs (for example three). This pays for thinking without punishing trial and error. Never limit runs outright.

Quantised or continuous? [R] Quantised, with meaning.

- Quantised steps make designs shareable, comparable and reproducible, keep the solution space enumerable (needed for local histograms, question 4), and stop the 3.4999 versus 3.5 hunt.
- Give the steps a craft reason: a set of drill bits, a set of weights, peg holes on a drum. This is also how a real workshop works.
- Use a coarse set early (5–8 values) and a finer set later. If a level needs precision the coarse set cannot give, that is a design prompt: add a second, smaller hole, or a trim weight — coarse and fine adjustment as a mechanic.
- Avoid continuous sliders entirely on phones (see question 6).

What must not happen: a parameter whose effect cannot be seen on any instrument; a target that only one exact value satisfies with no tolerance band; hidden discharge coefficients that make the simple law visibly wrong.

### 2. Teaching components without walls of text

Barth's rule: a tutorial is a trial-and-error experiment, so build "a narrowing hallway leading to one endpoint", not a wide hall with many ways to fail; aim for a player who never reads a word [S3]. Blow's rule: do not explain, or you kill the epiphany [S9].

A four-beat pattern for every new component [R]:

1. **See it work.** A tiny scene where the part is already installed and running. The player only presses run. (Barth's "show, don't tell", done with an AI demonstration in Ironclad Tactics [S3].)
2. **Place it, one slot.** The same scene with the part removed and a ghost outline where it goes. One part in the tray, one legal position.
3. **Tune it, one parameter.** The part is placed; one parameter is wrong; one instrument shows it.
4. **Use it in the machine.** The real level, where it combines with what the player already knows.

Beats 1–3 take under a minute each. They are The Witness's panel sequences [S9] translated to machines.

Supporting rules [R]:

- One new idea per level, and never more than three adjustable things on screen in the first third of the game (SpaceChem's five-at-once opening is the counter-example [S1]).
- Affordances drawn on the part: inlets and outlets are visibly different (a lip, a funnel); a pivot is a visible pin; anything adjustable has a brass collar. Do not rely on subtle texture (The Room's ribbing critique [snippet 24]).
- Text is limited to a one-line commission in a consistent vocabulary, playtested hard (HRM [S15]).
- Hints in two tiers like Machinarium [snippet 26], but free: first the relevant instrument pulses; second the manuscript page for this machine opens with the relevant region highlighted. The manuscript is the walkthrough, and it is authentic.
- Watch for wrong beliefs forming (SpaceChem's red-waldo misconception [S1]). Test with people who have never seen the machines and ask them to say the rule aloud.

Repair framing versus empty workbench, for machines whose true layout is known:

| | Repair a broken machine | Build on an empty workbench |
|---|---|---|
| Starting clarity | High: the goal and most of the layout are visible | Low: blank-page paralysis, the SpaceChem tutorial problem [S1] |
| Fidelity to al-Jazari | High: the player handles his actual design | Low unless parts are heavily restricted |
| Risk | Feels like a jigsaw with one answer; less ownership | Player builds something that works but is not the historical machine |
| Teaching | Excellent for one concept at a time | Poor for teaching, excellent for mastery |
| Precedent | The Incredible Machine's fixed parts plus tray [S8]; Assemble with Care [snippet 25] | Zachtronics [S2], Poly Bridge |
| Ownership of solution | Low to medium | High; Barth's "biggest thing we did right" [S1] |

Recommendation [R]: do not choose; sequence them per machine.

- **Restore** (campaign pass): the machine is present, with a missing, seized or mis-set subsystem. The player places a few parts and tunes. Everyone finishes this.
- **Commission** (optional second pass, unlocked on completion): the same components on a clear bench with a changed requirement the historical design does not meet as built — a two-hour interval, half the water, a smaller cistern. Now there are many answers, and the historical design is one reference point among them. This is Baba Is You's "variant level" idea [S12] and it puts the hard content after the story, as Barth wishes he had [S1].

The story reason writes itself: you are an apprentice restoring the machines from the book, then you receive new commissions from the court.

### 3. Showing why a machine failed

The Witness was criticised for having too much going on to give feedback on errors [S9]; The Incredible Machine gives none [K]. Because our simulation is deterministic, we can do far better. In priority order [R]:

1. **Event timeline (the main diagnostic).** A horizontal strip under the machine. Target events are hollow markers (bowl sinks at 60:00; ball drops; bird whistles). Actual events are filled markers as they happen. A miss is a visible gap between hollow and filled marker, labelled with the difference. An event that never happens leaves its hollow marker blinking. This is the KOHCTPYKTOP scope [K] adapted to discrete events.
2. **Scrub and rewind.** Drag along the timeline to any instant; the machine redraws at that moment. Tap an event marker to jump to it. Determinism means this is a replay of stored state or a quick re-simulation, with no approximation. This replaces "watch it fail again" with "go to the moment it went wrong".
3. **First divergence.** After a failed run, the camera goes to the first event that was late, early or missing and pauses there. One sentence at most, generated from the event: "the float reached the valve before the cistern was full".
4. **Level gauges and level-versus-time traces.** Every vessel has a gauge; tapping it pins a small trace of its level over time under the timeline, aligned to it. A curve that flattens early shows a starved inlet; a sawtooth shows a siphon cycling.
5. **Flow arrows.** Arrow size or dash speed proportional to flow rate along every pipe and jet. A pipe with no flow is drawn dry. Toggleable.
6. **Force arrows and balance indicators.** For floats, tipping buckets, levers and pulleys: weight down, buoyancy or tension up, and for a tipper the centre of mass relative to the pivot. Show only on the selected part, or the screen fills with arrows.
7. **Slow motion** for fast events (a bucket tipping, a ball release, a cam lifting a lever). Automatic at the first-divergence moment.
8. **Compare runs.** Ghost the previous run's trace under the current one, so the effect of the last change is visible.

Hard failure states (overflow, a dry cistern, a jammed linkage) should stop the run at the moment they occur with the offending part highlighted, as Opus Magnum stops on a collision [S5].

What to avoid: red "FAILED" screens with a retry button and no information; a score that drops without saying why; diagnostics hidden in a menu (Factorio's debug options [snippet 22]).

### 4. Keeping the solution space open when history has one design

The tension: Zachtronics' quality comes from separating tools from challenges so there are many answers [S2], but each of our machines has a canonical layout.

Ways to open the space without falsifying history [R]:

- **The topology is historical; the numbers are the player's.** Al-Jazari gives layout and proportions; vessel sizes, hole sizes, weights, float sizes and peg positions form a large space with many working combinations. A big cistern with a big hole and a small cistern with a small hole both give an hour.
- **Conflicting metrics, three per level**, as in SpaceChem and Opus Magnum [S1][S5]. Candidates: **accuracy** (worst timing error over a full day), **water used** per cycle, **parts** or brass cost, and for later machines **endurance** (cycles before refilling). These genuinely conflict: constant-head regulation improves accuracy and costs parts and water.
- **Commission variants** (question 2): requirements the canonical design does not meet.
- **Al-Jazari's own design as a marker on each metric.** "The master's design: 7 parts, ±2 minutes, 40 litres." Beating him on one axis is a real boast; matching him on all three is the "faithful restoration" mark. This turns the canonical design from the only answer into the reference answer. (The actual figures must come from the history and physics researchers; these are placeholders.)
- **Accept unintended solutions.** The Incredible Machine and Baba Is You both found that simulation produces answers the designer did not plan [S8][S12]. Keep them unless they skip the level's one idea, in which case remove the part that allows it — do not add special-case rules.

Histograms without a server [R], in order of value:

1. **Precomputed distributions of the whole solution space.** With quantised parameters and a deterministic simulation, a build-time script can enumerate or sample every valid design for a level and store a histogram per metric (a few dozen bucket counts, tiny). The player sees where their design falls among all working designs. This is honest, needs no network, and the label must say what it is: "among all designs that work", not "among players".
2. **Reference markers** on that histogram: al-Jazari's design, the best known, the cheapest known.
3. **Personal history**: every solved design the player has kept, plotted on the same axes.
4. **Friends by code**: importing a friend's design code (question 7) adds their marker to your histogram, verified by re-running it locally. Since the simulation is deterministic, a shared design proves its own score, so cheating is impossible without any server.
5. Later, optionally, ship an updated static histogram file with app updates if real player data is ever collected.

Why histograms and not ranks: they avoid cheating and discouragement, and three metrics mean nobody is simply "worst" [S1].

### 5. Difficulty curve and campaign order

Principles carried over: one new idea per machine [S9][S12]; first level trivial [S8]; the hardest content is optional and comes after the ending [S1]; players can leave a stuck level and go elsewhere [S9]; someone other than the designer must judge difficulty [snippet 18][S3]; survey difficulty and enjoyment per level during testing [snippet 6].

The machine list below is my proposal from general knowledge of the *Book of Knowledge of Ingenious Mechanical Devices* [K]. **Which devices exist, how they actually work and which can be simulated must be confirmed by the history and physics researchers**; treat names as placeholders for the idea each teaches.

**Structure A — "The Book" (linear, seven machines, each with micro-levels)**

| # | Machine | The one new idea | Tuned | Diagnostic introduced |
|---|---|---|---|---|
| 1 | Outflow vessel (a jar with a hole) | Drain time goes with 1 ÷ hole area | Hole area | Level gauge, stopwatch, timeline |
| 2 | Sinking-bowl timer | Inflow, not outflow: a floating pierced bowl fills and sinks; weight sets the start | Hole area, bowl weight | Notebook plot |
| 3 | Constant-head regulator (float valve feeding a small chamber) | Flow slows as the level drops, unless feedback holds the level | Float size, valve seat | Level-versus-time trace |
| 4 | Siphon basin (hand-washing or flushing device) | Thresholds: nothing happens, then everything empties at once | Siphon crest height, tube bore | Flow arrows |
| 5 | Tipping bucket and linkage | Water becomes motion: a threshold turned into a mechanical event, which resets itself | Bucket pivot position, counterweight | Force arrows, slow motion |
| 6 | Pegged drum (musical automaton) | Programming: pegs on a rotating drum decide what happens when | Peg positions, drum speed via gearing | Target-versus-actual event rows |
| 7 | Elephant Clock | Integration: bowl timer triggers a ball drop, which triggers figures and resets the bowl — a closed cycle | Everything, in subsystems | All of them |
| Epilogue | Reciprocating pump | Power: turning rotation into back-and-forth motion and lifting water | Crank radius, gearing, valve timing | Flow per turn |

Each machine has three or four micro-levels (see, place, tune, use), so roughly 25–30 short levels plus seven Commission variants. Strengths: clear arc, every idea in the Elephant Clock has been met alone first, easy to explain. Weaknesses: a player stuck on machine 4 is stuck for good; numbering discourages "come back later" [S12]; the pump is an appendix.

**Structure B — "The Workshop" (three benches that converge)**

A hub screen showing the workshop. Three short tracks are open from the start after a shared two-level opening (the outflow vessel):

- **Time bench:** sinking bowl → constant-head regulator → a simple hour-marking clock.
- **Trigger bench:** siphon basin → tipping bucket → ball-release mechanism.
- **Motion bench:** pulleys and counterweights → gears → pegged drum.

Completing all three opens the **Elephant Clock**, which is assembled from one subsystem per bench, so the finale literally consists of the player's three strands. The **pump** then opens a short fourth bench (crank, valves, suction) as the post-ending mastery content, alongside the Commission variants and the sandbox.

Strengths: a stuck player always has two other places to go (The Witness's island [S9]; Baba's areas [S12]); each bench is a clean ladder; the finale has a structural payoff. Weaknesses: more levels to build (about 10 machines' worth); ordering between benches cannot be assumed, so each bench must teach its own prerequisites; harder to pace the story.

Recommendation [R]: Structure B if the team can afford about ten devices; otherwise Structure A with one change — unlock machine N+1 when machine N's Restore is done, and also allow skipping one machine at a time, so nobody is hard-blocked.

In both, the Elephant Clock is the ending of the story and the pump and Commissions are what comes after it.

### 6. Touch UX on a phone

Baseline numbers: 44 × 44 pt (Apple), 48 × 48 dp with 8 dp spacing (Material); the visible part can be smaller than its touch area [snippet 28]. SpaceChem's iPad port needed its main work in the touch UI [S1]; Mini Metro lost a year by starting mobile early and then redesigning the interface [S13]. Design for the phone first.

Recommendations [R]:

- **Orientation.** Pick one per machine by its shape, or commit to portrait with the machine above and the tray, timeline and controls below (thumb zone). Tall machines (clocks, towers) suit portrait. Supporting free rotation doubles layout work.
- **Slots first, free placement later.** In Restore levels parts snap to ghosted sockets — no precision needed. Free grid placement appears only in Commission and sandbox, on a coarse grid.
- **Finger occlusion.** While dragging, lift the part above the fingertip and show a snap preview at the target; confirm on release. Offer tap-part-then-tap-slot as an equal alternative (also an accessibility need: no drag required).
- **Pipes and linkages.** Tap outlet, then tap inlet; the game routes the pipe automatically. Do not ask the player to draw pipe paths on a phone. Valid targets light up when a port is selected. Where pipe height matters physically (a siphon crest), expose that one height as a parameter, not as free routing.
- **Tuning controls.** Steppers and a detented wheel or a row of labelled chips (the drill-bit set), never a thin continuous slider: sliders under a thumb are imprecise and hide the value. Show the value large, next to the part, and show the previous value ghosted.
- **Zoom.** Pinch and two-finger pan, plus double-tap a subsystem to frame it and a "fit all" button. On the Elephant Clock the player works in framed subsystems, and the timeline stays visible at every zoom.
- **Undo.** Unlimited undo and redo for every placement and parameter change, as visible buttons. Plus named snapshots ("keep this design") so experiments are safe. Never a shake gesture.
- **Run controls.** Always visible: run/pause, speed, reset, and the scrubbing timeline.
- **Autosave** every change; the game will be interrupted constantly on a phone.
- **Haptics and sound per action**: a click on each detent and each snap (Assemble with Care's most-praised detail [snippet 25]).

Common pitfalls: touch targets on small parts (pegs on a drum need a zoomed editing view); pan and drag-part fighting over the same one-finger gesture (use one finger on empty space to pan, on a part to move it, and require a short hold to pick a part up in dense areas); hover-only information from the web build; tiny text on gauges; modal dialogs for every parameter.

### 7. Sandbox and sharing without a server

Sandbox [R]:

- Ship the level editor as the sandbox (The Incredible Machine's cheap late win [S8]). All unlocked components, free placement, all instruments.
- Unlock components by campaign progress so the sandbox does not spoil later lessons, and so it is never the first thing a new player meets (Plasma's steep-curve problem [snippet 23]).
- Let players set their own target events on the timeline. A sandbox design with a target is a shareable puzzle.
- Include al-Jazari's machines that did not make the campaign as loadable examples.

Sharing format [R], following Factorio's blueprint string (version byte, then base64 of zlib-compressed JSON [S16]):

- **Payload:** a compact binary or minimal JSON list of parts (type id, grid position, orientation, quantised parameter indices) and connections. Because parameters are quantised and positions are on a grid, a 30-part machine is on the order of 200–400 bytes before compression. (Estimate; measure on real designs.)
- **Envelope:** one version character, then the compressed bytes in base64url (letters, digits, `-`, `_`), then a short checksum. The version character lets old codes load after the format changes.
- **Compression:** deflate via the browser's built-in `CompressionStream`, or a small library such as lz-string, whose `compressToEncodedURIComponent` produces URL-safe output directly [K].
- **URL:** put the code in the fragment (`…/#d=…`). The fragment is never sent to a server, works on static hosting and offline, and survives messaging apps better than long query strings.
- **QR:** the largest QR code holds 2,953 bytes at the lowest error-correction level, but such codes are too dense to scan from a phone screen [snippet 29]. Aim for payloads under roughly 500 characters so the code stays a comfortable size (my estimate; test scanning phone-to-phone at arm's length). Encode the full URL so any camera app opens the game with the design loaded.
- **File:** also allow export and import as a small text file through the system share sheet, for designs too large for a QR.
- **Trust:** an imported design is re-simulated locally, so its claimed metrics cannot be faked. Validate strictly on import (unknown part ids, out-of-range values, part-count cap) so a malformed code cannot crash or hang the game.
- **The shareable picture.** Opus Magnum's loop GIF was its entire marketing [S2][S5]. Export a short looping clip (video or animated image) of one full machine cycle with the design's QR code in the corner. A water clock that resets itself is a naturally seamless loop. On mobile, sharing a video through the system sheet is more practical than a GIF.

### 8. Accessibility and Arabic/RTL conventions

Accessibility [R], against the Game Accessibility Guidelines' basics (readable default text size, high contrast, no information by colour alone) [snippet 30]:

- **Colour.** Never colour alone: water level is a shape, pipe states differ by dash pattern, target and actual markers differ by hollow versus filled, each trace has a distinct line style and a label on the line. Build the palette from a colour-blind-safe set such as Okabe–Ito (orange #E69F00, sky blue #56B4E9, bluish green #009E73, and so on) [snippet 30], check it in a colour-vision simulator, and watch the manuscript palette: red against green and gold against ochre are the likely traps.
- **Contrast.** 4.5:1 for normal text, 3:1 for large text [snippet 30], including text over parchment textures.
- **Text size.** Arabic needs to be larger than Latin at the same nominal size to be equally legible, and needs more line height for marks above and below [K]. Provide a text-size setting and respect the system setting. Avoid decorative calligraphic faces for UI and numbers; keep them for titles.
- **Reduced motion.** Honour the system "reduce motion" setting: no camera sweeps, parallax or screen shake; the payoff uses a cross-fade. The Witness needed a patch for motion sickness [S9].
- **Motor.** Tap-tap alternative to every drag; no timed input anywhere; no multi-finger gesture without a button equivalent; large targets.
- **Hearing.** Every audio cue (a whistle, a chime marking the hour) has a visible event marker on the timeline.
- **Cognitive.** No time pressure (already a premise); the notebook remembers runs so the player does not have to; the commission stays visible.

RTL conventions. Sources agree on most points and disagree on one [S17][S18]:

| Element | Mirror in Arabic? | Basis |
|---|---|---|
| Overall layout, navigation order, back button, text alignment | Yes | [S17][S18] |
| Directional arrows meaning next/previous | Yes | [S17][S18] |
| Step indicators, level-select progression | Yes (runs right to left) | [S17][S18] |
| Sliders, steppers, toggles | Yes (minus toward the right-hand start... i.e. value grows toward the left) | [S18]; see caution below |
| Play / pause / fast-forward icons and a media scrub bar | No | [S17][S18] |
| Charts and graphs | No | [S17][S18] |
| Clocks, anything that turns clockwise | No | [S17] |
| Checkmarks, non-directional icons, photos and illustrations | No | [S17][S18] |
| Digits inside a number | Never reordered; a number reads left to right even in Arabic text | [S17] |
| **The machine itself** | **No** | [R] |

Points specific to this game [R]:

- **Never mirror the machine or the manuscript.** They are illustrations of physical objects (the guidelines' "images are not mirrored" [S18]) and mirroring would reverse gear rotation, screw handedness and the manuscript's own composition. Water flows where al-Jazari drew it.
- **Timeline direction is a real decision, not a default.** Material says time-based UI generally mirrors but media progress bars and charts do not [S17]; Wikimedia says timelines within a player do not [S18]. Our timeline is both a scrub bar and a chart. I recommend left-to-right time, because (a) both guidelines exempt scrub bars and charts, (b) Arabic users see left-to-right scrub bars in every video app, and (c) the level traces under the timeline are charts and must share its axis. But an Arabic-first game is exactly where a right-to-left timeline could feel more native, so prototype both and test with Arabic readers. Whatever is chosen, timeline, traces, notebook plot and exported clip must all agree.
- **Tuning steppers.** A mirrored slider whose value grows leftward next to an unmirrored chart whose axis grows rightward is confusing. Prefer vertical steppers or wheels (up is more) for physical quantities, which sidesteps the question.
- **Rotation.** "Clockwise" is not mirrored; drum and gear direction controls keep physical meaning.

Numerals:

- Usage is split. Eastern Arabic digits (٠١٢٣٤٥٦٧٨٩) are the default in Egypt, the Gulf and the Levant; the Maghreb uses Western digits; Western digits are gaining everywhere in digital contexts; Unicode locale data defaults Egypt and Saudi Arabia to native digits and Morocco and Algeria to Western [snippet 31]. Engines default inconsistently and users ask to change it [snippet 31].
- Recommendation [R]: default from the device locale (Eastern Arabic for most Arabic locales, Western for Maghreb locales), with a clearly visible setting. Eastern Arabic digits also match the manuscript. Use one system everywhere at once — gauges, timeline, notebook, share screens.
- Use the Arabic decimal separator (٫) and percent sign (٪) with Eastern digits; keep numbers and units together with direction isolation so "٦٠ دقيقة" and "3.5 mm" never scramble; choose a font with tabular (fixed-width) digits in both sets so counting timers do not jitter.
- Share codes stay in Latin base64url regardless of language; display them in a left-to-right isolated field and prefer QR so nobody types them.
- Units: decide whether to use historical units (the manuscript's own measures) as flavour with metric alongside. Quantised "units" for hole area avoid the issue in early levels.

### 9. Making "it works!" land

What the references do: Opus Magnum ends each puzzle with a machine that loops forever and can be exported [S5]; Mini Metro's sound is generated by the game's own events [S13]; Monument Valley treats every screen as a picture worth keeping [S14]; Assemble with Care records a real sound for every physical action [snippet 25]; The Room's satisfaction comes from physics married to visuals [snippet 24].

Recommended sequence [R]:

1. **Suspense on the timeline.** In the final seconds before the target event, speed drops to real time automatically. The player watches the filled marker approach the hollow one.
2. **The event itself is the fanfare.** The bowl sinks, the ball drops, the bird whistles, the mahout strikes — the machine's own sound, not a jingle. No "LEVEL COMPLETE" banner over it.
3. **The UI gets out of the way.** Tray, gauges and controls fade; the camera pulls back to show the whole machine (a cross-fade under reduced motion).
4. **It keeps running on its own.** The machine completes a second cycle untouched. This is the proof and the emotional point: the player built something that no longer needs them. Let them watch as long as they like; nothing advances until they tap.
5. **Sound builds from the machine.** Each subsystem contributes a layer (drip, tick, chime); a quiet musical bed joins on the second cycle. In the Elephant Clock, the layers are the three strands the player built.
6. **The manuscript page.** The running machine dissolves into al-Jazari's own illustration of it, with the figure's parts matched to what the player just assembled, and a line or two of his text in Arabic. The page goes into a collectible book — the *Zach-Like* idea [snippet 7] made central. This is also where the history is told, after the player cares, never before.
7. **Then the numbers.** Only now the three metrics, the histogram with al-Jazari's marker, the share button and the Commission variant.

Order matters: emotion first, score second. Showing the histogram at the moment of success turns "it works!" into "it's mediocre".

---

## Top recommendations (summary)

1. Give instruments, a prediction and a target-versus-actual timeline from level one; hiding the needed number is the genre's worst failure.
2. Quantise every parameter with a craft reason (drill bits, weights, peg holes); choose units in which the physical law is a simple proportion.
3. Teach each part in four beats — see, place, tune, use — with no text beyond a one-line commission.
4. Each machine twice: Restore (historical, constrained, everyone finishes) and Commission (changed requirement, open-ended, optional).
5. Three conflicting metrics with al-Jazari's design as a marker; local histograms precomputed from the enumerated solution space.
6. Scrubbable deterministic replay that jumps to the first divergence.
7. Hard content after the Elephant Clock; never hard-block progress.
8. Share designs as a versioned, compressed base64url code in a URL fragment and QR, plus a looping clip.
9. Mirror the UI, never the machine; decide timeline direction by testing; numerals by locale with a setting.
10. Payoff order: the machine's own sound, UI away, runs by itself, manuscript page, then scores.

---

## Open questions

1. **Timeline direction** in Arabic: left-to-right (matches video apps and chart guidance) or right-to-left (matches reading)? Needs a test with Arabic readers; guidelines conflict.
2. **Default numerals**: is locale-based defaulting acceptable, or should the game commit to Eastern Arabic digits everywhere as part of its identity?
3. **Which machines are simulable and historically sound?** My campaign tables use placeholder devices from general knowledge. The history and physics researchers must confirm mechanisms, proportions and which devices al-Jazari actually describes (constant-head regulator, siphon basin, pegged drum, pump details).
4. **How big is each level's solution space?** Local histograms depend on enumerating or sampling it at build time. Is that feasible for the Elephant Clock (many parameters), or only per subsystem?
5. **Physics fidelity versus teachable proportion.** With a real discharge coefficient, viscosity and a non-cylindrical vessel, "half the area, double the time" is only approximately true. How approximate can it be before players feel cheated, and should early vessels be idealised?
6. **Simulated time.** A clock runs for hours. Is "skip to next event" exact in the engine, or does fast-forward change results? Determinism across devices and speeds is a requirement of almost everything above.
7. **Structure A or B?** Depends on how many devices the team can build to quality (seven versus about ten).
8. **Portrait, landscape or per-machine?** Depends on the machines' shapes and the art.
9. **Is there really no prior al-Jazari game?** One web search found none; app stores in Arabic and Turkish were not checked.
10. **Hint policy.** Are free two-tier hints (instrument pulse, then manuscript highlight) enough, or do they undercut the Restore levels, where the manuscript nearly is the answer?
11. **Share payload size** on real designs, and the largest QR that scans reliably phone-to-phone.
12. **Unverified items** worth a second pass if they become load-bearing: the GDC talks (Barth 2019, Cut the Rope/Trainyard 2012, Ken Wong 2014), Poly Bridge and Bridge Constructor stress views, KOHCTPYKTOP's verification scope, HRM's size/speed challenges — all [K] or [snippet] here.

---

## Sources

Read this session:

- [S1] Zach Barth, "Postmortem: Zachtronics Industries' SpaceChem", Game Developer — https://www.gamedeveloper.com/design/postmortem-zachtronics-industries-i-spacechem-i-
- [S2] "Our marketing was making the game shit out gifs…: Zach Barth takes us behind the scenes on Opus Magnum", PCGamesInsider — https://www.pcgamesinsider.biz/success-story/66636/our-marketing-was-making-the-game-shit-out-gifs-that-everyone-would-put-on-twitter-zach-barth-takes-us-behind-the-scenes-on-opus-magnum/
- [S3] "SpaceChem's Zach Barth on educational games, tutorial design", Game Developer — https://www.gamedeveloper.com/design/spacechem-s-zach-barth-on-educational-games-tutorial-design
- [S4] "Video: Zachtronics' approach to open-ended puzzle design", Game Developer (abstract only; talk at youtube.com/watch?v=U4uH1ynH3Rs not viewed) — https://gamedeveloper.com/design/video-zachtronics-approach-to-open-ended-puzzle-design
- [S5] Wikipedia, "Opus Magnum" — https://en.wikipedia.org/wiki/Opus_Magnum
- [S8] Jimmy Maher, The Digital Antiquarian, on The Incredible Machine (with comments by Kevin Ryan) — https://www.filfre.net/?p=3440
- [S9] Wikipedia, "The Witness (2016 video game)" (first 100,000 characters) — https://en.wikipedia.org/wiki/The_Witness_(2016_video_game)
- [S10] "Bear Witness to Jonathan Blow's definition of a bad puzzle", PCGamesN — https://www.pcgamesn.com/witness/bear-witness-jonathan-blows-definition-bad-puzzle
- [S11] "IndieCade: Inside Jonathan Blow's puzzle design process", Game Developer — https://gamedeveloper.com/design/indiecade-inside-jonathan-blow-s-puzzle-design-process
- [S12] "Designing Baba Is You's delightfully innovative rule-writing system", Game Developer — https://www.gamedeveloper.com/design/designing-i-baba-is-you-i-s-delightfully-innovative-rule-writing-system
- [S13] "Postmortem: Dinosaur Polo Club's Mini Metro", Game Developer — https://www.gamedeveloper.com/audio/postmortem-dinosaur-polo-club-s-i-mini-metro-i-
- [S14] "Video: Designing Monument Valley to be an experience, not a game", Game Developer (summary of Ken Wong's GDC Europe 2014 talk) — https://gamedeveloper.com/design/video-designing-i-monument-valley-i-to-be-an-experience-not-a-game
- [S15] "Why a World of Goo dev made a puzzle game about programming humans", Game Developer — https://gamedeveloper.com/design/why-a-i-world-of-goo-i-dev-made-a-puzzle-game-about-programming-humans
- [S16] Factorio Wiki, "Blueprint string format" (via search summary of the page) — https://wiki.factorio.com/Blueprint_string_format
- [S17] Material Design (v1), "Bidirectionality" — https://m1.material.io/usability/bidirectionality.html
- [S18] Wikimedia Codex style guide, "Bidirectionality" — https://doc.wikimedia.org/codex/latest/style-guide/bidirectionality.html

Seen as search excerpts only (page not opened, or fetch refused):

- [snippet 6] Wikipedia, "Infinifactory" — https://en.wikipedia.org/wiki/Infinifactory
- [snippet 7] "Exapunks dev creates 400-page behind-the-scenes design book", Game Developer — https://gamedeveloper.com/design/-i-exapunks-i-dev-creates-400-page-behind-the-scenes-design-book
- [snippet 13] "Poly Bridge interview: constructing a viral hit", Red Bull (fetch refused) — https://www.redbull.com/ie-en/poly-bridge-interview-constructing-a-viral-hit
- [snippet 14] "Flashback 2008: Making World of Goo", Game Developer — https://www.gamedeveloper.com/design/making-world-of-goo-an-all-time-indie-darling ; Wikipedia, "World of Goo"
- [snippet 15] PC Gamer, Besiege review — https://pcgamer.com/besiege-review/
- [snippet 16] Vice, "In Kerbal Space Program 2, the Fun Is in the Failure" — https://vice.com/en/article/kerbal-space-program-2-preview ; PC Gamer interview with Felipe Falanghe (body not retrievable) — https://www.pcgamer.com/kerbal-space-program-dev-on-random-solar-systems-the-joy-of-failure-and-the-cult-of-steam
- [snippet 17] "Using Video Games to Teach Kepler's Laws and Orbital Dynamics", arXiv 2508.13259 — https://arxiv.org/html/2508.13259 ; CMU ETC Press paper on KSP and failure — https://press.etc.cmu.edu/file/download/1943/7c9f233b-ba4a-4dbf-90b6-202b700f60f7
- [snippet 18] Arvi Teikari interviews (Red Bull; Game Developer "Road to the IGF") — https://www.redbull.com/ng-en/baba-is-you-interview ; https://www.gamedeveloper.com/business/road-to-the-igf-hempuli-oy-s-i-baba-is-you-i-
- [snippet 19] "Secrets behind the success of Monument Valley", InVision — https://invisionapp.com/inside-design/secrets-behind-the-success-of-monument-valley ; GDC Vault, "Designing Monument Valley: Less Game, More Experience" — https://gdcvault.com/play/1020878/Designing-Monument-Valley-Less-Game
- [snippet 20] *Swipe This!*, "Game Design Spotlight 3: Where's My Water?" (fetch refused) — https://www.oreilly.com/library/view/swipe-this-the/9781119940531/15_9781119940531-pp06.ef.html ; Wikipedia, "Where's My Water?"
- [snippet 21] "Interview: Cut the Rope gets a not-sequel with Experiments", Game Developer — https://gamedeveloper.com/business/interview-i-cut-the-rope-i-gets-a-not-sequel-with-i-experiments-i- ; GDC Vault, "Level Design Case Studies: Trainyard and Cut the Rope" — https://gdcvault.com/play/1015343/Level-Design-Case-Studies-Trainyard
- [snippet 22] Factorio Wiki, "Debug mode" — https://wiki.factorio.com/Debug_mode ; Circuit Network Inspector mod — https://mods.factorio.com/mod/circuit-network-inspector
- [snippet 23] PC Gamer preview of Plasma — https://pcgamer.com/this-engineering-sandbox-is-already-so-complex-you-can-build-games-inside-its-demo
- [snippet 24] "How The Room devs succeeded on mobile", Game Developer — https://gamedeveloper.com/business/how-i-the-room-i-devs-succeeded-on-mobile-the-only-option-left-to-us- ; Pratt IXD, "Design Critique: The Room" — https://ixd.prattsi.org/2019/09/design-critique-the-room-android-app
- [snippet 25] Engadget on Assemble with Care — https://www.engadget.com/2019/09/19/assemble-with-care-apple-arcade-ustwo-games/ ; iMore review — https://www.imore.com/assemble-care-review ; It's Nice That, Adrienne Law talk — https://www.itsnicethat.com/articles/nicer-tuesdays-november-2019-adrienne-law-ustwo-games-digital-121219
- [snippet 26] Wikipedia, "Machinarium" — https://en.wikipedia.org/wiki/Machinarium ; "How to solve a problem like Machinarium", Game Developer — https://gamedeveloper.com/design/how-to-solve-a-problem-like-machinarium
- [snippet 27] Search for existing al-Jazari games: Wikipedia "Elephant clock" — https://en.wikipedia.org/wiki/Elephant_clock ; Google Arts & Culture / 1001 Inventions — https://artsandculture.google.com/story/pAXRB_VVgvZHKw ; aljazaribook.com — https://aljazaribook.com/en/category/clocks/
- [snippet 28] Google, "Touch target size" — https://support.google.com/accessibility/android/answer/7101858 ; W3C mobile accessibility task force, target size — https://www.w3.org/WAI/GL/mobile-a11y-tf/wiki/Proposed_SC_Target_Size
- [snippet 29] QR capacity: Keyence — https://www.keyence.com/ss/products/auto_id/barcode_lecture/basic_2d/qr/ ; Thonky QR tutorial — https://www.thonky.com/qr-code-tutorial/data-encoding
- [snippet 30] Game Accessibility Guidelines, basic tier — https://gameaccessibilityguidelines.com/basic/ ; Okabe–Ito palette (ggokabeito README) — https://cran.r-project.org/web/packages/ggokabeito/readme/README.html
- [snippet 31] Wikipedia, "Eastern Arabic numerals" — https://en.wikipedia.org/wiki/Eastern_Arabic_numerals ; Unicode CLDR list, "default numbering system for Arabic locales" — https://corp.unicode.org/pipermail/cldr-users/2019-April/000918.html ; Unreal Engine forum threads on Arabic numerals — https://forums.unrealengine.com/t/using-arabic-123-numerals-in-arabic-localization/2540333

Further listening/viewing identified but not consumed: GDC 2019 "Open-Ended Puzzle Design at Zachtronics" (https://gdcvault.com/play/1025715/Open-Ended-Puzzle-Design-at); GDC 2013 "Ahead of the Curve: The SpaceChem Postmortem" (https://gdcvault.com/play/1017983/Ahead-of-the-Curve-The); Designer Notes podcast episodes 84–85 with Zach Barth (https://www.designer-notes.com/designer-notes-85-zach-barth-part-2); Game Maker's Toolkit, "How Jonathan Blow Designs a Puzzle" and "What Makes a Good Puzzle?".
