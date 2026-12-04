# STATE — «الجزري» (Al-Jazari)

> Always-current handover file. A new session reads this first, then `DECISIONS.md`, then `PLAN.md` (once it exists).

## Current phase
**Phase 1 — Research.** Round 1 is complete and analysed (`research/ROUND_1.md`). Round 2 and the two technology prototypes (`prototypes/web`, `prototypes/godot`) are in progress.

## Done
- Repository initialised on branch `claude/stoic-fermi-b8mr3d` (the only branch this session may push to).
- Environment checked: Node 22, npm 10, Python 3.13, Java + Gradle present; no Android SDK yet (dl.google.com reachable); Chromium + Playwright pre-installed; downloads from github.com releases are blocked by the proxy.
- Deployment target understood: the site repo `ahmad-nayfeh/ahmadnayfeh.com` is a static Next.js export on GitHub Pages; browser apps live in `public/apps/<app>/app/`, downloads in `public/apps/<app>/`, page content in `content/apps/`.

## In progress
- Round 1 research, five tracks, each writing to `research/round1/`:
  A history & manuscripts · B physics models · C puzzle/game design · D art, audio & licences · E technology survey.

## Next
1. Read the five round-1 reports, write `research/ROUND_1.md` (findings, what changed, contradictions, new questions).
2. Plan and run round 2 from that analysis (second independent sources, gaps). Repeat until the five convergence criteria hold → `research/CONVERGENCE.md`.
3. Build the two technology prototypes and measure → `research/TECH_PROTOTYPES.md`.
4. `PLAN.md` → hostile review → `research/PLAN_REVIEW.md`.
5. Vertical slice (one machine, fully polished), then the next machines one at a time.

## Open problems
- None yet beyond the research questions themselves.
