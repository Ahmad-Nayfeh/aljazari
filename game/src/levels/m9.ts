// Machine 9, the perpetual flute with two tipping buckets: its levels. From the text: the supply channel, the rocking tank
// with its two pipes, the two tipping buckets, the funnels, the sealed tanks, the flutes, the siphons with the bend at the top,
// and the order of events. The text gives no sizes: every bore, volume and rate here is reconstructed.
import { drive, flutes, sfx } from '../audio/audio.ts';
import { num, t } from '../i18n.ts';
import type { FluteScene } from '../render/fluteScene.ts';
import { FluteSim, type FluteParams } from '../sim/flute.ts';
import type { Ctl, LevelDef, Mark } from '../ui/levelDef.ts';

export const FLUTE_LEVELS = ['9.1', '9.2', '9.3', '9.4'];
const SPOUT: Ctl = { label: 'spoutBore', unit: 'mm', options: [6, 8, 10, 12, 16], frac: 0 };
const WINDWAY: Ctl = { label: 'windway', unit: 'mm', options: [2, 3, 4, 5], frac: 0 };
const CHARGE: Ctl = { label: 'bucketCharge', unit: 'litre', options: [1.8, 2.0, 2.2, 2.4], frac: 1 };
const SIPHON: Ctl = { label: 'siphonBore', unit: 'mm', options: [8, 10, 12, 16, 20], frac: 0 };
const SUPPLY: Ctl = { label: 'supplyRate', unit: 'mlPerS', options: [50, 65, 80, 95, 110], frac: 0 };
const SPOUT4: Ctl = { label: 'spoutBore', unit: 'mm', options: [6, 8, 10], frac: 0 };
const WINDWAY4: Ctl = { label: 'windway', unit: 'mm', options: [2, 3, 4], frac: 0 };
const SIPHON4: Ctl = { label: 'siphonBore', unit: 'mm', options: [10, 12, 16], frac: 0 };
const SUPPLY4: Ctl = { label: 'supplyRate', unit: 'mlPerS', options: [30, 40, 50, 65, 80], frac: 0 };
const GAP = 2, LONG = 40;

export function fluteLevel(id: string, scene: FluteScene): LevelDef<FluteSim> {
  // 1 a voice from water (spout and windway), 2 the siphon, 3 the perpetual flute (supply), 4 the commission
  const n = Number(id.split('.')[1]);
  let c0: number[] = [];
  const sec = (v: number): string => num(v, v < 10 ? 1 : 0);
  const params = (c: number[]): FluteParams =>
    n === 1 ? { tanks: 1, supply: 0, prefill: true, charge: 0.002, spout: c[0] / 1000, windway: c[1] / 1000, siphon: 0.012, runFor: 150, dumps: 1 }
    : n === 2 ? { tanks: 1, supply: 40e-6, charge: c[0] / 1000, spout: 0.01, windway: 0.003, siphon: c[1] / 1000, runFor: 480, dumps: 5 }
    : n === 3 ? { tanks: 2, supply: c[0] * 1e-6, charge: 0.0022, spout: 0.01, windway: 0.003, siphon: 0.012, runFor: 240 }
    : { tanks: 2, supply: c[3] * 1e-6, charge: 0.0022, spout: c[0] / 1000, windway: c[1] / 1000, siphon: c[2] / 1000, runFor: 360 };
  return {
    id,
    controls: n === 1 ? [SPOUT, WINDWAY] : n === 2 ? [CHARGE, SIPHON] : n === 3 ? [SUPPLY] : [SPOUT4, WINDWAY4, SIPHON4, SUPPLY4],
    start: n === 1 ? [16, 2] : n === 2 ? [2.0, 20] : n === 3 ? [50] : [10, 4, 16, 80],
    target: n === 1 ? { sec: 25, tol: 5 } : null,
    span: n === 1 ? 60 : n === 2 ? 360 : n === 3 ? 240 : 360, unit: n === 1 ? 's' : 'min',
    legend: [['ا', 'legChannel'], ['ب', 'legBucket9'], ['ج', 'legFunnel9'], ['د', 'legSealed'], ['ه', 'legSiphon9'], ['و', 'legFlute']],
    quote: n === 2 ? ['q10', 'quoteSrcEd427'] : undefined,
    primary: n === 1 ? 'tipBucket' : 'openChannel',
    readouts: n === 1
      ? [['airSpeed', (s) => num(s.s[8], 1) + ' ' + t('mps')], ['phraseLen', (s) => sec(s.speaks(0) ? s.s[12] : s.s[26]) + ' ' + t('secs')]]
      : [['airSpeed', (s) => num(s.s[8] > s.s[9] ? s.s[8] : s.s[9], 1) + ' ' + t('mps')], ['phrasesDone', (s) => num(s.s[22])], ['longestGap', (s) => sec(s.s[16]) + ' ' + t('secs')]],
    make(c) { c0 = c.slice(); const p = params(c); scene.reset(p); return new FluteSim(p); },
    launch: () => undefined,
    timeToNext: (s) => s.timeToNext(),
    done: (s) => s.s[24] === 1,
    judge(s) {
      const st = s.s, lit = (v: number): string => num(v * 1000, 1);
      const run = { c: c0, t: n === 1 && st[26] > 0 ? st[26] : null, r: [st[16], st[21] > 1e8 ? 0 : st[21], st[22], st[23], st[20], st[26]] };
      if (st[20] > 0.5) return { ok: false, text: t('rFlShriek', { t: sec(st[20]) }), run };
      if (st[22] === 0) return { ok: false, text: t('rFlSilent'), run };
      if (n === 1) {
        if (st[26] < 20) return { ok: false, text: t(s.t - 2 - st[26] > 8 ? 'rFlFaint' : 'rFlBrief', { t: sec(st[26]) }), run };
        if (st[26] > 30) return { ok: false, text: t('rFlLong', { t: sec(st[26]) }), run };
        return { ok: true, text: t('rFlOk1', { t: sec(st[26]) }), run };
      }
      if (st[15] > 0) return { ok: false, text: t('rFlSpill', { v: lit(st[15]) }), run };
      if (n === 2) {
        if (st[22] === 5 && st[21] >= 20) return { ok: true, text: t('rFlOk2', { t: sec(st[21]) }), run };
        const tips = s.events.filter((e) => e.kind === 'tip'), prime = s.events.find((e) => e.kind === 'prime');
        const primed = prime !== undefined && tips.length > 1 && prime.t < tips[1].t;
        return { ok: false, text: t(primed ? 'rFlSlow' : c0[1] >= 20 ? 'rFlWeep' : 'rFlNoPrime', { v: lit(st[23]) }), run };
      }
      if (st[23] > 0.0003) return { ok: false, text: t('rFlFast', { v: lit(st[23]), g: sec(st[16]) }), run };
      if (n === 4 && st[21] < LONG) return { ok: false, text: t('rFlShort', { t: sec(st[21]) }), run };
      if (st[16] > GAP) return { ok: false, text: t('rFlGaps', { g: sec(st[16]) }), run };
      return { ok: true, text: t(n === 3 ? 'rFlOk3' : 'rFlCom', { n: num(st[22]), g: sec(st[16]), t: sec(st[21]) }), run };
    },
    marks(s) {
      const out: Mark[] = [];
      for (const e of s.events) {
        if (e.kind === 'note') out.push({ t: e.t, cls: 'whistle', glyph: '♪' });
        else if (e.kind === 'tip' && n !== 1) out.push({ t: e.t, cls: 'now', glyph: '▾' });
      }
      return out;
    },
    voice(k) { if (k === 'tip') sfx.pour(); else if (k === 'empty') sfx.slurp(); else if (k === 'spill') sfx.gurgle(); },
    sound(s, real, running) {
      const on = running && real && s.s[24] === 0;
      flutes(on ? s.s[8] : 0, on ? s.s[9] : 0);
      drive(running && s.s[24] === 0 && s.p.supply > 0 ? 0.08 : 0, 0);
    },
    update: (s, dt) => scene.update(s, dt),
    layout: (x, y, w, h) => scene.layout(x, y, w, h),
    nb: n === 1
      ? { heads: ['nbSpout', 'nbWindway', 'nbPhrase', 'nbShriek'], row: (r) => [num(r.c[0]), num(r.c[1]), sec(r.r[5]), sec(r.r[4])] }
      : n === 2
        ? { heads: ['nbCharge', 'nbSiphon', 'nbPhrases', 'nbLeft'], row: (r) => [num(r.c[0], 1), num(r.c[1]), num(r.r[2]), num(r.r[3] * 1000, 1)] }
        : n === 3
          ? { heads: ['nbSupply', 'nbPhrases', 'nbGap9'], row: (r) => [num(r.c[0]), num(r.r[2]), sec(r.r[0])] }
          : { heads: ['nbSpout', 'nbWindway', 'nbSiphon', 'nbSupply', 'nbShortest', 'nbGap9'], row: (r) => [num(r.c[0]), num(r.c[1]), num(r.c[2]), num(r.c[3]), sec(r.r[1]), sec(r.r[0])] },
  };
}
