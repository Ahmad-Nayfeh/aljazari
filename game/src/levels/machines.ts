// The machines in the order of the home page, with their levels and the quotations shown in their library pages.
import { BOAT_LEVELS } from './boatLevels.ts';
import { KAFFA_LEVELS } from './m2.ts';
import { CLOCK_LEVELS } from './m3.ts';
import { FOUNTAIN_LEVELS } from './m4.ts';
import { PUMP_LEVELS } from './m5.ts';
import { PEACOCK_LEVELS } from './m6.ts';
import { BEAKER_LEVELS } from './m7.ts';
import { CASTLE_LEVELS } from './m8.ts';
import { FLUTE_LEVELS } from './m9.ts';
import { CANDLE_LEVELS } from './m10.ts';
import { LADLE_LEVELS } from './m11.ts';
import { PITCHER_LEVELS } from './m12.ts';

export interface Machine { id: string; levels: string[]; quotes: [key: string, source: string][] }
export const MACHINES: Machine[] = [
  { id: 'm1', levels: BOAT_LEVELS.map((l) => l.id), quotes: [['q8b', 'quoteSrcMs'], ['q8', 'quoteSrcEd']] },
  { id: 'm2', levels: KAFFA_LEVELS, quotes: [['q1', 'quoteSrcMs24'], ['q4', 'quoteSrcEd306']] },
  { id: 'm3', levels: CLOCK_LEVELS, quotes: [['q2', 'quoteSrcEd117']] },
  { id: 'm4', levels: FOUNTAIN_LEVELS, quotes: [['q6', 'quoteSrcEd394']] },
  { id: 'm5', levels: PUMP_LEVELS, quotes: [['q7', 'quoteSrcEd458']] },
  { id: 'm6', levels: PEACOCK_LEVELS, quotes: [['q5', 'quoteSrcEd374']] },
  { id: 'm7', levels: BEAKER_LEVELS, quotes: [['q3', 'quoteSrcEd154']] },
  { id: 'm8', levels: CASTLE_LEVELS, quotes: [['q9', 'quoteSrcEd10']] },
  { id: 'm9', levels: FLUTE_LEVELS, quotes: [['q10', 'quoteSrcEd427']] },
  { id: 'm10', levels: CANDLE_LEVELS, quotes: [['q11', 'quoteSrcEd187']] },
  { id: 'm11', levels: LADLE_LEVELS, quotes: [['q12', 'quoteSrcEdV1']] },
  { id: 'm12', levels: PITCHER_LEVELS, quotes: [['q13', 'quoteSrcEd316']] },
];
