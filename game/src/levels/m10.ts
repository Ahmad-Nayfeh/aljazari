// Machine 10, the candle clock of the swordsman: its levels. From the text: a candle of pure wax of 160 dirhams, about a span
// and a half long, of exactly even thickness, with a wick of 2 dirhams; an hour's burn measured and marked on the candle,
// fourteen hours and two marks to spare; the sheath, dish, two pulleys and a lead weight of about 400 dirhams; the cap; the
// channel of fourteen chambers and fourteen balls of about 12 dirhams; the falcon; the swordsman, his counterweight "heavier
// than his hand and the sword", the pouch and string. Reconstructed: the burning rate, the candle's diameter, what the wick
// does when it is not trimmed, friction, the weights of dish, hand and sword, and every option offered.
import { drive, sfx } from '../audio/audio.ts';
import { clock, num, t } from '../i18n.ts';
import type { CandleScene } from '../render/candleScene.ts';
import { CANDLE, CandleSim, DIRHAM, type CandleParams } from '../sim/candle.ts';
import type { Ctl, LevelDef, Mark } from '../ui/levelDef.ts';

export const CANDLE_LEVELS = ['10.1', '10.2', '10.3', '10.4'];
const TOL = 600; // every ball within ten minutes of its hour
const CHAMBER: Ctl = { label: 'chamberH', unit: 'cm', options: [1.9, 2.1, 2.37, 2.6, 2.85], frac: 2 };
const LEAD: Ctl = { label: 'leadW', unit: 'dirhamU', options: [150, 180, 200, 220, 400], frac: 0 };
const COUNTER: Ctl = { label: 'counterW', unit: 'dirhamU', options: [4, 8, 12, 16, 24], frac: 0 };
const DIA4: Ctl = { label: 'candleDia', unit: 'cm', options: [2.5, 3.0, 3.5, 4.1], frac: 1 };
const WICK4: Ctl = { label: 'wickW', unit: 'dirhamU', options: [1.0, 1.5, 2.0], frac: 1 };
const CHAMBER4: Ctl = { label: 'chamberH', unit: 'cm', options: [1.8, 2.2, 2.45, 3.2], frac: 2 };
const BALL4: Ctl = { label: 'ballW', unit: 'dirhamU', options: [6, 12], frac: 0 };
/** a bronze ball's width in cm (8.8 g/cm3): 6 dirhams and 12 dirhams */
const BALL_CM: Record<number, number> = { 6: 1.57, 12: 1.98 };
const WAX4 = 100, LEN4 = 37.5; // the commission: dirhams of wax in hand, and the longest candle the holder takes (cm)

export function candleLevel(id: string, scene: CandleScene): LevelDef<CandleSim> {
  // 1 an hour's burn and the chambers, 2 the lead weight, 3 the swordsman's counterweight, 4 the commission: a smaller candle
  const n = Number(id.split('.')[1]);
  let c0: number[] = [];
  const base: CandleParams = { dia: 0.041, wick: 2, chamber: 0.0237, lead: 400 * DIRHAM, counter: 8 * DIRHAM, ball: 12 * DIRHAM, hours: 14 };
  const params = (c: number[]): CandleParams =>
    n === 1 ? { ...base, chamber: c[0] / 100 }
    : n === 2 ? { ...base, lead: c[0] * DIRHAM }
    : n === 3 ? { ...base, counter: c[0] * DIRHAM }
    : { ...base, dia: c[0] / 100, wick: c[1], chamber: c[2] / 100, ball: c[3] * DIRHAM, lead: 250 * DIRHAM };
  const mins = (sec: number): string => num(Math.abs(sec) / 60, Math.abs(sec) < 595 ? 1 : 0);
  return {
    id,
    controls: n === 1 ? [CHAMBER] : n === 2 ? [LEAD] : n === 3 ? [COUNTER] : [DIA4, WICK4, CHAMBER4, BALL4],
    start: n === 1 ? [1.9] : n === 2 ? [150] : n === 3 ? [24] : [4.1, 2.0, 1.8, 6],
    target: { sec: 14 * 3600, tol: TOL },
    span: 16 * 3600, unit: 'h',
    legend: [['ا', 'legSheath'], ['ب', 'legCandle'], ['ج', 'legCap'], ['د', 'legDish'], ['ه', 'legLead'], ['و', 'legChannel10'], ['ز', 'legFalcon10'], ['ح', 'legSwordsman']],
    primary: 'lightWick',
    quote: n === 1 ? ['q11', 'quoteSrcEd187'] : undefined,
    readouts: n === 2
      ? [['ballsFallen', (s) => num(s.s[4]) + ' / ' + num(14)], ['pushOnCap', (s) => num(s.s[16] / DIRHAM) + ' ' + t('dirhamU')], ['flameDepth', (s) => num(s.s[2] * 100, 1) + ' ' + t('cm')]]
      : [['ballsFallen', (s) => num(s.s[4]) + ' / ' + num(14)], ['burnedLen', (s) => num((s.len0 - s.s[0]) * 100, 1) + ' ' + t('cm')], ['flameSize', (s) => (s.s[5] === 1 ? '×' + num(s.s[15], 2) : '—')]],
    make(c) { c0 = c.slice(); const p = params(c); scene.reset(p); return new CandleSim(p); },
    launch: () => undefined,
    timeToNext: (s) => s.timeToNext(),
    done: (s) => s.s[13] === 1,
    judge(s) {
      const st = s.s, last = st[4] >= 14 ? st[9] : null;
      const run = { c: c0, t: last, r: [st[4], st[8], st[10], st[7], st[12]] };
      if (n === 4) {
        const wax = (CANDLE.rho * s.area * s.len0) / DIRHAM, len = s.len0 * 100;
        if (wax > WAX4 + 0.5) return { ok: false, text: t('rCdWax', { w: num(wax), m: num(WAX4) }), run };
        if (len > LEN4 + 0.01) return { ok: false, text: t('rCdLong', { l: num(len, 1), m: num(LEN4, 1) }), run };
        if (BALL_CM[c0[3]] + 0.15 > c0[2]) return { ok: false, text: t('rCdFit', { b: num(BALL_CM[c0[3]], 2), c: num(c0[2], 2) }), run };
      }
      if (st[6] === 2) return { ok: false, text: t('rCdSmother'), run };
      if (st[6] === 1) return { ok: false, text: t('rCdSank', { n: num(st[4]), h: clock(s.t / 60) }), run };
      if (st[4] < 14) return { ok: false, text: t('rCdSlow', { n: num(st[4]) }), run };
      if (n === 2 && st[10] > 0.005) return { ok: false, text: t('rCdDip', { d: num(st[10] * 100, 1) }), run };
      if (st[18] > 0) return { ok: false, text: t(n === 4 ? 'rCdBallLight' : s.moves ? 'rCdWeak' : 'rCdNoMove', { t: clock(st[9] / 60) }), run };
      if (Math.abs(st[8]) > TOL) return { ok: false, text: t(st[8] < 0 ? 'rCdEarly' : 'rCdLate', { t: clock(st[9] / 60), d: mins(st[8]), h: num(st[12] * 100, 2) }), run };
      return { ok: true, text: t(n === 1 ? 'rCdOk1' : n === 2 ? 'rCdOk2' : n === 3 ? 'rCdOk3' : 'rCdCom', { t: clock(st[9] / 60), d: mins(st[8]), h: num(st[12] * 100, 2), w: num((CANDLE.rho * s.area * s.len0) / DIRHAM) }), run };
    },
    marks(s) {
      const out: Mark[] = [];
      for (const e of s.events) {
        if (e.kind === 'ball') out.push({ t: e.t, cls: 'whistle', glyph: '●' });
        else if (e.kind === 'out') out.push({ t: e.t, cls: 'now', glyph: '✕' });
      }
      return out;
    },
    voice(k) { if (k === 'ball') sfx.clink(); else if (k === 'cut') sfx.scratch(); else if (k === 'out') sfx.drip(); },
    sound(_s, _real, running) { drive(running ? 0 : 0, 0); },
    update: (s, dt) => scene.update(s, dt),
    layout: (x, y, w, h) => scene.layout(x, y, w, h),
    nb: n === 1
      ? { heads: ['nbChamber10', 'nbHour1', 'nbBalls', 'nbWorst10'], row: (r) => [num(r.c[0], 2), num(r.r[4] * 100, 2), num(r.r[0]), num(r.r[1] / 60, 1)] }
      : n === 2
        ? { heads: ['nbLead10', 'nbBalls', 'nbDip'], row: (r) => [num(r.c[0]), num(r.r[0]), num(r.r[2] * 100, 1)] }
        : n === 3
          ? { heads: ['nbCounter10', 'nbCuts', 'nbBalls', 'nbWorst10'], row: (r) => [num(r.c[0]), num(r.r[3]), num(r.r[0]), num(r.r[1] / 60, 1)] }
          : { heads: ['nbDia', 'nbWick', 'nbChamber10', 'nbBall', 'nbWorst10'], row: (r) => [num(r.c[0], 1), num(r.c[1], 1), num(r.c[2], 2), num(r.c[3]), num(r.r[1] / 60, 1)] },
  };
}
