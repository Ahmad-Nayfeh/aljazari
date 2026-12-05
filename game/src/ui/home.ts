import { sfx, setSound, unlock } from '../audio/audio.ts';
import { num, t } from '../i18n.ts';
import { BOAT_LEVELS } from '../levels/boatLevels.ts';
import { KAFFA_LEVELS } from '../levels/m2.ts';
import { applyDocument, save, state } from '../store.ts';
import { h, type Screen } from './dom.ts';

export function homeScreen(go: (to: string) => void): Screen {
  const all = [...BOAT_LEVELS.map((l) => l.id), ...KAFFA_LEVELS];
  const machine = (m: string, ids: string[]): HTMLElement => h('div.machine', null,
    h('h2', null, t(m)), h('p.sub', null, t(m + 'sub')),
    h('div.lvs', null, ...ids.map((id, i) => {
      const k = all.indexOf(id);
      const open = k === 0 || state.done.includes(all[k - 1]);
      const done = state.done.includes(id);
      const b = h('button.lv', { onclick: () => { unlock(); sfx.tick(); go('level:' + id); }, title: open ? '' : t('locked') },
        h('span.lvno', null, num(i + 1)), h('span.lvname', null, t('l' + id)), h('span.lvmark', { 'aria-label': done ? t('done') : '' }, done ? '◆' : open ? '◇' : '·'));
      b.disabled = !open;
      return b;
    })),
    h('button.btn.small', { onclick: () => go('library:' + m) }, t('library')));
  const soon = (m: string): HTMLElement => h('div.machine.soon', null, h('h2', null, t(m)), h('p.sub', null, t(m + 'sub')), h('p.note', null, t('soon')));
  const el = h('section.home', null,
    h('header.title', null,
      h('h1', null, t('title')),
      h('p.subtitle', null, t('subtitle')),
      h('p.epigraph', null, t('epigraph')),
      h('p.fullname', null, t('fullName')),
      h('p.bookline', null, t('bookLine'))),
    machine('m1', BOAT_LEVELS.map((l) => l.id)), machine('m2', KAFFA_LEVELS), soon('m3'),
    h('footer', null, h('button.btn', { onclick: () => go('settings') }, t('settings')), h('p.privacy', null, t('privacy'))));
  return { el };
}

export function settingsScreen(go: (to: string) => void): Screen {
  function row<T extends string | number | boolean>(label: string, cur: T, opts: [T, string][], set: (v: T) => void): HTMLElement {
    return h('div.srow', null, h('span', null, t(label)),
      h('div.segs', { role: 'group', 'aria-label': t(label) }, ...opts.map(([v, name]) =>
        h('button.seg', { 'aria-pressed': String(v === cur), onclick: () => { set(v); save(); applyDocument(); setSound(state.sound); unlock(); sfx.tick(); go('settings'); } }, name))));
  }
  const el = h('section.settings', null,
    h('header.head', null, h('button.btn.icon', { onclick: () => go('home'), 'aria-label': t('back') }, state.lang === 'ar' ? '›' : '‹'), h('h1', null, t('settings')), h('span')),
    row('lang', state.lang, [['ar', 'العربية'], ['en', 'English']], (v) => { state.lang = v; }),
    row('digits', state.digits, [['arab', t('dArab')], ['latn', t('dLatn')]], (v) => { state.digits = v; }),
    row('tdir', state.timeline, [['auto', t('auto')], ['rtl', t('rtl')], ['ltr', t('ltr')]], (v) => { state.timeline = v; }),
    row('sound', state.sound, [[true, t('on')], [false, t('off')]], (v) => { state.sound = v; }),
    row('textSize', state.textScale, [[0.9, t('small')], [1, t('normal')], [1.2, t('large')]], (v) => { state.textScale = v; }),
    row('quality', state.lowQuality, [[false, t('high')], [true, t('low')]], (v) => { state.lowQuality = v; }),
    h('div.srow', null, h('span'), h('button.btn.small', { onclick: () => { if (confirm(t('eraseAsk'))) { state.done = []; state.runs = {}; save(); go('home'); } } }, t('erase'))),
    h('p.privacy', null, t('privacy')));
  return { el };
}

export function libraryScreen(m: string, go: (to: string) => void): Screen {
  const two = m === 'm2';
  const quote = (k: string, src: string): HTMLElement => {
    const saved = state.lang; state.lang = 'ar'; const ar = t(k); state.lang = saved;
    return h('figure.q', null, h('blockquote', { lang: 'ar', dir: 'rtl' }, ar), state.lang !== 'ar' ? h('p.trans', null, t(k)) : null, h('figcaption', null, t(src)));
  };
  const el = h('section.library', null,
    h('header.head', null, h('button.btn.icon', { onclick: () => go('home'), 'aria-label': t('back') }, state.lang === 'ar' ? '›' : '‹'), h('h1', null, t(m)), h('span')),
    h('p.sub', null, t(m + 'sub')),
    h('h2', null, t('libH1')), h('p', null, t(two ? 'lib2P1' : 'libP1')),
    ...(two ? [quote('q1', 'quoteSrcMs24')] : [quote('q8b', 'quoteSrcMs'), quote('q8', 'quoteSrcEd')]),
    h('h2', null, t('libH2')), h('p', null, t(two ? 'lib2P2' : 'libP2')),
    h('h2', null, t('libH3')), h('p', null, t(two ? 'lib2P3' : 'libP3')),
    h('p.note', null, t(two ? 'lib2Ms' : 'libMs')));
  return { el };
}
