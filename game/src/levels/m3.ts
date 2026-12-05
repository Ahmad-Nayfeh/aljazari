// Machine 3, the Elephant Clock: its levels. Numbers are reconstructions (HISTORY_NOTES.md).
import { drive, sfx } from '../audio/audio.ts';
import { clock, num, span, t } from '../i18n.ts';
import type { ElephantScene } from '../render/elephantScene.ts';
import { ClockPhase, ElephantSim } from '../sim/elephant.ts';
import type { Ctl, LevelDef, Mark } from '../ui/levelDef.ts';

export const CLOCK_LEVELS = ['3.1', '3.2', '3.3'];
export const BOWL_REAMERS_MM = [1.6, 1.8, 2.0, 2.2, 2.4, 2.6];
export const TAILS_G = [5, 10, 40, 120, 200];
const REAMER: Ctl = { label: 'reamer', unit: 'mm', options: BOWL_REAMERS_MM, frac: 1, onlyUp: true, fresh: 'newOnyx', hint: 'reamHint' };
const TAIL: Ctl = { label: 'tailWeight', unit: 'g', options: TAILS_G, frac: 0 };
const HALF = 1800, STRIKES = 4;

export function clockLevel(id: string, scene: ElephantScene): LevelDef<ElephantSim> {
  const n = Number(id.split('.')[1]);
  let hole = 2.2, tail = 40;
  const first = (s: ElephantSim, kind: string, k = 0): { t: number; value?: number } | undefined => s.events.filter((e) => e.kind === kind)[k];
  const trouble = (s: ElephantSim): string | null => (first(s, 'stall') ? 'rStall' : first(s, 'noReturn') ? 'rNoReturn' : first(s, 'noTip') ? 'rNoTip' : null);
  const strikeOff = (s: ElephantSim): boolean => s.events.some((e, i) => e.kind === 'founder' && Math.abs(e.t - (s.events.slice(0, i).filter((x) => x.kind === 'founder').length + 1) * HALF) > 60);
  return {
    id,
    controls: n === 1 ? [REAMER] : n === 2 ? [TAIL] : [REAMER, TAIL],
    start: n === 1 ? [1.6] : n === 2 ? [5] : [1.6, 200],
    target: n === 1 ? { sec: HALF, tol: 30 } : n === 3 ? { sec: HALF * STRIKES, tol: 60 } : null,
    span: n === 1 ? 2400 : n === 2 ? 8 : 7500, unit: n === 2 ? 's' : 'min',
    legend: n === 1 ? [['ا', 'legBowl'], ['ب', 'legScribe']] : [['ا', 'legBowl'], ['ب', 'legScribe'], ['ج', 'legSerpent'], ['د', 'legFalcon'], ['ه', 'legVase']],
    primary: n === 2 ? 'dropBall' : 'floatBowl',
    readouts: n === 2 ? [] : [['pen', (s) => num(s.pen * 4) + ' ' + t('min')]],
    make(c) {
      hole = n === 2 ? 2.2 : c[0]; tail = n === 1 ? 40 : n === 2 ? c[0] : c[1];
      scene.view = n === 1 ? 'low' : 'all';
      scene.tail = tail / 1000;
      scene.reset();
      return new ElephantSim({ hole: hole / 1000, tail: tail / 1000, serpentOnly: n === 2 });
    },
    launch: (s) => { if (n === 2) s.dropBall(); },
    timeToNext: (s) => s.timeToNext(),
    done(s) {
      const stuck = s.phase === ClockPhase.Stuck;
      const last = s.events[s.events.length - 1];
      if (stuck) return !!last && s.t > last.t + 1.5;
      if (n === 1) { const a = first(s, 'afloat'); return !!a && s.t > a.t + 1; }
      if (n === 3) { const a = first(s, 'afloat', STRIKES - 1); return (!!a && s.t > a.t + 1) || (strikeOff(s) && !!last && last.kind === 'afloat' && s.t > last.t + 1); }
      return false;
    },
    judge(s) {
      const f = first(s, 'founder'), bad = trouble(s);
      if (n === 2) {
        const a = first(s, 'afloat');
        return { ok: !!a, text: t(a ? 'rBalance' : bad ?? 'rStall'), run: { c: [tail], t: a ? a.t : null, r: [a ? 1 : 0] } };
      }
      if (n === 1) {
        const d = f ? f.t - HALF : 0, ok = !!f && Math.abs(d) <= 30;
        return { ok, text: !f ? '' : ok ? t('rHalfOk', { t: clock(f.t) }) : t(d < 0 ? 'rHalfEarly' : 'rHalfLate', { t: clock(f.t), d: span(d) }), run: { c: [hole], t: f ? f.t : null, r: [] } };
      }
      const strikes = s.events.filter((e) => e.kind === 'cymbal');
      const run = { c: [hole, tail], t: f ? f.t : null, r: [strikes.length] };
      if (bad) return { ok: false, text: (f ? t('rFirstAt', { t: clock(f.t) }) + ' ' : '') + t(bad), run };
      if (strikeOff(s) && f) { const d = f.t - HALF; return { ok: false, text: t(d < 0 ? 'rHalfEarly' : 'rHalfLate', { t: clock(f.t), d: span(d) }), run }; }
      const lastF = first(s, 'founder', STRIKES - 1);
      return { ok: strikes.length >= STRIKES, text: t('rClockOk', { d: span((lastF ? lastF.t : 0) - HALF * STRIKES) }), run };
    },
    interim: n === 3 ? (s) => { const k = s.events.filter((e) => e.kind === 'cymbal').length; return k > 0 && k < STRIKES ? t('rStruck', { k: num(k), n: num(STRIKES) }) : ''; } : undefined,
    marks(s) {
      const out: Mark[] = [];
      for (const e of s.events) {
        if (e.kind === 'founder') out.push({ t: e.t, cls: 'now', glyph: '◆' });
        else if (e.kind === 'cymbal' && n === 2) out.push({ t: e.t, cls: 'whistle', glyph: '♪' });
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
      drive(filling ? (real ? 0.3 : 0.15) : 0, running && s.phase === ClockPhase.Sinking ? 14 : 0);
    },
    update: (s, dt) => scene.update(s, dt),
    layout: (x, y, w, h) => scene.layout(x, y, w, h),
    nb: n === 2
      ? { heads: ['nbTail', 'nbResult'], row: (r) => [num(r.c[0]) + ' ' + t('g'), r.r[0] ? '◆' : '✕'] }
      : n === 1
        ? { heads: ['nbHole', 'nbFounder'], row: (r) => [num(r.c[0], 1) + ' ' + t('mm'), r.t == null ? '—' : clock(r.t)], plot: { x: (r) => r.c[0], min: 1.5, max: 2.7, caption: 'nbPlot' } }
        : { heads: ['nbHole', 'nbTail', 'nbFounder', 'nbStrikes'], row: (r) => [num(r.c[0], 1) + ' ' + t('mm'), num(r.c[1]) + ' ' + t('g'), r.t == null ? '—' : clock(r.t), num(r.r[0])] },
  };
}
