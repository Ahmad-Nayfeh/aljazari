// Machine 1, the whistling boat: its levels as the level screen sees them.
import { drive, sfx } from '../audio/audio.ts';
import { clock, num, span, t } from '../i18n.ts';
import type { BoatScene } from '../render/boatScene.ts';
import { BoatPhase, BoatSim } from '../sim/boat.ts';
import type { Ctl, LevelDef } from '../ui/levelDef.ts';
import { BOAT_HULL, BOAT_LEVELS, CARGO_G, REAMERS_MM, TUB_DEPTHS_CM } from './boatLevels.ts';

const REAMER: Ctl = { label: 'reamer', unit: 'mm', options: REAMERS_MM, frac: 1, onlyUp: true, fresh: 'newOnyx', hint: 'reamHint' };
const DEPTH: Ctl = { label: 'depth', unit: 'cm', options: TUB_DEPTHS_CM, frac: 0 };
const CARGO: Ctl = { label: 'cargo', unit: 'g', options: CARGO_G, frac: 0 };

export function boatLevel(id: string, scene: BoatScene): LevelDef<BoatSim> {
  const L = BOAT_LEVELS.find((l) => l.id === id)!;
  const reamer = L.controls.includes('reamer'), deep = L.controls.includes('depth'), laden = L.controls.includes('cargo');
  const hole = (c: number[]): number => (reamer ? c[0] : L.hole);
  const depth = (c: number[]): number => (deep ? c[reamer ? 1 : 0] : L.depth);
  const cargo = (c: number[]): number => (laden ? c[c.length - 1] : 0);
  let restAt = -1, curHole = L.hole, curDepth = L.depth, curCargo = 0;
  return {
    id,
    controls: [...(reamer ? [REAMER] : []), ...(deep ? [DEPTH] : []), ...(laden ? [CARGO] : [])],
    start: [...(reamer ? [L.hole] : []), ...(deep ? [L.depth] : []), ...(laden ? [0] : [])],
    target: L.target ? { sec: L.target.min * 60, tol: L.target.tol * 60 } : null,
    span: L.span * 60, unit: 'min',
    legend: [['ا', 'legendA'], ['ب', 'legendB'], ['ج', 'legendJ'], ['د', 'legendD']],
    primary: 'launch',
    quote: L.quote,
    readouts: [['inside', (s) => num(Math.min(s.insideLevel, BOAT_HULL.side) * 100, 1) + ' ' + t('cm')]],
    make(c) {
      curHole = hole(c); curDepth = depth(c); curCargo = cargo(c); restAt = -1;
      scene.hole = curHole / 1000;
      scene.cargo = curCargo / 1000;
      scene.reset();
      return new BoatSim({ ...BOAT_HULL, mass: BOAT_HULL.mass + curCargo / 1000, hole: curHole / 1000, tubDepth: curDepth / 100, wet: true });
    },
    launch: (s) => s.launch(),
    timeToNext: (s) => (s.phase === BoatPhase.Filling ? s.timeToFounder() : s.phase === BoatPhase.Idle ? 1e9 : 0),
    done(s) {
      if (s.s[7] === 1 && s.t > 2) return true;
      if (s.phase !== BoatPhase.Resting) return false;
      if (restAt < 0) restAt = s.t;
      return s.s[5] === 0 && s.t - restAt > 1.2 && s.jet === 0 && (s.s[3] >= Math.min(curDepth / 100, 0.13) - 1e-4 || s.s[6] === 1 || s.t - restAt > 12);
    },
    judge(s) {
      const f = s.events.find((e) => e.kind === 'founder');
      const wEnd = s.events.filter((e) => e.kind === 'whistleEnd').reduce((a, e) => Math.max(a, e.value ?? 0), 0);
      const flooded = s.events.some((e) => e.kind === 'flooded');
      const parts: string[] = [];
      let ok = true;
      if (!f) { parts.push(t('stuck')); ok = false; }
      else if (L.target) {
        const d = f.t - L.target.min * 60;
        if (Math.abs(d) <= L.target.tol * 60) parts.push(t(L.target.min === 60 ? 'rOnTime' : 'rOnTimeAny', { t: clock(f.t) }));
        else { parts.push(t(d < 0 ? 'rEarly' : 'rLate', { t: clock(f.t), d: span(d) })); ok = false; }
      } else if (L.whistle && wEnd >= L.whistle) parts.push(t('rHeard', { t: span(f.t) }));
      else parts.push(t('rFounder', { t: clock(f.t) }));
      if (f && L.whistle && L.target) {
        if (flooded) { parts.push(t('rFlooded')); ok = false; }
        else if (wEnd < L.whistle) { parts.push(t('rShort', { s: num(wEnd, 1) })); ok = false; }
        else parts.push(t('rWhistle', { s: num(wEnd, 1) }));
      } else if (f && L.whistle && wEnd < L.whistle) ok = false;
      return { ok, text: parts.join(' '), run: { c: laden ? [curHole, curDepth, curCargo] : [curHole, curDepth], t: f ? f.t : null, r: [wEnd, flooded ? 1 : 0] } };
    },
    marks(s) {
      const out: { t: number; cls: 'now' | 'whistle'; glyph: string }[] = [];
      const f = s.events.find((e) => e.kind === 'founder');
      if (f) out.push({ t: f.t, cls: 'now', glyph: '◆' });
      const w = s.events.find((e) => e.kind === 'whistle');
      if (w && s.events.some((e) => e.kind === 'whistleEnd' && (e.value ?? 0) >= 1)) out.push({ t: w.t, cls: 'whistle', glyph: '♪' });
      return out;
    },
    voice(k) {
      if (k === 'launch') sfx.launch();
      else if (k === 'founder') sfx.founder();
      else if (k === 'flooded') sfx.gurgle();
    },
    sound(s, real, running) {
      const filling = running && s.phase === BoatPhase.Filling && s.s[7] === 0;
      drive(filling ? (real ? Math.min(1, 0.25 + (curHole / 2.6) * (curHole / 2.6)) : 0.25) : 0, s.jet);
    },
    update: (s, dt) => scene.update(s, dt),
    layout: (x, y, w, h) => scene.layout(x, y, w, h),
    nb: {
      heads: laden ? ['nbHole', 'nbDepth', 'nbCargo', 'nbFounder', 'nbWhistle'] : ['nbHole', 'nbDepth', 'nbFounder', 'nbWhistle'],
      row: (r) => [num(r.c[0], 1) + ' ' + t('mm'), num(r.c[1]) + ' ' + t('cm'), ...(laden ? [num(r.c[2] ?? 0) + ' ' + t('g')] : []), r.t == null ? '—' : clock(r.t), r.r[1] ? '✕' : num(r.r[0], 1)],
      plot: reamer && !laden ? { x: (r) => r.c[0], min: 0.6, max: 2.8, caption: 'nbPlot' } : undefined,
    },
  };
}
