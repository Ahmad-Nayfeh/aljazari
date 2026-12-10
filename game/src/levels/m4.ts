// Machine 4, the fountain of the two tipping buckets: its levels. Numbers are reconstructions (HISTORY_NOTES.md).
import { drive, sfx } from '../audio/audio.ts';
import { clock, num, span, t } from '../i18n.ts';
import type { FountainScene } from '../render/fountainScene.ts';
import { FOUNT, FountainSim } from '../sim/fountain.ts';
import type { Ctl, LevelDef, Mark } from '../ui/levelDef.ts';

export const FOUNTAIN_LEVELS = ['4.1', '4.2', '4.3', '4.4', '4.5'];
export const NOZZLES_MM = [6, 7, 8, 9, 10, 12];
export const HOLES_MM = [2.5, 3, 3.5, 4, 4.5, 5];
export const TANK_SIDES_CM = [7, 10, 14, 20, 28];
export const BLEEDS_MM = [0.7, 0.8, 0.9, 1.0, 1.1, 1.2];
const NOZZLE: Ctl = { label: 'nozzle', unit: 'mm', options: NOZZLES_MM, frac: 0 };
const HOLES: Ctl = { label: 'holes6', unit: 'mm', options: HOLES_MM, frac: 1 };
const TANK: Ctl = { label: 'tankSide', unit: 'cm', options: TANK_SIDES_CM, frac: 0 };
const BLEED: Ctl = { label: 'bleedOnyx', unit: 'mm', options: BLEEDS_MM, frac: 1 };
const RISE_MIN = 1.2, REACH_MIN = 1.1, DIE_MAX = 30, HOUR = 3600;

export function fountainLevel(id: string, scene: FountainScene): LevelDef<FountainSim> {
  // 1 the upright rod, 2 the six polo-sticks, 3 the changeover, 4 the equal hour, 5 the commission
  const n = Number(id.split('.')[1]);
  const TOL = n === 5 ? 120 : 60;
  let c0: number[] = [], stillAt = -1;
  const all = (s: FountainSim, kind: string): { t: number; value?: number }[] => s.events.filter((e) => e.kind === kind);
  const m = (v: number, f = 2): string => num(v, f) + ' ' + t('meter');
  const litres = (v: number): string => num(v * 1000, 1) + ' ' + t('litre');
  const wasted = (s: FountainSim): number => s.s[7] + s.s[11];
  return {
    id,
    controls: n === 1 ? [NOZZLE] : n === 2 ? [HOLES] : n === 3 ? [TANK] : n === 4 ? [BLEED] : [NOZZLE, HOLES, TANK, BLEED],
    start: n === 1 ? [12] : n === 2 ? [5] : n === 3 ? [28] : n === 4 ? [0.7] : [12, 5, 28, 0.7],
    target: n === 4 ? { sec: HOUR, tol: TOL } : null,
    span: n <= 2 ? 90 : n === 3 ? 720 : 2 * HOUR + 600, unit: n <= 2 ? 's' : 'min',
    legend: [['ا', 'legFunnel'], ...(n >= 3 ? [['ب', 'legBuckets'] as [string, string]] : []), ['ج', 'legComp'], ['د', 'legHead'], ['ه', 'legPool']],
    primary: 'openSupply',
    quote: n === 4 ? ['q6', 'quoteSrcEd394'] : undefined,
    readouts: n === 2
      ? [['reach', (s) => m(s.reach)]]
      : n === 1
        ? [['rise', (s) => m(s.rise)]]
        : [['shapeNow', (s) => (s.side === 1 ? t('rodWord') + ' ' + m(s.rise) : t('arcsWord') + ' ' + m(s.reach))]],
    make(c) {
      c0 = c.slice(); stillAt = -1;
      const side = (n === 3 ? c[0] : n === 5 ? c[2] : n <= 2 ? 7 : 10) / 100;
      scene.only = n === 1 ? 1 : n === 2 ? -1 : 0;
      scene.reset();
      return new FountainSim({
        supply: n === 5 ? 0.4e-3 : 0.25e-3,
        nozzle: (n === 1 ? c[0] : n === 5 ? c[0] : 8) / 1000,
        holes: (n === 2 ? c[0] : n === 5 ? c[1] : 3.5) / 1000,
        tank: side * side,
        bleed: (n === 4 ? c[0] : n === 5 ? c[3] : 1.0) / 1000,
        only: n === 1 ? 1 : n === 2 ? -1 : 0,
        bucketStart: n === 3 ? 0.85 : 0,
      });
    },
    launch: () => undefined,
    timeToNext: (s) => s.timeToNext(),
    done(s) {
      const last = s.events[s.events.length - 1];
      if (n <= 2) {
        if (s.settled() && s.t > 3) { if (stillAt < 0) stillAt = s.t; } else stillAt = -1;
        return (stillAt >= 0 && s.t > stillAt + 3) || s.t > 600;
      }
      const died = all(s, 'died');
      if (n === 3) return (died.length >= 1 && s.t > died[0].t + 2) || s.t > 3000;
      if (died.length >= 2 && !!last && s.t > died[1].t + 2) return true;
      // a first hour that is already wrong ends the run at the first changeover
      const tip = all(s, 'tip')[0];
      return (!!tip && Math.abs(tip.t - HOUR) > TOL && died.length >= 1 && s.t > died[0].t + 2) || s.t > 4 * HOUR;
    },
    judge(s) {
      const over = s.s[7] > 0, out = s.s[11] > 0;
      if (n === 1) {
        const r = s.rise, ok = !over && r >= RISE_MIN;
        return { ok, text: t(over ? 'rJetOver' : ok ? 'rJetOk' : 'rJetLow', { h: m(r) }), run: { c: c0, t: null, r: [r, over ? 1 : 0] } };
      }
      if (n === 2) {
        const r = s.reach, ok = !over && !out && r >= REACH_MIN;
        return { ok, text: t(over || out ? 'rArcOut' : ok ? 'rArcOk' : 'rArcShort', { h: m(r) }), run: { c: c0, t: null, r: [r, over || out ? 1 : 0] } };
      }
      const died = all(s, 'died'), tips = all(s, 'tip');
      if (n === 3) {
        const d = died[0]?.value ?? 999, ok = !over && d <= DIE_MAX;
        return { ok, text: t(over ? 'rSwapOver' : ok ? 'rSwapOk' : 'rSwapSlow', { d: span(d), w: litres(s.s[7]) }), run: { c: c0, t: tips[0]?.t ?? null, r: [d, s.s[7] * 1000] } };
      }
      const t1 = tips[0]?.t ?? null, t2 = tips[1] ? tips[1].t - (all(s, 'switch')[0]?.t ?? 0) : null;
      const meas = all(s, 'measure');
      const run = { c: c0, t: t1, r: [t2 ?? -1, meas[0]?.value ?? 0, meas[1]?.value ?? 0, Math.max(died[0]?.value ?? 0, died[1]?.value ?? 0), wasted(s) * 1000] };
      if (t1 == null) return { ok: false, text: '', run };
      const d1 = t1 - HOUR;
      if (n === 4) {
        if (Math.abs(d1) > TOL) return { ok: false, text: t(d1 < 0 ? 'rHourEarly' : 'rHourLate', { t: clock(t1), d: span(d1) }), run };
        return { ok: t2 != null, text: t('rHourOk', { t: clock(t1), d: clock(t2 ?? 0) }), run };
      }
      // the commission: every fault is named, the first one that matters first
      if (over) return { ok: false, text: t('rComOver', { w: litres(s.s[7]) }), run };
      if ((meas[0]?.value ?? 0) < RISE_MIN) return { ok: false, text: t('rJetLow', { h: m(meas[0]?.value ?? 0) }), run };
      if (Math.abs(d1) > TOL) return { ok: false, text: t(d1 < 0 ? 'rHourEarly' : 'rHourLate', { t: clock(t1), d: span(d1) }), run };
      if (out) return { ok: false, text: t('rArcOut', { h: m(meas[1]?.value ?? s.reach) }), run };
      if (meas.length > 1 && (meas[1].value ?? 0) < REACH_MIN) return { ok: false, text: t('rArcShort', { h: m(meas[1].value ?? 0) }), run };
      const slow = Math.max(died[0]?.value ?? 0, died[1]?.value ?? 0);
      if (slow > DIE_MAX) return { ok: false, text: t('rSwapSlow', { d: span(slow), w: '' }), run };
      return { ok: died.length >= 2, text: t('rFountOk', { h: m(meas[0]?.value ?? 0), r: m(meas[1]?.value ?? 0), d: span(slow) }), run };
    },
    interim: n >= 4 ? (s) => { const k = all(s, 'switch').length; return k === 1 ? t('rShape2') : ''; } : undefined,
    marks(s) {
      const outM: Mark[] = [];
      for (const e of s.events) {
        if (e.kind === 'tip') outM.push({ t: e.t, cls: 'now', glyph: '◆' });
        else if (e.kind === 'died') outM.push({ t: e.t, cls: 'whistle', glyph: '❖' });
      }
      return outM;
    },
    voice(k) {
      if (k === 'tip') sfx.pour();
      else if (k === 'switch') sfx.doors();
      else if (k === 'jet') sfx.launch();
      else if (k === 'overflow' || k === 'outside') sfx.gurgle();
    },
    sound(s, real, running) {
      if (!running) { drive(0, 0); return; }
      const z = s.s[0] > s.s[1] ? s.s[0] : s.s[1];
      drive(real ? Math.min(1, 0.25 + z * 0.4) : 0.15, 0);
    },
    update: (s, dt) => scene.update(s, dt),
    layout: (x, y, w, h) => scene.layout(x, y, w, h),
    nb: n === 1
      ? { heads: ['nbNozzle', 'nbRise'], row: (r) => [num(r.c[0]) + ' ' + t('mm'), r.r[1] ? '✕' : m(r.r[0])] }
      : n === 2
        ? { heads: ['nbHoles', 'nbReach'], row: (r) => [num(r.c[0], 1) + ' ' + t('mm'), r.r[1] ? '✕' : m(r.r[0])] }
        : n === 3
          ? { heads: ['nbTank', 'nbDied', 'nbSpilt'], row: (r) => [num(r.c[0]) + ' ' + t('cm'), span(r.r[0]), num(r.r[1], 1) + ' ' + t('litre')] }
          : n === 4
            ? { heads: ['nbHole', 'nbFirstHour', 'nbSecondHour'], row: (r) => [num(r.c[0], 1) + ' ' + t('mm'), r.t == null ? '—' : clock(r.t), r.r[0] < 0 ? '—' : clock(r.r[0])], plot: { x: (r) => r.c[0], min: 0.6, max: 1.3, caption: 'nbPlot4' } }
            : { heads: ['nbNozzle', 'nbHoles', 'nbTank', 'nbHole', 'nbFirstHour', 'nbRise', 'nbReach'], row: (r) => [num(r.c[0]), num(r.c[1], 1), num(r.c[2]), num(r.c[3], 1), r.t == null ? '—' : clock(r.t), num(r.r[1], 2), num(r.r[2], 2)] },
  };
}
void FOUNT;
