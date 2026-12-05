export interface SimEvent {
  /** simulation time in seconds */
  t: number;
  kind: string;
  /** optional number attached to the event (a duration, a volume...) */
  value?: number;
}
export const DT = 1 / 120;

/** FNV-1a 64-bit hash of the bytes of a Float64Array, as 16 hex digits. Used by determinism tests. */
export function hashState(s: Float64Array): string {
  const b = new Uint8Array(s.buffer, s.byteOffset, s.byteLength);
  let h = 0xcbf29ce484222325n;
  for (let i = 0; i < b.length; i++) {
    h ^= BigInt(b[i]);
    h = (h * 0x100000001b3n) & 0xffffffffffffffffn;
  }
  return h.toString(16).padStart(16, '0');
}
