import { sfx, setSound, unlock } from '../audio/audio.ts';
import { num, t } from '../i18n.ts';
import { BOAT_LEVELS } from '../levels/boatLevels.ts';
import { applyDocument, save, state } from '../store.ts';
import { h, type Screen } from './dom.ts';

export function homeScreen(go: (to: string) => void): Screen {
  const levels = BOAT_LEVELS.map((l, i) => {
    const open = i === 0 || state.done.includes(BOAT_LEVELS[i - 1].id);
    const done = state.done.includes(l.id);
    const b = h('button.lv', { onclick: () => { unlock(); sfx.tick(); go('level:' + l.id); }, title: open ? '' : t('locked') },
      h('span.lvno', null, num(i + 1)), h('span.lvname', null, t('l' + l.id)), h('span.lvmark', { 'aria-label': done ? t('done') : '' }, done ? '◆' : open ? '◇' : '·'));
    b.disabled = !open;
    return b;
  });
  const soon = (m: string): HTMLElement => h('div.machine.soon', null, h('h2', null, t(m)), h('p.sub', null, t(m + 'sub')), h('p.note', null, t('soon')));
  const el = h('section.home', null,
    h('header.title', null,
      h('h1', null, t('title')),
      h('p.subtitle', null, t('subtitle')),
      h('p.epigraph', null, t('epigraph')),
      h('p.fullname', null, t('fullName')),
      h('p.bookline', null, t('bookLine'))),
    h('div.machine', null,
      h('h2', null, t('m1')), h('p.sub', null, t('m1sub')),
      h('div.lvs', null, ...levels),
      h('button.btn.small', { onclick: () => go('library:m1') }, t('library'))),
    soon('m2'), soon('m3'),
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

export function libraryScreen(go: (to: string) => void): Screen {
  const quote = (k: string, src: string): HTMLElement => {
    const saved = state.lang; state.lang = 'ar'; const ar = t(k); state.lang = saved;
    return h('figure.q', null, h('blockquote', { lang: 'ar', dir: 'rtl' }, ar), state.lang !== 'ar' ? h('p.trans', null, t(k)) : null, h('figcaption', null, t(src)));
  };
  const el = h('section.library', null,
    h('header.head', null, h('button.btn.icon', { onclick: () => go('home'), 'aria-label': t('back') }, state.lang === 'ar' ? '›' : '‹'), h('h1', null, t('m1')), h('span')),
    h('p.sub', null, t('m1sub')),
    h('h2', null, t('libH1')), h('p', null, t('libP1')),
    quote('q8b', 'quoteSrcMs'), quote('q8', 'quoteSrcEd'),
    h('h2', null, t('libH2')), h('p', null, t('libP2')),
    h('h2', null, t('libH3')), h('p', null, t('libP3')),
    h('p.note', null, t('libMs')));
  return { el };
}
