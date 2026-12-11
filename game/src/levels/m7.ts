// Machine 7, the beaker water-clock: its levels. The 14 1/2 hours, the float, the pulleys and the scribe are from the text;
// the diameters offered, the spout and the bores of the onyx are reconstructed.
import { drive, sfx } from '../audio/audio.ts';
import { clock, num, t } from '../i18n.ts';
import type { BeakerScene } from '../render/beakerScene.ts';
import { BEAKER, BeakerSim } from '../sim/beaker.ts';
import type { Ctl, LevelDef, Mark } from '../ui/levelDef.ts';

export const BEAKER_LEVELS = ['7.1', '7.2', '7.3', '7.4'];
const TARGET = BEAKER.hours * 3600, TOL = 600, EVEN = 0.06, PEN = 0.03;
const ONYX: Ctl = { label: 'onyxBore', unit: 'mm', options: [1.0, 1.2, 1.4, 1.6, 1.8], frac: 1 };
const BOT: Ctl = { label: 'dBottom', unit: 'cm', options: [50, 40, 32, 25, 18], frac: 0 };
const MID: Ctl = { label: 'dMiddle', unit: 'cm', options: [50, 46, 43, 38, 32], frac: 0 };
const PULLEY: Ctl = { label: 'bigPulley', unit: 'cm', options: [12, 14, 16, 18, 20], frac: 0 };
const BOT4: Ctl = { label: 'dBottom', unit: 'cm', options: [28, 23, 19, 15], frac: 0 };
const MID4: Ctl = { label: 'dMiddle', unit: 'cm', options: [35, 32, 29, 26], frac: 0 };
const ONYX4: Ctl = { label: 'onyxBore', unit: 'mm', options: [0.7, 0.8, 0.9, 1.0], frac: 1 };
const PULLEY4: Ctl = { label: 'bigPulley', unit: 'cm', options: [12, 14, 16, 18], frac: 0 };
/** the onyx of the hammered beaker, reamed until it empties in 14 1/2 hours */
const REAMED = 1.1135;

export function beakerLevel(id: string, scene: BeakerScene): LevelDef<BeakerSim> {
  // 1 the onyx (a straight-sided vessel), 2 hammering the sides, 3 the scribe's pulley, 4 the commission
  const n = Number(id.split('.')[1]);
  let c0: number[] = [];
  const cm = (v: number): string => num(v * 100, 1) + ' ' + t('cm');
  const uneven = (s: BeakerSim): number => (s.s[2] > 0 ? (s.s[4] - s.s[5]) / ((s.p.H - s.s[1]) / s.s[2]) : 0);
  const hm = (sec: number): string => clock(sec / 60); // hours:minutes
  return {
    id,
    controls: n === 1 ? [ONYX] : n === 2 ? [BOT, MID] : n === 3 ? [PULLEY] : [BOT4, MID4, ONYX4, PULLEY4],
    start: n === 1 ? [1.8] : n === 2 ? [50, 50] : n === 3 ? [20] : [28, 35, 1.0, 18],
    target: n === 2 ? null : { sec: TARGET, tol: TOL },
    span: 16 * 3600, unit: 'h',
    legend: [['ا', 'legBeaker'], ['ب', 'legOnyx'], ['ج', 'legFloat'], ['د', 'legPulleys'], ['ه', 'legScribe7'], ['و', 'legBase']],
    primary: 'openOnyx',
    quote: n === 4 ? ['q3', 'quoteSrcEd154'] : undefined,
    readouts: [['lastHourFall', (s) => { const e = s.events.filter((x) => x.kind === 'hour'); return e.length ? cm(e[e.length - 1].value ?? 0) : '—'; }], ['penAt', (s) => num(s.pen * BEAKER.hours, 1) + ' ' + t('hrs')]],
    make(c) {
      c0 = c.slice();
      const p = n === 4
        ? { H: 0.44, dTop: 0.37, dMid: c[1] / 100, dBot: c[0] / 100, onyx: c[2] / 1000, pulley: c[3] / 100 }
        : { H: 0.5, dTop: 0.5, dMid: (n === 1 ? 50 : n === 2 ? c[1] : 43) / 100, dBot: (n === 1 ? 50 : n === 2 ? c[0] : 25) / 100, onyx: (n === 1 ? c[0] : REAMED) / 1000, pulley: (n === 3 ? c[0] : 16) / 100 };
      scene.reset(p, n >= 3);
      return new BeakerSim(p);
    },
    launch: () => undefined,
    timeToNext: (s) => s.timeToNext(),
    done: (s) => (s.s[3] >= 0 && s.t > s.s[3] + 2) || s.t > 40 * 3600,
    judge(s) {
      const tt = s.s[3], u = uneven(s), d = tt - TARGET;
      const run = { c: c0, t: tt >= 0 ? tt : null, r: [u, s.pen, s.s[4], s.s[5]] };
      const late = (): string => t(d < 0 ? 'rBkEarly' : 'rBkLate', { t: hm(tt), d: hm(Math.abs(d)) });
      if (n === 1) {
        if (Math.abs(d) > TOL) return { ok: false, text: late(), run };
        return { ok: true, text: t('rBkCyl', { t: hm(tt), a: cm(s.s[4]), b: cm(s.s[5]) }), run };
      }
      if (u > EVEN) return { ok: false, text: t('rBkUneven', { a: cm(s.s[4]), b: cm(s.s[5]) }), run };
      if (n === 2) return { ok: true, text: t('rBkEven', { a: cm(s.s[4]), b: cm(s.s[5]) }), run };
      if (Math.abs(d) > TOL) return { ok: false, text: late(), run };
      if (s.pen > 1 + PEN) return { ok: false, text: t('rPenOver', { v: num(s.pen * BEAKER.hours, 1) }), run };
      if (s.pen < 1 - PEN) return { ok: false, text: t('rPenShort', { v: num(s.pen * BEAKER.hours, 1) }), run };
      return { ok: true, text: t(n === 4 ? 'rBkCom' : 'rPenOk', { t: hm(tt) }), run };
    },
    marks(s) {
      const out: Mark[] = [];
      for (const e of s.events) if (e.kind === 'empty') out.push({ t: e.t, cls: 'now', glyph: '◆' });
      return out;
    },
    voice(k) { if (k === 'hour') sfx.scratch(); else if (k === 'empty') sfx.drip(); },
    sound(s, real, running) { drive(running && s.s[3] < 0 ? (real ? 0.12 : 0.08) : 0, 0); },
    update: (s, dt) => scene.update(s, dt),
    layout: (x, y, w, h) => scene.layout(x, y, w, h),
    nb: n === 1
      ? { heads: ['nbHole', 'nbEmptied', 'nbFirstFall', 'nbLastFall'], row: (r) => [num(r.c[0], 1) + ' ' + t('mm'), r.t == null ? '—' : hm(r.t), num(r.r[2] * 100, 1), num(r.r[3] * 100, 1)] }
      : n === 2
        ? { heads: ['nbBot', 'nbMid', 'nbMaxFall', 'nbMinFall'], row: (r) => [num(r.c[0]), num(r.c[1]), num(r.r[2] * 100, 1), num(r.r[3] * 100, 1)] }
        : n === 3
          ? { heads: ['nbPulley', 'nbPen'], row: (r) => [num(r.c[0]) + ' ' + t('cm'), num(r.r[1] * BEAKER.hours, 1) + ' ' + t('hrs')] }
          : { heads: ['nbBot', 'nbMid', 'nbHole', 'nbPulley', 'nbEmptied', 'nbPen'], row: (r) => [num(r.c[0]), num(r.c[1]), num(r.c[2], 1), num(r.c[3]), r.t == null ? '—' : hm(r.t), num(r.r[1] * BEAKER.hours, 1)] },
  };
}
