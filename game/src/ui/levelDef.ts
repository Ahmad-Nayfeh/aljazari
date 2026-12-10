import type { SimEvent } from '../sim/events.ts';
import type { Run } from '../store.ts';

export interface Ctl {
  /** i18n keys */
  label: string; unit: string;
  options: number[]; frac: number;
  /** a reamer: can only go up; `fresh` is the label of the "start again" button, `hint` explains */
  onlyUp?: boolean; fresh?: string; hint?: string;
  /** i18n keys shown on the chips in place of the numbers (a choice between things, not sizes) */
  names?: string[];
}
export interface Sim { readonly t: number; readonly events: SimEvent[]; step(): void }
export interface Mark { t: number; cls: 'now' | 'whistle'; glyph: string }
/** Everything machine-specific about one level; the level screen knows nothing about boats or buckets. */
export interface LevelDef<S extends Sim = Sim> {
  id: string;
  controls: Ctl[];
  start: number[];
  /** target band on the timeline (seconds) */
  target: { sec: number; tol: number } | null;
  /** timeline's least span (s) and its unit */
  span: number; unit: 'h' | 'min' | 's';
  legend: [letter: string, key: string][];
  primary: string;
  quote?: [string, string];
  readouts: [key: string, value: (s: S) => string][];
  make(c: number[]): S;
  launch(s: S): void;
  /** seconds until the next sudden event (0 while one is happening) */
  timeToNext(s: S): number;
  done(s: S): boolean;
  judge(s: S, c: number[]): { ok: boolean; text: string; run: Run };
  /** a line shown while the run is still going (optional) */
  interim?(s: S): string;
  marks(s: S): Mark[];
  voice(kind: string): void;
  sound(s: S, realTime: boolean, running: boolean): void;
  update(s: S, dt: number): void;
  layout(x: number, y: number, w: number, h: number): void;
  nb: { heads: string[]; row(r: Run): string[]; plot?: { x(r: Run): number; min: number; max: number; caption: string } };
}
