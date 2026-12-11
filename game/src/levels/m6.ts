// Machine 6, the peacock basin: its levels. The arrangement is from the text; every size and time is reconstructed.
import { drive, sfx } from '../audio/audio.ts';
import { num, span, t } from '../i18n.ts';
import type { PeacockScene } from '../render/peacockScene.ts';
import { FEAST, PEACOCK, PeacockSim, WORKSHOP } from '../sim/peacock.ts';
import type { Ctl, LevelDef, Mark } from '../ui/levelDef.ts';

export const PEACOCK_LEVELS = ['6.1', '6.2', '6.3'];
const BORE: Ctl = { label: 'neckBore', unit: 'mm', options: [4, 5, 6, 8, 14], frac: 0 };
const BORE3: Ctl = { label: 'neckBore', unit: 'mm', options: [6, 8, 10, 14], frac: 0 };
const F1: Ctl = { label: 'floatSoap', unit: 'cm', options: [2, 4, 6, 8, 10], frac: 0 };
const F2: Ctl = { label: 'floatTowel', unit: 'cm', options: [20, 22, 24, 26], frac: 0 };
const F1B: Ctl = { label: 'floatSoap', unit: 'cm', options: [3, 5, 7, 9, 11], frac: 0 };
const F2B: Ctl = { label: 'floatTowel', unit: 'cm', options: [19, 21, 23, 25], frac: 0 };
/** the washing must last this long (s); the soap must come this long after the pouring begins; the towel no earlier than this before its end */
const WASH: Record<number, [number, number]> = { 1: [75, 105], 2: [75, 105], 3: [60, 90] };
const SOAP: [number, number] = [15, 25], TOWEL: [number, number] = [-5, 12];

export function peacockLevel(id: string, scene: PeacockScene): LevelDef<PeacockSim> {
  // 1 the bend in the neck, 2 the two slaves, 3 the commission
  const n = Number(id.split('.')[1]);
  let c0: number[] = [];
  const ev = (s: PeacockSim, kind: string): { t: number; value?: number } | undefined => s.events.find((e) => e.kind === kind);
  return {
    id,
    controls: n === 1 ? [BORE] : n === 2 ? [F1, F2] : [BORE3, F1B, F2B],
    start: n === 1 ? [14] : n === 2 ? [10, 26] : [14, 11, 25],
    target: null,
    span: n === 3 ? 120 : 150, unit: 's',
    legend: [['ا', 'legTail'], ['ب', 'legRing'], ['ج', 'legNeck'], ['د', 'legBasin'], ['ه', 'legFloats'], ['و', 'legSlaves']],
    primary: 'pullRing',
    quote: n === 1 ? ['q5', 'quoteSrcEd374'] : undefined,
    readouts: [['pouring', (s) => (s.s[6] < 0 ? '—' : span((s.s[7] >= 0 ? s.s[7] : s.t) - s.s[6]))], ...(n >= 2 ? [['inPedestal', (s: PeacockSim) => num(s.pedestal * 100, 1) + ' ' + t('cm')] as [string, (s: PeacockSim) => string]] : [])],
    make(c) {
      c0 = c.slice();
      scene.reset(n === 3);
      return new PeacockSim({
        vessel: n === 3 ? FEAST : WORKSHOP,
        bore: (n === 2 ? 6 : c[0]) / 1000,
        float1: n === 1 ? 0 : (n === 2 ? c[0] : c[1]) / 100,
        float2: n === 1 ? 0 : (n === 2 ? c[1] : c[2]) / 100,
      });
    },
    launch: () => undefined,
    timeToNext: (s) => s.timeToNext(),
    done(s) {
      const end = ev(s, 'end'), stuck = ev(s, 'stuck');
      if (stuck) return s.t > stuck.t + 2;
      if (!end) return s.t > 900;
      // wait for the basin to drain and for a slave on the way out
      const late = Math.max(end.t, ev(s, 'towel')?.t ?? 0, ev(s, 'soap')?.t ?? 0);
      return s.t > late + PEACOCK.travel + 1.5 && (s.s[3] < 2e-6 || s.t > end.t + 30) && s.t > end.t + (n >= 2 ? TOWEL[1] + 0.5 : 0);
    },
    judge(s) {
      const end = ev(s, 'end'), soap = ev(s, 'soap'), towel = ev(s, 'towel');
      const d = end?.value ?? 0, sv = soap?.value ?? -1, tv = towel && end ? towel.t - end.t : null;
      const run = { c: c0, t: end?.t ?? null, r: [d, sv, tv ?? 999] };
      if (!end) return { ok: false, text: t('rPeaWeep', { v: num(s.s[5] * 1e6) + ' ' + t('ml') }), run };
      const [lo, hi] = WASH[n];
      if (d < lo) return { ok: false, text: t('rPeaShort', { d: span(d) }), run };
      if (d > hi) return { ok: false, text: t('rPeaLong', { d: span(d) }), run };
      if (n === 1) return { ok: true, text: t('rPeaOk', { d: span(d) }), run };
      if (!soap) return { ok: false, text: t('rSoapNever'), run };
      if (sv < SOAP[0]) return { ok: false, text: t('rSoapEarly', { d: span(sv) }), run };
      if (sv > SOAP[1]) return { ok: false, text: t('rSoapLate', { d: span(sv) }), run };
      if (tv == null) return { ok: false, text: t('rTowelNever', { h: num(s.pedestal * 100, 1) + ' ' + t('cm') }), run };
      if (tv < TOWEL[0]) return { ok: false, text: t('rTowelEarly', { d: span(-tv) }), run };
      return { ok: true, text: t(n === 3 ? 'rPeaCom' : 'rSlavesOk', { d: span(sv), w: span(d) }), run };
    },
    interim: (s) => (s.s[2] === 1 ? '' : s.s[12] === 1 && s.s[7] < 0 && s.t > (ev(s, 'weep')?.t ?? 0) + 4 ? t('rWeeping') : ''),
    marks(s) {
      const out: Mark[] = [];
      for (const e of s.events) {
        if (e.kind === 'pour' || e.kind === 'end') out.push({ t: e.t, cls: 'now', glyph: '◆' });
        else if (e.kind === 'soap' || e.kind === 'towel') out.push({ t: e.t, cls: 'whistle', glyph: '❖' });
      }
      return out;
    },
    voice(k) {
      if (k === 'pour') sfx.pour();
      else if (k === 'soap' || k === 'towel') sfx.figure();
      else if (k === 'end') sfx.slurp();
      else if (k === 'stuck') sfx.gurgle();
    },
    sound(s, real, running) {
      if (!running) { drive(0, 0); return; }
      drive(real ? Math.min(1, s.q * 2.5e4) : s.q > 0 ? 0.15 : 0, 0);
    },
    update: (s, dt) => scene.update(s, dt),
    layout: (x, y, w, h) => scene.layout(x, y, w, h),
    nb: n === 1
      ? { heads: ['nbBore', 'nbWash'], row: (r) => [num(r.c[0]) + ' ' + t('mm'), r.t == null ? '✕' : span(r.r[0])] }
      : n === 2
        ? { heads: ['nbSoapF', 'nbTowelF', 'nbSoapAt', 'nbTowelAt'], row: (r) => [num(r.c[0]) + ' ' + t('cm'), num(r.c[1]) + ' ' + t('cm'), r.r[1] < 0 ? '—' : span(r.r[1]), r.r[2] === 999 ? '—' : (r.r[2] < 0 ? '−' : '+') + span(Math.abs(r.r[2]))] }
        : { heads: ['nbBore', 'nbSoapF', 'nbTowelF', 'nbWash', 'nbSoapAt', 'nbTowelAt'], row: (r) => [num(r.c[0]), num(r.c[1]), num(r.c[2]), r.t == null ? '✕' : span(r.r[0]), r.r[1] < 0 ? '—' : span(r.r[1]), r.r[2] === 999 ? '—' : (r.r[2] < 0 ? '−' : '+') + span(Math.abs(r.r[2]))] },
  };
}
