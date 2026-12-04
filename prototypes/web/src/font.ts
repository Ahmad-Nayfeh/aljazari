// Font-loading guard for canvas text (see E_technology 6.3).
// Canvas fillText silently falls back to a system font if the web font is not
// loaded, and a Pixi Text texture never refreshes on its own.
import amiri400 from '@fontsource/amiri/files/amiri-arabic-400-normal.woff2?url';
import amiri700 from '@fontsource/amiri/files/amiri-arabic-700-normal.woff2?url';

export const FONT_FAMILY = 'Amiri';
export const FALLBACK_STACK = 'serif';
export type FontMode = 'ok' | 'fail' | 'noguard';
export interface FontState {
  /** family string to give to canvas text right now */
  family: string;
  status: 'loaded' | 'fallback' | 'unguarded';
  /** resolves when the real font becomes usable after a fallback start */
  late: Promise<boolean>;
}

const PROBE = 'خزّان الماء ١٢٫٥';

function timeout<T>(ms: number, v: T): Promise<T> {
  return new Promise((r) => setTimeout(() => r(v), ms));
}

export async function loadFonts(mode: FontMode, waitMs = 3000): Promise<FontState> {
  const bad = mode === 'fail';
  const faces = [
    new FontFace(FONT_FAMILY, `url(${bad ? './missing-font.woff2' : amiri400}) format("woff2")`, { weight: '400' }),
    new FontFace(FONT_FAMILY, `url(${bad ? './missing-font-b.woff2' : amiri700}) format("woff2")`, { weight: '700' }),
  ];
  for (const f of faces) document.fonts.add(f);

  if (mode === 'noguard') {
    // Deliberately wrong: start drawing immediately, never refresh.
    return { family: `${FONT_FAMILY}, ${FALLBACK_STACK}`, status: 'unguarded', late: Promise.resolve(false) };
  }

  const all = Promise.all(faces.map((f) => f.load()))
    .then(() => document.fonts.load(`20px "${FONT_FAMILY}"`, PROBE))
    .then(() => document.fonts.check(`20px "${FONT_FAMILY}"`, PROBE))
    .catch(() => false);
  const ok = await Promise.race([all, timeout(waitMs, false)]);
  if (ok) return { family: `${FONT_FAMILY}, ${FALLBACK_STACK}`, status: 'loaded', late: Promise.resolve(true) };
  // Start anyway with an explicit fallback family; caller must restyle its texts when `late` resolves true.
  return { family: FALLBACK_STACK, status: 'fallback', late: all };
}
