// Machine 3, the Elephant Clock: its levels. Numbers are reconstructions (HISTORY_NOTES.md).
import { drive, sfx } from '../audio/audio.ts';
import { clock, num, span, t } from '../i18n.ts';
import type { ElephantScene } from '../render/elephantScene.ts';
import { ClockPhase, ElephantSim } from '../sim/elephant.ts';
import type { Ctl, LevelDef, Mark } from '../ui/levelDef.ts';

export const CLOCK_LEVELS = ['3.1', '3.2', '3.3', '3.4', '3.5'];
export const LEADS_G = [3, 6, 15, 150, 250];
export const TRIMS_G = [0, 1, 2, 3, 4, 5];
export const BOWL_REAMERS_MM = [1.6, 1.8, 2.0, 2.2, 2.4, 2.6];
export const TAILS_G = [5, 10, 40, 120, 200];
const REAMER: Ctl = { label: 'reamer', unit: 'mm', options: BOWL_REAMERS_MM, frac: 1, onlyUp: true, fresh: 'newOnyx', hint: 'reamHint' };
const TAIL: Ctl = { label: 'tailWeight', unit: 'g', options: TAILS_G, frac: 0 };
const LEAD: Ctl = { label: 'leadBall', unit: 'g', options: LEADS_G, frac: 0 };
const TRIM: Ctl = { label: 'trim', unit: 'g', options: TRIMS_G, frac: 0 };
const HALF = 1800;

export function clockLevel(id: string, scene: ElephantScene): LevelDef<ElephantSim> {
  // 1 bowl, 2 serpent, 3 the Balance (right and left), 4 the whole elephant, 5 the commission
  const n = Number(id.split('.')[1]);
  const STRIKES = n === 5 ? 12 : 4, TOL = n === 5 ? 20 : 60;
  let hole = 2.2, tail = 40, lead = 15, trim = 0;
  const all = (s: ElephantSim, kind: string): { t: number; value?: number }[] => s.events.filter((e) => e.kind === kind);
  const first = (s: ElephantSim, kind: string, k = 0): { t: number; value?: number } | undefined => all(s, kind)[k];
  const trouble = (s: ElephantSim): string | null => (first(s, 'stall') ? 'rStall' : first(s, 'noReturn') ? 'rNoReturn' : first(s, 'noTip') ? 'rNoTip' : null);
  /** the first stroke whose bowl sank outside the tolerance (1-based), or 0 */
  const late = (s: ElephantSim): number => { const f = all(s, 'founder'); for (let i = 0; i < f.length; i++) if (Math.abs(f[i].t - (i + 1) * HALF) > TOL) return i + 1; return 0; };
  /** the first ball that went the same way as the one before it (1-based), or 0 */
  const sameSide = (s: ElephantSim): number => { const r = all(s, 'release'); for (let i = 1; i < r.length; i++) if (r[i].value === r[i - 1].value) return i + 1; return 0; };
  const sideText = (): string => t(lead * 9.81 * 0.04 / 1000 <= 0.004 ? 'rNoMemory' : 'rLeadHeavy');
  const sides = (s: ElephantSim): string => all(s, 'release').map((e) => t(e.value === 1 ? 'sideR' : 'sideL')).join(' ');
  const bench = n === 2 || n === 3;
  return {
    id,
    controls: n === 1 ? [REAMER] : n === 2 ? [TAIL] : n === 3 ? [LEAD] : n === 4 ? [REAMER, TAIL, LEAD] : [REAMER, TAIL, LEAD, TRIM],
    start: n === 1 ? [1.6] : n === 2 ? [5] : n === 3 ? [3] : n === 4 ? [1.6, 200, 3] : [1.6, 200, 3, 0],
    target: n === 1 ? { sec: HALF, tol: 30 } : n >= 4 ? { sec: HALF * STRIKES, tol: TOL } : null,
    span: n === 1 ? 2400 : n === 2 ? 8 : n === 3 ? 40 : HALF * STRIKES + 300, unit: bench ? 's' : 'min',
    legend: n === 1 ? [['ا', 'legBowl'], ['ب', 'legScribe']] : [['ا', 'legBowl'], ['ب', 'legScribe'], ['ج', 'legSerpent'], ['د', 'legFalcon'], ['ه', 'legVase'], ...(n >= 3 ? [['و', 'legBalance'] as [string, string]] : [])],
    primary: bench ? 'dropBall' : 'floatBowl',
    quote: n === 4 ? ['q2', 'quoteSrcEd117'] : undefined,
    readouts: bench ? [] : [['pen', (s) => num(s.pen * 4) + ' ' + t('min')]],
    make(c) {
      hole = n === 1 || n >= 4 ? c[0] : 2.2;
      tail = n === 2 ? c[0] : n >= 4 ? c[1] : 40;
      lead = n === 3 ? c[0] : n >= 4 ? c[2] : 15;
      trim = n === 5 ? c[3] : 0;
      scene.view = n === 1 ? 'low' : 'all';
      scene.tail = tail / 1000;
      scene.lead = lead / 1000;
      scene.reset();
      return new ElephantSim({ hole: hole / 1000, tail: tail / 1000, lead: lead / 1000, trim: trim / 1000, serpentOnly: bench, balls: n === 3 ? 4 : 1 });
    },
    launch: (s) => { if (bench) s.dropBall(); },
    timeToNext: (s) => s.timeToNext(),
    done(s) {
      const stuck = s.phase === ClockPhase.Stuck;
      const last = s.events[s.events.length - 1];
      if (stuck) return !!last && s.t > last.t + 1.5;
      if (n === 1) { const a = first(s, 'afloat'); return !!a && s.t > a.t + 1; }
      if (n >= 4) {
        const a = first(s, 'afloat', STRIKES - 1), rest = !!last && last.kind === 'afloat' && s.t > last.t + 1;
        return (!!a && s.t > a.t + 1) || ((late(s) > 0 || sameSide(s) > 0) && rest);
      }
      return false;
    },
    judge(s) {
      const f = first(s, 'founder'), bad = trouble(s);
      if (n === 2) {
        const a = first(s, 'afloat');
        return { ok: !!a, text: t(a ? 'rBalance' : bad ?? 'rStall'), run: { c: [tail], t: a ? a.t : null, r: [a ? 1 : 0] } };
      }
      if (n === 3) {
        const ok = all(s, 'release').length === 4 && sameSide(s) === 0;
        return { ok, text: sides(s) + ' — ' + (ok ? t('rSidesOk') : sideText()), run: { c: [lead], t: null, r: [ok ? 1 : 0] } };
      }
      if (n === 1) {
        const d = f ? f.t - HALF : 0, ok = !!f && Math.abs(d) <= 30;
        return { ok, text: !f ? '' : ok ? t('rHalfOk', { t: clock(f.t) }) : t(d < 0 ? 'rHalfEarly' : 'rHalfLate', { t: clock(f.t), d: span(d) }), run: { c: [hole], t: f ? f.t : null, r: [] } };
      }
      const strikes = all(s, 'cymbal'), founders = all(s, 'founder');
      const worst = founders.reduce((a, e, i) => Math.max(a, Math.abs(e.t - (i + 1) * HALF)), 0);
      const run = { c: n === 5 ? [hole, tail, lead, trim] : [hole, tail, lead], t: f ? f.t : null, r: [strikes.length, worst] };
      if (bad) return { ok: false, text: (f ? t('rFirstAt', { t: clock(f.t) }) + ' ' : '') + t(bad), run };
      const k = late(s);
      if (k === 1 && f) { const d = f.t - HALF; return { ok: false, text: t(d < 0 ? 'rHalfEarly' : 'rHalfLate', { t: clock(f.t), d: span(d) }), run }; }
      if (k > 1) { const d = founders[k - 1].t - k * HALF; return { ok: false, text: t(d < 0 ? 'rDriftEarly' : 'rDriftLate', { k: num(k), d: span(d) }), run }; }
      if (sameSide(s) > 0) return { ok: false, text: sides(s) + ' — ' + sideText(), run };
      const lastF = founders[STRIKES - 1];
      return { ok: strikes.length >= STRIKES, text: t(n === 5 ? 'rDayOk' : 'rClockOk', { d: span((lastF ? lastF.t : 0) - HALF * STRIKES), w: span(worst) }), run };
    },
    interim: n >= 4 ? (s) => { const k = all(s, 'cymbal').length; return k > 0 && k < STRIKES ? t('rStruck', { k: num(k), n: num(STRIKES) }) : ''; } : undefined,
    marks(s) {
      const out: Mark[] = [];
      for (const e of s.events) {
        if (e.kind === 'founder') out.push({ t: e.t, cls: 'now', glyph: '◆' });
        else if (e.kind === 'cymbal' && bench) out.push({ t: e.t, cls: 'whistle', glyph: '♪' });
      }
      return out;
    },
    voice(k) {
      if (k === 'founder') sfx.founder();
      else if (k === 'mouth' || k === 'release') sfx.tick();
      else if (k === 'cymbal') sfx.bell();
      else if (k === 'afloat') sfx.launch();
      else if (k === 'stall' || k === 'noReturn' || k === 'noTip') sfx.gurgle();
    },
    sound(s, real, running) {
      const filling = running && s.phase === ClockPhase.Float;
      // the bird's whistle while the bowl goes down
      drive(filling ? (real ? 0.3 : 0.15) : 0, running && !bench && s.phase === ClockPhase.Sinking ? 14 : 0);
    },
    update: (s, dt) => scene.update(s, dt),
    layout: (x, y, w, h) => scene.layout(x, y, w, h),
    nb: n === 2
      ? { heads: ['nbTail', 'nbResult'], row: (r) => [num(r.c[0]) + ' ' + t('g'), r.r[0] ? '◆' : '✕'] }
      : n === 3
        ? { heads: ['nbLead', 'nbResult'], row: (r) => [num(r.c[0]) + ' ' + t('g'), r.r[0] ? '◆' : '✕'] }
        : n === 1
          ? { heads: ['nbHole', 'nbFounder'], row: (r) => [num(r.c[0], 1) + ' ' + t('mm'), r.t == null ? '—' : clock(r.t)], plot: { x: (r) => r.c[0], min: 1.5, max: 2.7, caption: 'nbPlot' } }
          : n === 4
            ? { heads: ['nbHole', 'nbTail', 'nbLead', 'nbFounder', 'nbStrikes'], row: (r) => [num(r.c[0], 1), num(r.c[1]), num(r.c[2]), r.t == null ? '—' : clock(r.t), num(r.r[0])] }
            : { heads: ['nbHole', 'nbTail', 'nbLead', 'nbTrim', 'nbStrikes', 'nbWorst'], row: (r) => [num(r.c[0], 1), num(r.c[1]), num(r.c[2]), num(r.c[3]), num(r.r[0]), span(r.r[1] ?? 0)] },
  };
}
