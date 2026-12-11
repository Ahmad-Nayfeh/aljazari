// The rectangle the machine drawing may appear in (CSS pixels), or null for no limit.
// The level screen sets it when the drawing is magnified, so the enlarged drawing stays inside its slot.
export const clip: { rect: [x: number, y: number, w: number, h: number] | null } = { rect: null };
