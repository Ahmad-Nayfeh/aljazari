// Machine 2, the tipping bucket and the wine servant: its levels. Numbers are reconstructions (HISTORY_NOTES.md).
import { drive, sfx } from '../audio/audio.ts';
import { clock, num, span, t } from '../i18n.ts';
import type { KaffaScene } from '../render/kaffaScene.ts';
import { KaffaSim, SERVANT } from '../sim/kaffa.ts';
import type { LevelDef, Mark } from '../ui/levelDef.ts';

export const KAFFA_LEVELS = ['2.1', '2.2', '2.3', '2.4'];
export const HEADS_CM = [5, 15, 25, 35, 45];
const GUESTS = 4, EIGHTH = 450, WASTE_ML = 60;
export const TANK = { tankArea: 0.024, deadHead: 0.02 };
export const AXLES_MM = [26, 28, 30, 32, 34];
export const DRIPS_MM = [0.7, 0.8, 0.9, 1.0, 1.1, 1.2];
export const COUNTERS_G = [150, 300, 500, 700, 900];
const FAST_DRIP = 2.4; // mm: levels 2.1 and 2.3 are about the bucket and the hook, not about waiting
const LEG: [string, string][] = [['ا', 'legTank'], ['ب', 'legKaffa'], ['ج', 'legTrough'], ['د', 'legServant'], ['ه', 'legHook']];

export function kaffaLevel(id: string, scene: KaffaScene): LevelDef<KaffaSim> {
  const n = Number(id.split('.')[1]);
  let cur = 0, all: number[] = [];
  const ev = (s: KaffaSim, kind: string, k = 0): { t: number; value?: number } | undefined => s.events.filter((e) => e.kind === kind)[k];
  const mL = (v: number): string => num(v) + ' ' + t('ml');
  /** level 2.4: what is wrong with the servings so far ('' if nothing) */
  const wrong = (s: KaffaSim): string => {
    const outs = s.events.filter((e) => e.kind === 'out');
    for (let i = 0; i < outs.length; i++) {
      const d = outs[i].t - (i + 1) * EIGHTH;
      if (Math.abs(d) > 30) return t(d < 0 ? 'rServEarly' : 'rServLate', { k: num(i + 1), t: clock(outs[i].t), d: span(d) });
      if ((outs[i].value ?? 0) < 280) return t('rServThin', { k: num(i + 1), v: num(outs[i].value ?? 0) });
    }
    return '';
  };
  const onTime = (s: KaffaSim): boolean => { const a = ev(s, 'tip'); return !!a && Math.abs(a.t - 450) <= 10; };
  return {
    id,
    controls: n === 4 ? [{ label: 'dripHole', unit: 'mm', options: DRIPS_MM, frac: 1 }, { label: 'tankHead', unit: 'cm', options: HEADS_CM, frac: 0 }, { label: 'axle', unit: 'mm', options: AXLES_MM, frac: 0 }, { label: 'counter', unit: 'g', options: COUNTERS_G, frac: 0 }] : [n === 1 ? { label: 'axle', unit: 'mm', options: AXLES_MM, frac: 0 } : n === 2 ? { label: 'dripHole', unit: 'mm', options: DRIPS_MM, frac: 1 } : { label: 'counter', unit: 'g', options: COUNTERS_G, frac: 0 }],
    start: n === 4 ? [1.2, 5, 26, 300] : [n === 1 ? 26 : n === 2 ? 0.7 : 300],
    target: n === 2 ? { sec: 450, tol: 10 } : n === 4 ? { sec: EIGHTH * GUESTS, tol: 30 } : null,
    span: n === 2 ? 1080 : n === 4 ? EIGHTH * GUESTS + 180 : 100, unit: n === 2 || n === 4 ? 'min' : 's',
    legend: n >= 3 ? LEG.slice(1) : LEG.slice(0, 3),
    primary: 'openTap',
    quote: n === 1 ? ['q1', 'quoteSrcMs24'] : n === 4 ? ['q4', 'quoteSrcEd306'] : undefined,
    readouts: n === 4 ? [['inGlass', (s) => mL(s.s[6] * 1e6)], ['tankLevel', (s) => num(s.s[0] * 100, 1) + ' ' + t('cm')]] : n === 3 ? [['inGlass', (s) => mL(s.s[6] * 1e6)]] : n === 2 ? [['inBucket', (s) => mL(s.s[1] * 1e6)], ['tankLevel', (s) => num(s.s[0] * 100, 1) + ' ' + t('cm')]] : [['inBucket', (s) => mL(s.s[1] * 1e6)]],
    make(c) {
      cur = c[0]; all = c.slice();
      const pivot = n === 1 ? cur / 1000 : n === 4 ? c[2] / 1000 : 0.03;
      const counter = n === 3 ? cur / 1000 : n === 4 ? c[3] / 1000 : 0;
      scene.view = n >= 3 ? 'low' : 'top';
      scene.pivot = pivot;
      scene.counter = n >= 3 ? counter : 0.7;
      scene.wine = true;
      scene.reset();
      if (n === 4) return new KaffaSim({ tankArea: TANK.tankArea, deadHead: c[1] / 100, tankDepth: 0.08, drip: cur / 1000, pivot, counter, guests: GUESTS });
      return new KaffaSim({ ...TANK, tankDepth: n === 2 ? 0.08 : 0.1, drip: (n === 2 ? cur : FAST_DRIP) / 1000, pivot, counter });
    },
    launch: () => undefined,
    timeToNext: (s) => s.timeToNext(),
    done(s) {
      const after = (kind: string, k: number, wait: number): boolean => { const e = ev(s, kind, k); return !!e && s.t > e.t + wait; };
      if (s.t > 5400) return true;
      if (n === 4) return after('out', GUESTS - 1, 2.5) || after('tankEmpty', 0, 20) || after('overflow', 0, 4) || (s.s[9] === 0 && s.s[6] >= SERVANT.glassCap && after('tip', 0, 30)) || (!!ev(s, 'out') && wrong(s) !== '' && s.s[9] === 0 && s.s[5] < 1e-7);
      if (n === 1) return after('back', 0, 1.5) || after('overflow', 0, 4);
      if (n === 2) return after('back', onTime(s) ? 1 : 0, 1.5) || after('overflow', 0, 4);
      return after('out', 0, 2.5) || (s.s[9] === 0 && after('back', 1, 9));
    },
    judge(s) {
      const tip = ev(s, 'tip');
      if (n === 4) {
        const outs = s.events.filter((e) => e.kind === 'out'), spilt = s.s[10] * 1e6, w = wrong(s);
        const worst = outs.reduce((a, e, i) => Math.max(a, Math.abs(e.t - (i + 1) * EIGHTH)), 0);
        const run = { c: all, t: outs[0] ? outs[0].t : null, r: [outs.length, worst, spilt] };
        if (!tip) return { ok: false, text: t(ev(s, 'tankEmpty') ? 'rTankDry' : 'rBrim'), run };
        if (!outs.length) return { ok: false, text: t('rNeverLeft'), run };
        if (w) return { ok: false, text: w, run };
        if (outs.length < GUESTS) return { ok: false, text: t(ev(s, 'tankEmpty') ? 'rTankDry' : 'rNeverLeft'), run };
        if (spilt > WASTE_ML) return { ok: false, text: t('rWaste', { v: num(spilt) }), run };
        return { ok: true, text: t('rBanquet', { w: span(worst), v: num(spilt) }), run };
      }
      if (n === 1) {
        if (!tip) return { ok: false, text: t('rBrim'), run: { c: [cur], t: null, r: [-1] } };
        const v = tip.value ?? 0, ok = Math.abs(v - 300) <= 15;
        return { ok, text: t(ok ? 'rTipOk' : v < 300 ? 'rTipSmall' : 'rTipBig', { v: num(v) }), run: { c: [cur], t: tip.t, r: [v] } };
      }
      if (n === 2) {
        if (!tip) return { ok: false, text: t('rBrim'), run: { c: [cur], t: null, r: [-1] } };
        const d = tip.t - 450, t2 = ev(s, 'tip', 1);
        if (Math.abs(d) > 10) return { ok: false, text: t(d < 0 ? 'rT1Early' : 'rT1Late', { t: clock(tip.t), d: span(d) }), run: { c: [cur], t: tip.t, r: [-1] } };
        const gap = t2 ? t2.t - tip.t : -1;
        return { ok: !!t2, text: t('rT1Ok', { t: clock(tip.t) }) + (t2 ? ' ' + t('rSecond', { d: span(gap - tip.t) }) : ''), run: { c: [cur], t: tip.t, r: [gap] } };
      }
      const out = ev(s, 'out'), glass = s.s[6] * 1e6, spilt = s.s[10] * 1e6;
      const run = { c: [cur], t: out ? out.t : null, r: [glass, spilt] };
      if (!out) return { ok: false, text: t('rNeverLeft'), run };
      if (!tip || out.t < tip.t) return { ok: false, text: t('rGoneEmpty'), run };
      if (glass >= 280) return { ok: true, text: t('rServed', { v: num(glass) }), run };
      return { ok: false, text: t('rLeftEarly', { v: num(glass), s: num(Math.max(0, 300 - glass)) }), run };
    },
    interim: n === 4 ? (s) => { const k = s.events.filter((e) => e.kind === 'out').length; return k > 0 && k < GUESTS ? t('rGlassK', { k: num(k), n: num(GUESTS) }) : ''; } : n === 2 ? (s) => (onTime(s) && ev(s, 'back') ? t('rT1Wait', { t: clock(ev(s, 'tip')!.t) }) : '') : undefined,
    marks(s) {
      const out: Mark[] = [];
      for (const e of s.events) {
        if (e.kind === 'tip') out.push({ t: e.t, cls: 'now', glyph: '◆' });
        else if (e.kind === 'out') out.push({ t: e.t, cls: 'whistle', glyph: '❖' });
      }
      return out;
    },
    voice(k) {
      if (k === 'tip') sfx.pour();
      else if (k === 'back' || k === 'release') sfx.tick();
      else if (k === 'out') sfx.doors();
      else if (k === 'return') sfx.clink();
      else if (k === 'overflow') sfx.gurgle();
    },
    sound(s, real, running) {
      if (!running) { drive(0, 0); return; }
      const pour = Math.min(1, (s.qPour + s.qPipe) * 1.5e4);
      drive(real ? Math.max(pour, s.qDrip > 2.5e-6 ? 0.3 : s.qDrip > 0 ? 0.08 : 0) : 0.15, 0);
    },
    update: (s, dt) => scene.update(s, dt),
    layout: (x, y, w, h) => scene.layout(x, y, w, h),
    nb: n === 4
      ? { heads: ['nbHole', 'nbHead', 'nbAxle', 'nbCounter', 'nbServed', 'nbWorst', 'nbSpilt'], row: (r) => [num(r.c[0], 1), num(r.c[1]), num(r.c[2]), num(r.c[3]), num(r.r[0]), span(r.r[1]), num(r.r[2])] }
      : n === 1
      ? { heads: ['nbAxle', 'nbTip'], row: (r) => [num(r.c[0]) + ' ' + t('mm'), r.r[0] < 0 ? '—' : mL(r.r[0])] }
      : n === 2
        ? { heads: ['nbHole', 'nbFirst', 'nbGap'], row: (r) => [num(r.c[0], 1) + ' ' + t('mm'), r.t == null ? '—' : clock(r.t), r.r[0] < 0 ? '—' : clock(r.r[0])], plot: { x: (r) => r.c[0], min: 0.6, max: 1.3, caption: 'nbPlot2' } }
        : { heads: ['nbCounter', 'nbGlass', 'nbSpilt'], row: (r) => [num(r.c[0]) + ' ' + t('g'), mL(r.r[0]), mL(r.r[1])] },
  };
}
void SERVANT;
