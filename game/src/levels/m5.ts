// Machine 5, the pump: its levels. The lift (twenty cubits) and the bore (a span) are from the text; the rest is reconstructed.
import { drive, sfx } from '../audio/audio.ts';
import { num, span, t } from '../i18n.ts';
import type { PumpScene } from '../render/pumpScene.ts';
import { PumpSim } from '../sim/pump.ts';
import type { Ctl, LevelDef, Mark } from '../ui/levelDef.ts';

export const PUMP_LEVELS = ['5.1', '5.2', '5.3', '5.4'];
export const CRANKS_CM = [4, 6, 8, 10, 12];
export const GEARS = [1.5, 2, 3, 4, 6];
const SFLAP: Ctl = { label: 'sFlap', unit: '', options: [1, -1], frac: 0, names: ['flapIn', 'flapOut'] };
const DFLAP: Ctl = { label: 'dFlap', unit: '', options: [-1, 1], frac: 0, names: ['flapIn', 'flapOut'] };
const CRANK: Ctl = { label: 'crankPin', unit: 'cm', options: CRANKS_CM, frac: 0 };
const GEAR: Ctl = { label: 'gearRatio', unit: 'gearUnit', options: GEARS, frac: 1 };
/** stream speed (m/s), running time (s) and litres asked for */
const SPEC: Record<number, { stream: number; T: number; need: number }> = {
  2: { stream: 1.2, T: 300, need: 63 },
  3: { stream: 1.0, T: 300, need: 29 },
  4: { stream: 1.2, T: 600, need: 140 },
};

export function pumpLevel(id: string, scene: PumpScene): LevelDef<PumpSim> {
  // 1 the flap valves (by hand), 2 the dowel, 3 the gear, 4 the commission
  const n = Number(id.split('.')[1]);
  const sp = SPEC[n];
  let c0: number[] = [];
  const first = (s: PumpSim, kind: string): { t: number; value?: number } | undefined => s.events.find((e) => e.kind === kind);
  const litres = (v: number): string => num(v * 1000, 0) + ' ' + t('litre');
  return {
    id,
    controls: n === 1 ? [SFLAP, DFLAP] : n === 2 ? [CRANK] : n === 3 ? [GEAR] : [GEAR, CRANK],
    start: n === 1 ? [-1, -1] : n === 2 ? [4] : n === 3 ? [1.5] : [6, 4],
    target: null,
    span: n === 1 ? 40 : sp.T, unit: n === 1 ? 's' : 'min',
    legend: [['ا', 'legWheel'], ['ب', 'legDisc'], ['ج', 'legLever'], ['د', 'legCyl'], ['ه', 'legFlaps'], ['و', 'legRiser']],
    primary: n === 1 ? 'turnHandle' : 'lowerWheel',
    quote: n === 4 ? ['q7', 'quoteSrcEd458'] : undefined,
    readouts: n === 1
      ? [['column', (s) => num(s.s[6], 1) + ' ' + t('meter')]]
      : [['raised', (s) => litres(s.s[2])], ['column', (s) => num(s.s[6], 1) + ' ' + t('meter')]],
    make(c) {
      c0 = c.slice();
      scene.reset();
      return new PumpSim({
        hand: n === 1 ? 1 : 0,
        stream: sp ? sp.stream : 0,
        gear: n === 3 ? c[0] : n === 4 ? c[0] : 2,
        crank: (n === 2 ? c[0] : n === 4 ? c[1] : 8) / 100,
        lift: 10, suctionH: 1.5, cylinders: 2,
        runFor: sp ? sp.T : undefined,
        sValve: n === 1 ? (c[0] as 1 | -1) : 1, dValve: n === 1 ? (c[1] as 1 | -1) : 1,
      });
    },
    launch: () => undefined,
    timeToNext: (s) => s.timeToNext(),
    done(s) {
      if (n === 1) {
        const top = first(s, 'top'), bad = first(s, 'dry') ?? first(s, 'bubbles') ?? first(s, 'locked');
        return (!!top && s.t > top.t + 6) || (!!bad && s.t > bad.t + 1.5) || s.t > 90;
      }
      const stop = first(s, 'stall') ?? first(s, 'strike');
      return (!!stop && s.t > stop.t + 1.5) || s.s[5] === 4;
    },
    judge(s) {
      if (n === 1) {
        const top = first(s, 'top'), ok = !!top;
        const key = ok ? 'rFlapOk' : s.p.sValve === 1 ? 'rFlapLock' : s.p.dValve === 1 ? 'rFlapDry' : 'rFlapBack';
        return { ok, text: t(key, { d: span(top?.t ?? 0), h: num(s.s[6], 1) + ' ' + t('meter') }), run: { c: c0, t: top?.t ?? null, r: [ok ? 1 : 0] } };
      }
      const v = s.s[2], code = s.s[5];
      const run = { c: c0, t: first(s, 'top')?.t ?? null, r: [v * 1000, code] };
      if (code === 2) return { ok: false, text: t('rPumpStrike'), run };
      if (code === 1) return { ok: false, text: t('rPumpStall', { h: num(s.s[6], 1) + ' ' + t('meter') }), run };
      const ok = v * 1000 >= sp.need;
      return { ok, text: t(ok ? (n === 4 ? 'rPumpCom' : 'rPumpOk') : 'rPumpLow', { v: litres(v), n: num(sp.need) + ' ' + t('litre'), m: num(sp.T / 60) }), run };
    },
    marks(s) {
      const out: Mark[] = [];
      for (const e of s.events) {
        if (e.kind === 'top') out.push({ t: e.t, cls: 'now', glyph: '◆' });
        else if (e.kind === 'stall' || e.kind === 'strike' || e.kind === 'locked') out.push({ t: e.t, cls: 'whistle', glyph: '❖' });
      }
      return out;
    },
    voice(k) {
      if (k === 'top') sfx.spill();
      else if (k === 'strike' || k === 'locked') sfx.clank();
      else if (k === 'turn') sfx.creak();
      else if (k === 'stall' || k === 'bubbles' || k === 'dry') sfx.gurgle();
    },
    sound(s, real, running) {
      if (!running || s.s[5] !== 0) { drive(0, 0); return; }
      drive(real ? Math.min(1, 0.2 + s.qUp * 400) : 0.15, 0);
    },
    update: (s, dt) => scene.update(s, dt),
    layout: (x, y, w, h) => scene.layout(x, y, w, h),
    nb: n === 1
      ? { heads: ['nbSFlap', 'nbDFlap', 'nbTop'], row: (r) => [t(r.c[0] === 1 ? 'flapIn' : 'flapOut'), t(r.c[1] === 1 ? 'flapOut' : 'flapIn'), r.r[0] ? '✓' : '✕'] }
      : n === 4
        ? { heads: ['nbGear', 'nbCrank', 'nbRaised'], row: (r) => [num(r.c[0], 1), num(r.c[1]) + ' ' + t('cm'), r.r[1] ? '✕' : num(r.r[0]) + ' ' + t('litre')] }
        : { heads: [n === 2 ? 'nbCrank' : 'nbGear', 'nbRaised'], row: (r) => [n === 2 ? num(r.c[0]) + ' ' + t('cm') : num(r.c[0], 1), r.r[1] ? '✕' : num(r.r[0]) + ' ' + t('litre')] },
  };
}
