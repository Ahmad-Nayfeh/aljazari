// Machine 12, the pitcher of hot, cold and mixed water: its levels. From the text (III.1): the brass pitcher, the two copper plates
// a finger apart (and his first try with one plate, when "the hot went cold and the cold lukewarm"), the two funnels, the
// deflector on its axle with one edge weighted, the float with its lug and the cross-piece, the walnut with its rod, about five
// holes from each chamber into the spout, the two air pipes ending in two holes in the handle, one above the other, and what the
// servant does with his finger. Reconstructed: every size and weight, the temperatures, the heat-transfer figures, the holes' width.
import { sfx } from '../audio/audio.ts';
import { num, t } from '../i18n.ts';
import type { PitcherScene } from '../render/pitcherScene.ts';
import { PitcherSim, sealDia, type PitcherParams } from '../sim/pitcher.ts';
import type { Ctl, LevelDef, Mark } from '../ui/levelDef.ts';

export const PITCHER_LEVELS = ['12.1', '12.2', '12.3', '12.4'];
const GAP: Ctl = { label: 'gapPlates', unit: '', options: [0, 0.5, 1, 2], frac: 1, names: ['gapOne', 'gapHalf', 'gapCm', 'gapFinger'] };
const LUG: Ctl = { label: 'lugLen', unit: 'cm', options: [1, 1.5, 2, 3, 4], frac: 1 };
const WEIGHT: Ctl = { label: 'edgeWeight', unit: '', options: [0.25, 1, 2, 4], frac: 2, names: ['wQuarter', 'wOne', 'wTwo', 'wFour'] };
const HOLED: Ctl = { label: 'holeDia', unit: 'mm', options: [1, 1.5, 2, 2.5, 4], frac: 1 };
const HOLES: Ctl = { label: 'holeEach', unit: '', options: [3, 5, 7], frac: 0 };
const HOT: Ctl = { label: 'hotPoured', unit: 'degC', options: [65, 80, 95], frac: 0 };
const HOTHOLES: Ctl = { label: 'hotHoles', unit: '', options: [2, 4, 5, 6, 7], frac: 0 };
const WARM = [35, 43], HOTMIN = 55, COLDMAX = 15, QUICK = 20, DRY = 5e-6;

export function pitcherLevel(id: string, scene: PitcherScene): LevelDef<PitcherSim> {
  // 1 one plate or two, 2 the deflector, 3 the holes, 4 the commission: the prince's table
  const n = Number(id.split('.')[1]);
  let c0: number[] = [];
  const base: PitcherParams = { gap: 2, hot: 90, cold: 8, lug: 2, weight: 1, holeD: 2, holesH: 5, holesC: 5, fill: 0, meal: 0, serve: 0 };
  const params = (c: number[]): PitcherParams =>
    n === 1 ? { ...base, gap: c[0], meal: 1800 }
    : n === 2 ? { ...base, fill: 1, lug: c[0], weight: c[1] }
    : n === 3 ? { ...base, hot: 70, cold: 10, holeD: c[0], holesH: c[1], holesC: c[1], serve: 1 }
    : { ...base, gap: c[0], hot: c[1], holesH: c[2], meal: 2400, serve: 1 };
  const deg = (v: number): string => num(v, 0) + '°';
  return {
    id,
    controls: n === 1 ? [GAP] : n === 2 ? [LUG, WEIGHT] : n === 3 ? [HOLED, HOLES] : [GAP, HOT, HOTHOLES],
    start: n === 1 ? [0] : n === 2 ? [1, 4] : n === 3 ? [4, 7] : [0, 65, 5],
    target: null,
    span: n === 1 ? 1800 : n === 2 ? 45 : n === 3 ? 70 : 2480, unit: n === 1 || n === 4 ? 'min' : 's',
    legend: [['ا', 'legColdCh'], ['ب', 'legHotCh'], ['ج', 'legPlates'], ['د', 'legDeflector'], ['ه', 'legFloatLug'], ['و', 'legWalnut'], ['ز', 'legAirHoles'], ['ح', 'legSpout12']],
    primary: n === 2 ? 'pourIn' : n === 3 ? 'serveNow' : 'startMeal',
    quote: n === 1 ? ['q13', 'quoteSrcEd316'] : undefined,
    readouts: [
      ['hotNow', (s) => (s.s[1] > 1e-6 ? deg(s.s[3]) : '—')],
      ['coldNow', (s) => (s.s[0] > 1e-6 ? deg(s.s[2]) : '—')],
      n === 2
        ? ['inColdCh', (s) => num(s.s[0] * 1e6, 0) + ' ' + t('ml')]
        : ['streamNow', (s) => { const q = s.s[10] + s.s[11]; return q > 1e-7 ? deg((s.s[10] * s.s[2] + s.s[11] * s.s[3]) / q) : '—'; }],
    ],
    make(c) { c0 = c.slice(); const p = params(c); scene.reset(p); return new PitcherSim(p); },
    launch: () => undefined,
    timeToNext: (s) => s.timeToNext(),
    done: (s) => s.s[24] === 1,
    judge(s) {
      const st = s.s, p = s.p;
      const run = { c: c0, t: null, r: [n < 3 ? st[3] : st[30], n < 3 ? st[2] : st[29], s.temp(0), st[20], st[15] * 1e6, st[28], st[0] * 1e6, s.temp(1), s.temp(2)] };
      const h = num(n < 3 ? st[3] : s.temp(1), 1), c = num(n < 3 ? st[2] : s.temp(2), 1);
      if (n === 1) {
        if (p.gap === 0) return { ok: false, text: t('rPtOne', { h, c }), run };
        if (st[2] > COLDMAX || st[3] < 60) return { ok: false, text: t('rPtThin', { h, c }), run };
        return { ok: true, text: t('rPtOk1', { h, c }), run };
      }
      if (n === 2) {
        if (st[25] === 4) return { ok: false, text: t('rPtLight'), run };
        if (st[25] === 3) return { ok: false, text: t('rPtLong'), run };
        if (st[25] === 1) return { ok: false, text: t('rPtDrown', { d: num(s.needs * 100, 1) }), run };
        if (st[25] === 2) return { ok: false, text: t('rPtShort'), run };
        return { ok: true, text: t('rPtOk2', { t: num(st[28], 0), v: num(st[0] * 1e6, 0) }), run };
      }
      const w = num(s.temp(0), 1), v = num(st[15] * 1e6, 0);
      if (st[15] > DRY) {
        const nn = p.holeD / 1000 > sealDia(p.holesH) ? p.holesH : p.holesC;
        return { ok: false, text: t('rPtLeak', { d: num(p.holeD, 1), n: num(nn), m: num(sealDia(nn) * 1000, 1), v, h, c }), run };
      }
      if (st[12] < 299e-6) return { ok: false, text: t('rPtSlowOut', { v: num(st[12] * 1e6, 0) }), run };
      if (st[20] > QUICK) return { ok: false, text: t('rPtSlow', { t: num(st[20], 1) }), run };
      if (n === 4 && p.gap === 0) return { ok: false, text: t('rPtOne4', { h, c }), run };
      if (s.temp(1) < HOTMIN) return { ok: false, text: t('rPtHotLow', { h }), run };
      if (s.temp(2) > COLDMAX) return { ok: false, text: t('rPtColdHigh', { c }), run };
      if (s.temp(0) < WARM[0]) return { ok: false, text: t('rPtMixCold', { w }), run };
      if (s.temp(0) > WARM[1]) return { ok: false, text: t('rPtMixHot', { w }), run };
      return { ok: true, text: t(n === 3 ? 'rPtOk3' : 'rPtCom', { w, h, c, v: num(st[15] * 1e6, 1), t: num(st[20], 1) }), run };
    },
    marks(s) {
      const out: Mark[] = [];
      for (const e of s.events) {
        if (e.kind === 'click' || e.kind === 'pour') out.push({ t: e.t, cls: 'whistle', glyph: e.kind === 'click' ? '◆' : '▾' });
        else if (e.kind === 'spill' || (e.kind === 'rod' && s.s[25] > 0)) out.push({ t: e.t, cls: 'now', glyph: '✕' });
      }
      return out;
    },
    voice(k) { if (k === 'click') sfx.valve(); else if (k === 'rod') sfx.tick(); else if (k === 'pour') sfx.pour(); else if (k === 'spill') sfx.spill(); else if (k === 'slow') sfx.drip(); },
    sound: () => undefined,
    update: (s, dt) => scene.update(s, dt),
    layout: (x, y, w, h) => scene.layout(x, y, w, h),
    nb: n === 1
      ? { heads: ['nbGap12', 'nbHotEnd', 'nbColdEnd'], row: (r) => [num(r.c[0], 1), num(r.r[0], 0), num(r.r[1], 0)] }
      : n === 2
        ? { heads: ['nbLug', 'nbWeight12', 'nbColdMl', 'nbClick'], row: (r) => [num(r.c[0], 1), num(r.c[1], 2), num(r.r[6], 0), r.r[5] < 0 ? '—' : num(r.r[5], 0)] }
        : n === 3
          ? { heads: ['nbHoleD', 'nbHoles', 'nbWarmS', 'nbHotEnd', 'nbColdEnd', 'nbNone'], row: (r) => [num(r.c[0], 1), num(r.c[1]), num(r.r[3], 0), num(r.r[7], 0), num(r.r[8], 0), num(r.r[4], 0)] }
          : { heads: ['nbGap12', 'nbPoured', 'nbHotHoles', 'nbWarmT', 'nbHotEnd', 'nbColdEnd'], row: (r) => [num(r.c[0], 1), num(r.c[1]), num(r.c[2]), num(r.r[2], 0), num(r.r[7], 0), num(r.r[8], 0)] },
  };
}
