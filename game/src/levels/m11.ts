// Machine 11, the ladle machines: their levels. From the text (V.1, V.2): the pool, the stanchions, the lantern wheel whose rungs
// are about a small span apart, the wooden ladle of about 30 Baghdadi ratls whose stem is a channel, "slightly above the
// horizontal", the quarter-wheel with teeth at the rungs' spacing, the two toothed wheels, the vertical axle, the lever and the
// animal; the ladle falling back "with great force"; two ladles a quarter-turn apart, and "it is possible with four".
// Reconstructed: every length, the numbers of teeth, the animal's pace and pull, the efficiency, the size of the stem.
import { drive, sfx } from '../audio/audio.ts';
import { num, t } from '../i18n.ts';
import type { LadleScene } from '../render/ladleScene.ts';
import { LadleSim, type LadleParams } from '../sim/ladle.ts';
import type { Ctl, LevelDef, Mark } from '../ui/levelDef.ts';

export const LADLE_LEVELS = ['11.1', '11.2', '11.3', '11.4'];
const TEETH: Ctl = { label: 'quarterTeeth', unit: 'toothU', options: [3, 4, 5, 6, 7], frac: 0 };
const NW: Ctl = { label: 'animalWheel', unit: 'toothU', options: [12, 18, 24, 36, 48], frac: 0 };
const LEVER: Ctl = { label: 'leverLen', unit: 'metre', options: [1.5, 2.0, 2.5, 3.0], frac: 1 };
const LADLES: Ctl = { label: 'ladleCount', unit: '', options: [1, 2, 3, 4], frac: 0 };
const SPACING: Ctl = { label: 'quarterApart', unit: 'deg', options: [45, 60, 90, 120, 180], frac: 0 };
const TEETH4: Ctl = { label: 'quarterTeeth', unit: 'toothU', options: [3, 4, 5], frac: 0 };
const NW4: Ctl = { label: 'animalWheel', unit: 'toothU', options: [24, 36, 48], frac: 0 };
const LADLES4: Ctl = { label: 'ladleCount', unit: '', options: [2, 3, 4], frac: 0 };
const NEED = [11, 75, 300, 280]; // 11.1: litres from each lift; the others: litres a minute

export function ladleLevel(id: string, scene: LadleScene): LevelDef<LadleSim> {
  // 1 the quarter-wheel's teeth, 2 the animal's wheel and lever, 3 more ladles, 4 the commission: a lower bank, more water
  const n = Number(id.split('.')[1]);
  let c0: number[] = [];
  const base: LadleParams = { teeth: 5, rungs: 20, nw: 24, lever: 2.5, ladles: 1, spacing: 90, rest: 60, pull: 300, runFor: 120 };
  const params = (c: number[]): LadleParams =>
    n === 1 ? { ...base, teeth: c[0] }
    : n === 2 ? { ...base, nw: c[0], lever: c[1] }
    : n === 3 ? { ...base, nw: 36, lever: 2, ladles: c[0], spacing: c[1] }
    : { ...base, rest: 48, teeth: c[0], nw: c[1], lever: c[2], ladles: c[3] };
  return {
    id,
    controls: n === 1 ? [TEETH] : n === 2 ? [NW, LEVER] : n === 3 ? [LADLES, SPACING] : [TEETH4, NW4, LEVER, LADLES4],
    start: n === 1 ? [3] : n === 2 ? [12, 3.0] : n === 3 ? [1, 45] : [5, 24, 3.0, 2],
    target: null,
    span: 120, unit: 's',
    legend: [['ا', 'legPool'], ['ب', 'legLadle'], ['ج', 'legLantern'], ['د', 'legQuarter'], ['ه', 'legTwoWheels'], ['و', 'legAnimal'], ['ز', 'legSaqiya']],
    primary: 'driveAnimal',
    quote: n === 1 ? ['q12', 'quoteSrcEdV1'] : undefined,
    readouts: [['delivered', (s) => num(s.s[21] * 1000, 0) + ' ' + t('litre')], ['pullNow', (s) => num(s.s[22], 0) + ' / ' + num(s.p.pull, 0) + ' ' + t('newton')], ['ratePerMin', (s) => num(s.rate, 0) + ' ' + t('lpm')]],
    make(c) { c0 = c.slice(); const p = params(c); scene.reset(p); return new LadleSim(p); },
    launch: () => undefined,
    timeToNext: (s) => s.timeToNext(),
    done: (s) => s.s[24] === 1,
    judge(s) {
      const st = s.s, per = st[32] > 0 ? (st[31] * 1000) / st[32] / s.p.ladles : 0;
      const run = { c: c0, t: null, r: [s.rate, st[23], per, st[25]] };
      if (st[25] === 2) return { ok: false, text: t('rLdStrike', { a: num(s.sweep - s.p.rest) }), run };
      if (st[25] === 1) return { ok: false, text: t(s.needs <= s.p.pull ? 'rLdOverlap' : 'rLdStall', { f: num(s.needs, 0), m: num(s.p.pull, 0) }), run };
      if (s.sweep <= s.p.rest) return { ok: false, text: t('rLdLow', { a: num(s.sweep), b: num(s.p.rest) }), run };
      if (n === 1) {
        if (per < NEED[0]) return { ok: false, text: t('rLdPart', { v: num(per, 1), a: num(s.sweep - s.p.rest) }), run };
        return { ok: true, text: t('rLdOk1', { v: num(per, 1), a: num(s.sweep - s.p.rest) }), run };
      }
      if (s.rate < NEED[n - 1]) return { ok: false, text: t(per < 8 ? 'rLdFewPart' : 'rLdFew', { r: num(s.rate, 0), m: num(NEED[n - 1]), f: num(st[23], 0), v: num(per, 1) }), run };
      return { ok: true, text: t(n === 2 ? 'rLdOk2' : n === 3 ? 'rLdOk3' : 'rLdCom', { r: num(s.rate, 0), f: num(st[23], 0) }), run };
    },
    marks(s) {
      const out: Mark[] = [];
      for (const e of s.events) {
        if (e.kind === 'splash') out.push({ t: e.t, cls: 'whistle', glyph: '▾' });
        else if (e.kind === 'stall' || e.kind === 'strike') out.push({ t: e.t, cls: 'now', glyph: '✕' });
      }
      return out;
    },
    voice(k) { if (k === 'splash') sfx.pour(); else if (k === 'lift') sfx.creak(); else if (k === 'strike') sfx.clank(); else if (k === 'stall') sfx.clank(); },
    sound(s, real, running) { drive(running && real && s.s[24] === 0 ? 0.05 : 0, 0); },
    update: (s, dt) => scene.update(s, dt),
    layout: (x, y, w, h) => scene.layout(x, y, w, h),
    nb: n === 1
      ? { heads: ['nbTeeth', 'nbPerLift', 'nbPull'], row: (r) => [num(r.c[0]), num(r.r[2], 1), num(r.r[1], 0)] }
      : n === 2
        ? { heads: ['nbWheel', 'nbLever', 'nbRate', 'nbPull'], row: (r) => [num(r.c[0]), num(r.c[1], 1), num(r.r[0], 0), num(r.r[1], 0)] }
        : n === 3
          ? { heads: ['nbLadles', 'nbApart', 'nbRate', 'nbPull'], row: (r) => [num(r.c[0]), num(r.c[1]), num(r.r[0], 0), num(r.r[1], 0)] }
          : { heads: ['nbTeeth', 'nbWheel', 'nbLever', 'nbLadles', 'nbRate', 'nbPull'], row: (r) => [num(r.c[0]), num(r.c[1]), num(r.c[2], 1), num(r.c[3]), num(r.r[0], 0), num(r.r[1], 0)] },
  };
}
