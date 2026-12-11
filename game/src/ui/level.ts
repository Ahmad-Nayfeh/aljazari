// The level screen: commission, instruments, timeline, controls, notebook, result. Machine-independent.
import { drive, sfx, unlock } from '../audio/audio.ts';
import { clock, num, t } from '../i18n.ts';
import { clip } from '../render/clip.ts';
import { markDone, save, state, timelineRtl, type Run } from '../store.ts';
import { h, type Screen } from './dom.ts';
import type { LevelDef, Sim } from './levelDef.ts';

const SPEEDS = [1, 60, 600];

export function levelScreen<S extends Sim>(L: LevelDef<S>, nextId: string | null, machine: string, go: (to: string) => void): Screen {
  const id = L.id;
  const c = L.start.slice();
  let sim = L.make(c);
  let running = false, finished = false;
  let speed = 1, skipping = false;
  let seen = 0;
  const runs: Run[] = (state.runs[id] ??= []);
  const U = L.unit === 'h' ? 3600 : L.unit === 'min' ? 60 : 1;

  const timeOut = h('b', null, clock(0));
  const outs = L.readouts.map(() => h('b', null, ''));
  const result = h('p.result', { role: 'status', 'aria-live': 'polite' });
  const tl = h('div.timeline');
  const primary = h('button.btn.primary', { onclick: onPrimary }, t(L.primary));
  const speedBtns = SPEEDS.map((v) => h('button.seg', { onclick: () => setSpeed(v), 'aria-pressed': 'false' }, num(v) + '×'));
  const skipBtn = h('button.btn.small', { onclick: onSkip, title: t('skip'), 'aria-label': t('skip') }, '⏭');
  const dense = L.controls.length >= 3;
  const chipsBox = h(dense ? 'div.tuning.dense' : 'div.tuning');
  const sheet = h('div.sheet', { hidden: true });
  const card = h('div.card', { hidden: true });
  /** the drawing magnified: the touched point as fractions of the slot, or null */
  let zoom: [number, number] | null = null;
  const glass = h('button.glass', { 'aria-label': t('zoom') }, '⊕');
  const slot = h('div.slot', null, glass);
  slot.addEventListener('click', (e) => {
    const r = slot.getBoundingClientRect();
    zoom = zoom ? null : e.target === glass ? [0.5, 0.5] : [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height];
    glass.textContent = zoom ? '⊖' : '⊕';
    slot.classList.toggle('zoomed', !!zoom);
    screen.layout?.();
  });
  const el = h(dense ? 'section.level.dense' : 'section.level', null,
    h('header.head', null,
      h('button.btn.icon', { onclick: () => go('home'), 'aria-label': t('back') }, state.lang === 'ar' ? '›' : '‹'),
      h('h1', null, h('span.lvno', null, num(Number(id.split('.')[1]))), ' ', t('l' + id)),
      h('button.btn.small', { onclick: () => toggleNotebook(true) }, t('notebook'))),
    h('button.goal', { onclick: () => showBrief(true), title: t('brief') }, h('span.seal', null, '◆'), ' ', t('g' + id), ' ', h('span.more', { 'aria-hidden': 'true' }, '…')),
    slot,
    h('p.legend', null, ...L.legend.map(([letter, key]) => h('span', null, h('i', null, letter), ' ' + t(key)))),
    h('div.panel', null,
      h(L.readouts.length >= 2 ? 'div.readouts.many' : 'div.readouts', null,
        h('span', null, t('time') + ' ', timeOut),
        ...L.readouts.map(([key], i) => h('span', null, t(key) + ' ', outs[i]))),
      tl, result,
      h('div.controls', null, primary, h('div.segs', { role: 'group' }, ...speedBtns), skipBtn),
      chipsBox),
    sheet, card);

  function buildChips(): void {
    chipsBox.replaceChildren();
    L.controls.forEach((ctl, k) => {
      const row = h('div.chips', { role: 'group', 'aria-label': t(ctl.label) });
      ctl.options.forEach((d, i) => {
        const b = h('button.chip', { onclick: () => choose(k, d), 'aria-pressed': String(d === c[k]) }, ctl.names ? t(ctl.names[i]) : num(d, ctl.frac));
        if (running || (ctl.onlyUp && d < c[k])) b.disabled = true;
        row.append(b);
      });
      const box = h('div.ctl', null, h('label', null, t(ctl.label) + (ctl.unit ? ' — ' + t(ctl.unit) : '')), row);
      if (ctl.fresh) {
        const fresh = h('button.btn.small', { onclick: () => choose(k, ctl.options[0], true), title: ctl.hint ? t(ctl.hint) : '' }, t(ctl.fresh));
        fresh.disabled = running || c[k] === ctl.options[0];
        // with many controls there is no room for the hint line: the button joins the row of chips
        if (dense) row.append(fresh);
        else box.append(h('div.ctlfoot', null, h('small', null, ctl.hint ? t(ctl.hint) : ''), fresh));
      }
      chipsBox.append(box);
    });
  }
  function choose(k: number, d: number, fresh = false): void {
    const ctl = L.controls[k];
    if (running || (ctl.onlyUp && !fresh && d < c[k])) return;
    unlock();
    if (ctl.onlyUp) sfx.ream(); else sfx.tick();
    c[k] = d;
    resetRun();
  }
  function resetRun(): void {
    sim = L.make(c);
    running = false; finished = false; skipping = false; seen = 0;
    setSpeed(1);
    primary.textContent = t(L.primary);
    result.textContent = '';
    el.classList.remove('won');
    buildChips();
    drawTimeline(true);
  }
  function onPrimary(): void {
    unlock();
    if (!running && !finished) {
      L.launch(sim);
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
    if (finished) return;
    if (!running) onPrimary();
    skipping = true;
  }

  // ---------- timeline ----------
  let tmax = 0;
  const X = (sec: number): number => { const u = Math.min(1, sec / tmax); return (timelineRtl() ? 1 - u : u) * 100; };
  function drawTimeline(force = false): void {
    const need = Math.max(L.span, sim.t * 1.08, ...runs.map((r) => (r.t ?? 0) * 1.05));
    if (!force && need <= tmax) { moveCursor(); return; }
    const grain = L.unit === 'h' ? 3600 : L.unit === 'min' ? 300 : 20;
    tmax = Math.ceil(need / grain) * grain;
    const units = tmax / U;
    const step = [1, 2, 5, 10, 15, 30, 60, 120, 300, 600].find((s) => units / s <= 7) ?? 1200;
    let html = `<svg viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true">`;
    if (L.target) {
      const a = X(L.target.sec - L.target.tol), b = X(L.target.sec + L.target.tol);
      html += `<rect class="band" x="${Math.min(a, b)}" y="6" width="${Math.max(0.8, Math.abs(b - a))}" height="12"/>`;
    }
    html += `<line class="axis" x1="0" x2="100" y1="12" y2="12"/></svg>`;
    for (let m = 0; m <= units + 1e-9; m += step) html += `<span class="tick" style="left:${X(m * U)}%"><i></i>${num(m)}</span>`;
    if (L.target) html += `<span class="mark target" style="left:${X(L.target.sec)}%" title="${t('target')}">◇</span>`;
    for (const r of runs) if (r.t != null) html += `<span class="mark ghost" style="left:${X(r.t)}%">◆</span>`;
    html += `<span class="marks"></span><span class="cursor"></span>`;
    tl.innerHTML = html + `<span class="unit">${t(L.unit === 'h' ? 'hrs' : L.unit === 'min' ? 'min' : 'secs')}</span>`;
    nMarks = -1;
    moveCursor();
  }
  let nMarks = -1;
  function moveCursor(): void {
    const cur = tl.querySelector<HTMLElement>('.cursor');
    if (cur) cur.style.left = X(sim.t) + '%';
    const marks = L.marks(sim);
    if (marks.length !== nMarks) {
      nMarks = marks.length;
      const box = tl.querySelector<HTMLElement>('.marks');
      if (box) box.innerHTML = marks.map((m) => `<span class="mark ${m.cls}" style="left:${X(m.t)}%">${m.glyph}</span>`).join('');
    }
  }

  // ---------- notebook ----------
  /** the commission is read on a card of its own before the work begins, and again whenever the goal line is touched */
  function showBrief(open: boolean): void {
    if (open) sheet.replaceChildren(h('div.sheetin.brief', null,
      h('h2', null, h('span.lvno', null, num(Number(id.split('.')[1]))), ' ', t('l' + id)),
      h('p', null, t('c' + id)),
      h('p.goalline', null, h('span.seal', null, '◆'), ' ', t('g' + id)),
      h('button.btn.primary', { onclick: () => showBrief(false) }, t('begin'))));
    sheet.hidden = !open;
  }
  function toggleNotebook(open: boolean): void {
    unlock(); sfx.tick();
    if (!open) { sheet.hidden = true; return; }
    const rows = runs.map((r) => h('tr', null, ...L.nb.row(r).map((s) => h('td', null, s))));
    let plot: HTMLElement | null = null;
    const P = L.nb.plot;
    const pts = runs.filter((r) => r.t != null);
    if (P && pts.length >= 2) {
      const ymax = Math.max(L.span / U, ...pts.map((p) => p.t! / U)) * 1.08;
      const px = (d: number): number => 8 + ((d - P.min) / (P.max - P.min)) * 88, py = (m: number): number => 56 - (m / ymax) * 50;
      let s = `<svg viewBox="0 0 100 62"><line class="axis" x1="8" y1="56" x2="98" y2="56"/><line class="axis" x1="8" y1="4" x2="8" y2="56"/>`;
      if (L.target) s += `<line class="tgt" x1="8" x2="98" y1="${py(L.target.sec / U)}" y2="${py(L.target.sec / U)}"/>`;
      for (const p of pts) s += `<circle cx="${px(P.x(p))}" cy="${py(p.t! / U)}" r="1.6"/>`;
      plot = h('figure.plot', { html: s + `</svg><figcaption>${t(P.caption)}</figcaption>` });
    }
    sheet.replaceChildren(
      h('div.sheetin', null,
        h('header', null, h('h2', null, t('notebook')), h('button.btn.icon', { onclick: () => toggleNotebook(false), 'aria-label': t('back') }, '✕')),
        runs.length ? h('table', null, h('thead', null, h('tr', null, ...L.nb.heads.map((k) => h('th', null, t(k))))), h('tbody', null, ...rows)) : h('p', null, t('nbEmpty')),
        plot));
    sheet.hidden = false;
  }

  // ---------- finishing a run ----------
  function finish(): void {
    finished = true; running = false;
    const j = L.judge(sim, c);
    runs.push(j.run);
    if (runs.length > 40) runs.splice(0, runs.length - 40);
    save();
    result.textContent = j.text;
    primary.textContent = t('again');
    buildChips(); // the next choice can be made at once
    drawTimeline(true);
    if (j.ok) win(j.text);
  }
  function win(text: string): void {
    markDone(id);
    el.classList.add('won');
    setTimeout(() => {
      if (!el.isConnected) return;
      sfx.bell();
      const q = L.quote;
      card.replaceChildren(h('div.cardin', null,
        q ? h('p.says', null, t('jazariSays')) : null,
        q ? h('blockquote', { lang: 'ar', dir: 'rtl' }, inArabic(q[0])) : null,
        q && state.lang !== 'ar' ? h('p.trans', null, t(q[0])) : null,
        q ? h('p.src', null, t(q[1])) : null,
        h('p.res', null, text),
        h('div.cardbtns', null,
          h('button.btn', { onclick: () => { card.hidden = true; el.classList.remove('won'); } }, t('again')),
          h('button.btn.primary', { onclick: () => go(nextId ? 'level:' + nextId : 'library:' + machine) }, nextId ? t('next') : t('library')))));
      card.hidden = false;
    }, 1400);
  }
  /** the Arabic original, whatever the interface language */
  function inArabic(key: string): string {
    const saved = state.lang;
    state.lang = 'ar';
    const s = t(key);
    state.lang = saved;
    return s;
  }

  buildChips();
  setSpeed(1);

  showBrief(true);
  const screen: Screen = {
    el,
    layout(): void {
      const r = slot.getBoundingClientRect();
      if (zoom) {
        // twice the size, with the touched point brought to the middle of the slot (as far as the edges allow)
        const w = r.width * 2, hh = r.height * 2;
        const x = Math.min(r.left, Math.max(r.right - w, r.left + r.width / 2 - zoom[0] * w));
        const y = Math.min(r.top, Math.max(r.bottom - hh, r.top + r.height / 2 - zoom[1] * hh));
        clip.rect = [r.left, r.top, r.width, r.height];
        L.layout(x, y, w, hh);
      } else {
        clip.rect = null;
        L.layout(r.left, r.top, r.width, r.height);
      }
      drawTimeline(true);
    },
    frame(dt: number): void {
      if (running) {
        let steps = skipping ? 40000 : speed * 2;
        // suspense: come back to real time for the last seconds before the event, and stay there while it happens
        const left = L.timeToNext(sim);
        if (left < 3) { if (speed > 1 || skipping) setSpeed(1); steps = 2; }
        else if (steps / 120 > left - 3) steps = Math.max(2, Math.floor((left - 3) * 120));
        for (let i = 0; i < steps && !L.done(sim); i++) sim.step();
        // when many events land in one frame (fast forward), only the last few are heard
        if (sim.events.length - seen > 3) seen = sim.events.length - 3;
        for (; seen < sim.events.length; seen++) L.voice(sim.events[seen].kind);
        if (L.done(sim)) finish();
        else if (L.interim) { const m = L.interim(sim); if (m !== result.textContent) result.textContent = m; }
      }
      L.sound(sim, speed === 1 && !skipping, running);
      L.update(sim, dt);
      timeOut.textContent = L.unit === 'h' ? clock(sim.t / 60) : clock(sim.t);
      L.readouts.forEach(([, f], i) => { outs[i].textContent = f(sim); });
      drawTimeline();
    },
    dispose(): void { drive(0, 0); watch.disconnect(); clip.rect = null; },
  };
  // the drawing follows its slot: a readout that wraps, or a keyboard that opens, changes the slot's size
  let slotW = 0, slotH = 0;
  const watch = new ResizeObserver(() => {
    const r = slot.getBoundingClientRect();
    if (Math.abs(r.width - slotW) < 1 && Math.abs(r.height - slotH) < 1) return;
    slotW = r.width; slotH = r.height;
    screen.layout?.();
  });
  watch.observe(slot);
  return screen;
}
