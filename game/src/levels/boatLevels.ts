// Machine 1 levels. Numbers marked R are our reconstructions (HISTORY_NOTES.md).
/** Hull: length from the text (1.5 spans = 37.5 cm); width, side height and mass are R. */
export const BOAT_HULL = { length: 0.375, width: 0.1, side: 0.06, mass: 0.955 };
/** Reamers (hole diameters in mm). Reaming can only enlarge a hole. */
export const REAMERS_MM = [0.7, 0.8, 0.9, 1.0, 1.1, 1.2, 1.4, 1.7, 2.0, 2.6];
/** Water depths the tub can be filled to (cm). */
export const TUB_DEPTHS_CM = [7, 10, 13, 17, 20];
/** Lead ingots that can be laid in the boat (g). */
export const CARGO_G = [0, 100, 200, 300];

export interface BoatLevel {
  id: string;
  controls: ('reamer' | 'depth' | 'cargo')[];
  hole: number; // starting hole, mm
  depth: number; // starting depth, cm
  /** founder target in minutes, with tolerance; null = none */
  target: { min: number; tol: number } | null;
  /** least whistle (s) to pass; 0 = none */
  whistle: number;
  /** timeline's least span in minutes */
  span: number;
  /** quotation shown on success: i18n key and source key */
  quote?: [string, string];
}
export const BOAT_LEVELS: BoatLevel[] = [
  { id: '1.1', controls: [], hole: 2.6, depth: 13, target: null, whistle: 3, span: 12 },
  { id: '1.2', controls: ['reamer'], hole: 0.7, depth: 13, target: { min: 60, tol: 1 }, whistle: 0, span: 75, quote: ['q8', 'quoteSrcEd'] },
  { id: '1.3', controls: ['depth'], hole: 1.0, depth: 20, target: { min: 60, tol: 1 }, whistle: 5, span: 75, quote: ['q8b', 'quoteSrcMs'] },
  { id: '1.4', controls: ['reamer', 'depth', 'cargo'], hole: 0.7, depth: 20, target: { min: 40, tol: 1 }, whistle: 5, span: 55 },
];
