// Settings and progress, kept in localStorage only. Nothing leaves the device.
export type Lang = 'ar' | 'en';
/** one notebook line: the chosen control values, the time of the main event (s), and the level's own results */
export interface Run { c: number[]; t: number | null; r: number[] }
export interface State {
  lang: Lang;
  digits: 'arab' | 'latn';
  timeline: 'auto' | 'ltr' | 'rtl';
  sound: boolean;
  textScale: number;
  lowQuality: boolean;
  done: string[];
  runs: Record<string, Run[]>;
}
const KEY = 'aljazari.v2';
const def = (): State => {
  const nav = (navigator.language || 'ar').toLowerCase();
  const lang: Lang = nav.startsWith('ar') || !nav.startsWith('en') ? 'ar' : 'en';
  const western = ['ar-ae', 'ar-ma', 'ar-dz', 'ar-tn'].some((l) => nav.startsWith(l));
  return { lang, digits: western ? 'latn' : 'arab', timeline: 'auto', sound: true, textScale: 1, lowQuality: false, done: [], runs: {} };
};
export const state: State = (() => {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...def(), ...(JSON.parse(raw) as Partial<State>) };
  } catch { /* private mode: keep defaults */ }
  return def();
})();
export function save(): void {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ignore */ }
}
export function markDone(id: string): void {
  if (!state.done.includes(id)) state.done.push(id);
  save();
}
export function applyDocument(): void {
  const d = document.documentElement;
  d.lang = state.lang;
  d.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
  d.style.setProperty('--ts', String(state.textScale));
}
/** direction in which time grows on the timeline */
export function timelineRtl(): boolean {
  return state.timeline === 'auto' ? state.lang === 'ar' : state.timeline === 'rtl';
}
