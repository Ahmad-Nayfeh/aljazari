// The level screen for Machine 1: commission, instruments, timeline, controls, notebook, result.
import { drive, sfx, unlock } from '../audio/audio.ts';
import { clock, num, span, t } from '../i18n.ts';
import { BOAT_HULL, BOAT_LEVELS, REAMERS_MM, TUB_DEPTHS_CM, type BoatLevel } from '../levels/boatLevels.ts';
import type { BoatScene } from '../render/boatScene.ts';
import { BoatPhase, BoatSim } from '../sim/boat.ts';
import { markDone, save, state, timelineRtl, type Run } from '../store.ts';
import { h, type Screen } from './dom.ts';

const SPEEDS = [1, 60, 600];

export function levelScreen(id: string, scene: BoatScene, go: (to: string) => void): Screen {
  const L: BoatLevel = BOAT_LEVELS.find((l) => l.id === id)!;
  let hole = L.hole, depth = L.depth;
  let sim = make();
  let running = false, finished = false, won = false;
  let speed = 1, skipping = false;
  let seen = 0; // events already voiced
  let restAt = -1;
  const runs: Run[] = (state.runs[id] ??= []);

  function make(): BoatSim {
    const s = new BoatSim({ ...BOAT_HULL, hole: hole / 1000, tubDepth: depth / 100, wet: true });
    scene.hole = hole / 1000;
    scene.reset();
    return s;
  }

  // ---------- DOM ----------
  const timeOut = h('b', null, clock(0));
  const levelOut = h('b', null, num(0, 1));
  const result = h('p.result', { role: 'status', 'aria-live': 'polite' });
  const tl = h('div.timeline');
  const primary = h('button.btn.primary', { onclick: onPrimary }, t('launch'));
  const speedBtns = SPEEDS.map((v) => h('button.seg', { onclick: () => setSpeed(v), 'aria-pressed': 'false' }, num(v) + '×'));
  const skipBtn = h('button.btn.small', { onclick: onSkip, title: t('skip'), 'aria-label': t('skip') }, '⏭');
  const chipsBox = h('div.tuning');
  const nbBtn = h('button.btn.small', { onclick: () => toggleNotebook(true) }, t('notebook'));
  const sheet = h('div.sheet', { hidden: true });
  const card = h('div.card', { hidden: true });
  const slot = h('div.slot');
  const el = h('section.level', null,
    h('header.head', null,
      h('button.btn.icon', { onclick: () => go('home'), 'aria-label': t('back') }, state.lang === 'ar' ? '›' : '‹'),
      h('h1', null, h('span.lvno', null, num(Number(id.split('.')[1]))), ' ', t('l' + id)),
      nbBtn),
    h('p.commission', null, t('c' + id)),
    h('p.goal', null, h('span.seal', null, '◆'), ' ', t('g' + id)),
    slot,
    h('p.legend', null, legend('ا', 'legendA'), legend('ب', 'legendB'), legend('ج', 'legendJ'), legend('د', 'legendD')),
    h('div.panel', null,
      h('div.readouts', null,
        h('span', null, t('time') + ' ', timeOut),
        h('span', null, t('inside') + ' ', levelOut, ' ' + t('cm'))),
      tl, result,
      h('div.controls', null, primary, h('div.segs', { role: 'group' }, ...speedBtns), skipBtn),
      chipsBox),
    sheet, card);
  function legend(letter: string, key: string): HTMLElement {
    return h('span', null, h('i', null, letter), ' ' + t(key));
  }

  function buildChips(): void {
    chipsBox.replaceChildren();
    for (const c of L.controls) {
      if (c === 'reamer') {
        const row = h('div.chips', { role: 'group', 'aria-label': t('reamer') });
        for (const d of REAMERS_MM) {
          const b = h('button.chip', { onclick: () => ream(d), 'aria-pressed': String(d === hole) }, num(d, 1));
          if (d < hole || running) b.disabled = true; // reaming only enlarges
          row.append(b);
        }
        const fresh = h('button.btn.small', { onclick: () => ream(REAMERS_MM[0], true) }, t('newOnyx'));
        fresh.disabled = running || hole === REAMERS_MM[0];
        chipsBox.append(h('div.ctl', null, h('label', null, t('reamer') + ' — ' + t('mm')), row, h('div.ctlfoot', null, h('small', null, t('reamHint')), fresh)));
      } else {
        const row = h('div.chips', { role: 'group', 'aria-label': t('depth') });
        for (const d of TUB_DEPTHS_CM) {
          const b = h('button.chip', { onclick: () => setDepth(d), 'aria-pressed': String(d === depth) }, num(d));
          b.disabled = running;
          row.append(b);
        }
        chipsBox.append(h('div.ctl', null, h('label', null, t('depth') + ' — ' + t('cm')), row));
      }
    }
  }
  function ream(d: number, fresh = false): void {
    if (running || (!fresh && d < hole)) return;
    unlock(); sfx.ream();
    hole = d;
    resetRun();
  }
  function setDepth(d: number): void {
    if (running) return;
    unlock(); sfx.tick();
    depth = d;
    resetRun();
  }
  function resetRun(): void {
    sim = make();
    running = false; finished = false; skipping = false; seen = 0; restAt = -1;
    setSpeed(1);
    primary.textContent = t('launch');
    result.textContent = '';
    el.classList.remove('won');
    buildChips();
    drawTimeline(true);
  }
  function onPrimary(): void {
    unlock();
    if (!running && !finished) {
      sim.launch();
      running = true;
      primary.textContent = t('again');
      buildChips();
    } else resetRun();
  }
  function setSpeed(v: number): void {
    speed = v; skipping = false;
    speedBtns.forEach((b, i) => b.setAttribute('aria-pressed', String(SPEEDS[i] === v)));
  }
  function onSkip(): void {
    unlock();
    if (!running) onPrimary();
    skipping = true;
  }

  // ---------- timeline ----------
  let tmax = 0;
  function drawTimeline(force = false): void {
    const need = Math.max(L.span * 60, sim.t * 1.08, ...runs.map((r) => (r.founder ?? 0) * 1.05));
    if (!force && need <= tmax) { moveCursor(); return; }
    tmax = Math.ceil(need / 300) * 300;
    const rtl = timelineRtl();
    const X = (sec: number): number => { const u = Math.min(1, sec / tmax); return (rtl ? 1 - u : u) * 100; };
    const mins = tmax / 60;
    const step = [1, 2, 5, 10, 15, 30, 60, 120].find((s) => mins / s <= 7) ?? 240;
    let svg = `<svg viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true">`;
    if (L.target) svg += `<rect class="band" x="${Math.min(X((L.target.min - L.target.tol) * 60), X((L.target.min + L.target.tol) * 60))}" y="6" width="${Math.abs(X((L.target.min + L.target.tol) * 60) - X((L.target.min - L.target.tol) * 60))}" height="12"/>`;
    svg += `<line class="axis" x1="0" x2="100" y1="12" y2="12"/></svg>`;
    let html = svg;
    for (let m = 0; m <= mins + 1e-9; m += step) html += `<span class="tick" style="left:${X(m * 60)}%"><i></i>${num(m)}</span>`;
    if (L.target) html += `<span class="mark target" style="left:${X(L.target.min * 60)}%" title="${t('target')}">◇</span>`;
    for (const r of runs) if (r.founder != null) html += `<span class="mark ghost" style="left:${X(r.founder)}%">◆</span>`;
    html += `<span class="mark now" hidden>◆</span><span class="mark whistle" hidden>♪</span><span class="cursor"></span>`;
    tl.innerHTML = html + `<span class="unit">${t('min')}</span>`;
    tl.dataset.dir = rtl ? 'rtl' : 'ltr';
    moveCursor();
  }
  function moveCursor(): void {
    const rtl = timelineRtl();
    const X = (sec: number): string => { const u = Math.min(1, sec / tmax); return (rtl ? 1 - u : u) * 100 + '%'; };
    const cur = tl.querySelector<HTMLElement>('.cursor');
    if (cur) cur.style.left = X(sim.t);
    const f = sim.events.find((e) => e.kind === 'founder');
    const now = tl.querySelector<HTMLElement>('.mark.now');
    if (now && f) { now.hidden = false; now.style.left = X(f.t); }
    const w = sim.events.find((e) => e.kind === 'whistle');
    const wm = tl.querySelector<HTMLElement>('.mark.whistle');
    if (wm && w && sim.events.some((e) => e.kind === 'whistleEnd' && (e.value ?? 0) >= 1)) { wm.hidden = false; wm.style.left = X(w.t); }
  }

  // ---------- notebook ----------
  function toggleNotebook(open: boolean): void {
    unlock(); sfx.tick();
    if (!open) { sheet.hidden = true; return; }
    const rows = runs.map((r) => h('tr', null,
      h('td', null, num(r.hole, 1) + ' ' + t('mm')), h('td', null, num(r.depth) + ' ' + t('cm')),
      h('td', null, r.founder == null ? '—' : clock(r.founder)), h('td', null, r.flooded ? '✕' : num(r.whistle, 1))));
    const pts = runs.filter((r) => r.founder != null);
    let plot: HTMLElement | null = null;
    if (pts.length >= 2 && L.controls.includes('reamer')) {
      const ymax = Math.max(75, ...pts.map((p) => p.founder! / 60)) * 1.08;
      const px = (d: number): number => 8 + ((d - 0.6) / 2.2) * 88, py = (m: number): number => 56 - (m / ymax) * 50;
      let s = `<svg viewBox="0 0 100 62"><line class="axis" x1="8" y1="56" x2="98" y2="56"/><line class="axis" x1="8" y1="4" x2="8" y2="56"/>`;
      if (L.target) s += `<line class="tgt" x1="8" x2="98" y1="${py(L.target.min)}" y2="${py(L.target.min)}"/>`;
      for (const p of pts) s += `<circle cx="${px(p.hole)}" cy="${py(p.founder! / 60)}" r="1.6"/>`;
      s += `</svg>`;
      plot = h('figure.plot', { html: s + `<figcaption>${t('nbPlot')}</figcaption>` });
    }
    sheet.replaceChildren(
      h('div.sheetin', null,
        h('header', null, h('h2', null, t('notebook')), h('button.btn.icon', { onclick: () => toggleNotebook(false), 'aria-label': t('back') }, '✕')),
        runs.length ? h('table', null, h('thead', null, h('tr', null, h('th', null, t('nbHole')), h('th', null, t('nbDepth')), h('th', null, t('nbFounder')), h('th', null, t('nbWhistle')))), h('tbody', null, ...rows)) : h('p', null, t('nbEmpty')),
        plot));
    sheet.hidden = false;
  }

  // ---------- finishing a run ----------
  function finish(): void {
    finished = true; running = false;
    const f = sim.events.find((e) => e.kind === 'founder');
    const wEnd = sim.events.filter((e) => e.kind === 'whistleEnd').reduce((a, e) => Math.max(a, e.value ?? 0), 0);
    const flooded = sim.events.some((e) => e.kind === 'flooded');
    runs.push({ hole, depth, founder: f ? f.t : null, whistle: wEnd, flooded });
    save();
    const parts: string[] = [];
    let ok = true;
    if (!f) { parts.push(t('stuck')); ok = false; }
    else if (L.target) {
      const d = f.t - L.target.min * 60;
      if (Math.abs(d) <= L.target.tol * 60) parts.push(t('rOnTime', { t: clock(f.t) }));
      else { parts.push(t(d < 0 ? 'rEarly' : 'rLate', { t: clock(f.t), d: span(d) })); ok = false; }
    } else if (L.whistle && wEnd >= L.whistle) parts.push(t('rHeard', { t: span(f.t) }));
    else parts.push(t('rFounder', { t: clock(f.t) }));
    if (f && L.whistle && L.target) {
      if (flooded) { parts.push(t('rFlooded')); ok = false; }
      else if (wEnd < L.whistle) { parts.push(t('rShort', { s: num(wEnd, 1) })); ok = false; }
      else parts.push(t('rWhistle', { s: num(wEnd, 1) }));
    } else if (f && L.whistle && wEnd < L.whistle) ok = false;
    result.textContent = parts.join(' ');
    drawTimeline(true);
    if (ok) win();
  }
  function win(): void {
    won = true;
    markDone(id);
    el.classList.add('won');
    setTimeout(() => {
      sfx.bell();
      const idx = BOAT_LEVELS.findIndex((l) => l.id === id);
      const nextId = BOAT_LEVELS[idx + 1]?.id;
      card.replaceChildren(h('div.cardin', null,
        L.quote ? h('p.says', null, t('jazariSays')) : null,
        L.quote ? h('blockquote', { lang: 'ar', dir: 'rtl' }, t(L.quote[0]).startsWith('“') ? quoteAr(L.quote[0]) : t(L.quote[0])) : null,
        L.quote && state.lang !== 'ar' ? h('p.trans', null, t(L.quote[0])) : null,
        L.quote ? h('p.src', null, t(L.quote[1])) : null,
        h('p.res', null, result.textContent ?? ''),
        h('div.cardbtns', null,
          h('button.btn', { onclick: () => { card.hidden = true; el.classList.remove('won'); } }, t('again')),
          h('button.btn.primary', { onclick: () => go(nextId ? 'level:' + nextId : 'library:m1') }, nextId ? t('next') : t('library')))));
      card.hidden = false;
    }, 1400);
  }
  /** the Arabic original, whatever the interface language */
  function quoteAr(key: string): string {
    const saved = state.lang;
    state.lang = 'ar';
    const s = t(key);
    state.lang = saved;
    return s;
  }

  buildChips();
  setSpeed(1);

  return {
    el,
    layout(): void {
      const r = slot.getBoundingClientRect();
      scene.layout(r.left, r.top, r.width, r.height);
      drawTimeline(true);
    },
    frame(dt: number): void {
      if (running) {
        let steps = speed * 2;
        if (skipping) steps = 40000;
        // suspense: come back to real time for the last seconds before the boat goes down
        const left = sim.timeToFounder();
        if ((speed > 1 || skipping) && left < 3) { setSpeed(1); steps = 2; }
        else if (steps * (1 / 120) > left - 3) steps = Math.max(2, Math.floor((left - 3) * 120));
        if (sim.phase >= BoatPhase.Foundering && speed !== 1) setSpeed(1);
        for (let i = 0; i < steps; i++) sim.step();
        for (; seen < sim.events.length; seen++) {
          const k = sim.events[seen].kind;
          if (k === 'launch') sfx.launch();
          else if (k === 'founder') sfx.founder();
          else if (k === 'flooded') sfx.gurgle();
          else if (k === 'rest') restAt = sim.t;
        }
        if (sim.s[7] === 1 && sim.t > 2) finish();
        else if (sim.phase === BoatPhase.Resting && sim.s[5] === 0 && restAt >= 0 && sim.t - restAt > 1.2 && sim.jet === 0 && (sim.s[3] >= Math.min(depth / 100, 0.13) - 1e-4 || sim.s[6] === 1 || sim.t - restAt > 12)) finish();
      }
      const filling = running && sim.phase === BoatPhase.Filling && sim.s[7] === 0;
      drive(filling ? (speed === 1 && !skipping ? Math.min(1, 0.25 + (hole / 2.6) * (hole / 2.6)) : 0.25) : 0, sim.jet);
      scene.update(sim, dt);
      timeOut.textContent = clock(sim.t);
      levelOut.textContent = num(Math.min(sim.insideLevel, BOAT_HULL.side) * 100, 1);
      drawTimeline();
      void won;
    },
    dispose(): void { drive(0, 0); },
  };
}
