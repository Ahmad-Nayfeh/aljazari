// Machine 8, the water train of the castle clock: its levels. From the text: the reservoir of six spans, the 145 kayl, the float
// chamber and its ground plug, the disc with the onyx, 14 1/2 and 9 1/2 hours at latitude 36, ten kayl an hour at Cancer, the
// onyx about 4 1/2 fingers from the centre, and that the equal division of the signs "did not work except for one day".
// Reconstructed: the bore of the onyx, the head at Cancer, the angles offered, the day at the first of Taurus (13 h 9 min).
import { drive, sfx } from '../audio/audio.ts';
import { clock, num, t } from '../i18n.ts';
import type { CastleScene } from '../render/castleScene.ts';
import { CASTLE, CastleSim, type CastleParams } from '../sim/castle.ts';
import type { Ctl, LevelDef, Mark } from '../ui/levelDef.ts';

export const CASTLE_LEVELS = ['8.1', '8.2', '8.3', '8.4'];
const TOL = 300; // every door within five minutes of its hour
const CHAMBER: Ctl = { label: 'chamber', unit: '', options: [0, 1], frac: 0, names: ['chamberNo', 'chamberYes'] };
const ONYX: Ctl = { label: 'onyxBore', unit: 'mm', options: [1.1, 1.3, 1.5, 1.7, 1.9], frac: 1 };
const ANGLE: Ctl = { label: 'pointerAt', unit: 'deg', options: [36, 42, 48, 54, 60], frac: 0 };
const RADIUS: Ctl = { label: 'onyxFromCentre', unit: 'cm', options: [5, 7, 9, 11, 13], frac: 0 };
const ONYX4: Ctl = { label: 'onyxBore', unit: 'mm', options: [1.5, 1.6, 1.7, 1.8], frac: 1, onlyUp: true, fresh: 'newOnyx', hint: 'reamHint' };
const TOP4: Ctl = { label: 'headAtCancer', unit: 'cm', options: [11.0, 12.6, 16.1, 20.8], frac: 1 };
const RADIUS4: Ctl = { label: 'onyxFromCentre', unit: 'cm', options: [9.0, 11.2, 14.3, 17.0], frac: 1 };
/** the day at the first of Taurus in latitude 36 (obliquity 23;35): 13 h 9 min */
const TAURUS = 13.15;

export function castleLevel(id: string, scene: CastleScene): LevelDef<CastleSim> {
  // 1 the float chamber, 2 the mark for the first of Taurus, 3 the night of the longest day, 4 the commission: another city
  const n = Number(id.split('.')[1]);
  let c0: number[] = [];
  const day = n === 2 ? TAURUS : n === 4 ? 15 : 14.5;
  const two = n >= 3;
  const hm = (sec: number): string => clock(sec / 60);
  const params = (c: number[]): CastleParams =>
    n === 1 ? { valve: c[0] === 1, onyx: c[1] / 1000, r: 0.09, top: CASTLE.top, angDay: 0, angNight: -1, dayHours: day }
    : n === 2 ? { valve: true, onyx: 0.0017, r: 0.09, top: CASTLE.top, angDay: c[0], angNight: -1, dayHours: day }
    : n === 3 ? { valve: true, onyx: 0.0017, r: c[0] / 100, top: CASTLE.top, angDay: 0, angNight: 180, dayHours: day }
    : { valve: true, onyx: c[0] / 1000, r: c[2] / 100, top: c[1] / 100, angDay: 0, angNight: 180, dayHours: day };
  return {
    id,
    controls: n === 1 ? [CHAMBER, ONYX] : n === 2 ? [ANGLE] : n === 3 ? [RADIUS] : [ONYX4, TOP4, RADIUS4],
    start: n === 1 ? [0, 1.1] : n === 2 ? [60] : n === 3 ? [5] : [1.5, 12.6, 9.0],
    target: { sec: (two ? 24 : day) * 3600, tol: TOL },
    span: (two ? 26 : 16) * 3600, unit: 'h',
    legend: [['ا', 'legReservoir'], ['ب', 'legTap'], ['ج', 'legRub'], ['د', 'legDastur'], ['ه', 'legOnyx8'], ['و', 'legDoors']],
    primary: 'openTap8',
    quote: n === 2 ? ['q9', 'quoteSrcEd10'] : undefined,
    readouts: [['doorsOpen', (s) => num(s.s[2]) + ' / ' + num(12)], ['flowNow', (s) => num((s.s[10] * 3600) / CASTLE.kayl, 1) + ' ' + t('kaylH')]],
    make(c) { c0 = c.slice(); const p = params(c); scene.reset(p); return new CastleSim(p); },
    launch: () => undefined,
    timeToNext: (s) => s.timeToNext(),
    done: (s) => s.s[3] >= 3,
    judge(s) {
      const d12 = s.s[4], n12 = s.s[5], sun = day * 3600;
      const run = { c: c0, t: two ? (n12 >= 0 ? n12 : null) : d12 >= 0 ? d12 : null, r: [s.s[6], s.s[7], s.s[11], d12] };
      if (d12 < 0) return { ok: false, text: t('rCsNever'), run };
      if (s.s[6] > TOL) {
        if (!s.p.valve) {
          const e = s.events.filter((x) => x.kind === 'door');
          return { ok: false, text: t('rCsUneven', { a: hm(s.s[11]), w: hm(sun / 12), b: hm(e[11].t - e[10].t) }), run };
        }
        return { ok: false, text: t(d12 < sun ? 'rCsEarly' : 'rCsLate', { t: hm(d12), d: hm(Math.abs(d12 - sun)) }), run };
      }
      if (!two) return { ok: true, text: t(n === 1 ? 'rCsOk1' : 'rCsOk2', { t: hm(d12), e: num(s.s[6] / 60, 1) }), run };
      if (n12 < 0) return { ok: false, text: t('rCsNightNever'), run };
      if (s.s[7] > TOL) return { ok: false, text: t(n12 < 86400 ? 'rCsNightEarly' : 'rCsNightLate', { t: hm(n12), d: hm(Math.abs(n12 - 86400)) }), run };
      return { ok: true, text: t(n === 3 ? 'rCsOk3' : 'rCsCom', { t: hm(d12), u: hm(n12) }), run };
    },
    marks(s) {
      const out: Mark[] = [];
      for (const e of s.events) {
        if (e.kind === 'door') out.push({ t: e.t, cls: 'whistle', glyph: '▯' });
        else if (e.kind === 'sunset') out.push({ t: e.t, cls: 'now', glyph: '☾' });
      }
      return out;
    },
    voice(k) { if (k === 'door') sfx.doors(); else if (k === 'sunset') sfx.spill(); },
    sound(s, real, running) { drive(running && s.s[10] > 0 && s.s[3] < 3 ? (real ? 0.1 : 0.07) : 0, 0); },
    update: (s, dt) => scene.update(s, dt),
    layout: (x, y, w, h) => scene.layout(x, y, w, h),
    nb: n === 1
      ? { heads: ['nbChamber', 'nbHole', 'nbFirstDoor', 'nbLastDoor'], row: (r) => [t(r.c[0] ? 'yes' : 'no'), num(r.c[1], 1), r.r[2] >= 0 ? hm(r.r[2]) : '—', r.r[3] >= 0 ? hm(r.r[3]) : '—'] }
      : n === 2
        ? { heads: ['nbAngle', 'nbLastDoor', 'nbWorst8'], row: (r) => [num(r.c[0]) + '°', r.r[3] >= 0 ? hm(r.r[3]) : '—', num(r.r[0] / 60, 1)] }
        : n === 3
          ? { heads: ['nbRadius', 'nbLastDoor', 'nbNightDoor'], row: (r) => [num(r.c[0]), r.r[3] >= 0 ? hm(r.r[3]) : '—', r.t == null ? '—' : hm(r.t)] }
          : { heads: ['nbHole', 'nbHead8', 'nbRadius', 'nbLastDoor', 'nbNightDoor'], row: (r) => [num(r.c[0], 1), num(r.c[1], 1), num(r.c[2], 1), r.r[3] >= 0 ? hm(r.r[3]) : '—', r.t == null ? '—' : hm(r.t)] },
  };
}
