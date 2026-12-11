// All sound is synthesised here with WebAudio: no samples, so nothing to license.
import { state } from '../store.ts';

let ctx: AudioContext | null = null;
let master: GainNode;
let noiseBuf: AudioBuffer;
let trickleGain: GainNode;
let whistleOsc: OscillatorNode, whistleGain: GainNode, breathGain: GainNode, breathFilter: BiquadFilterNode, vib: OscillatorNode;

export function unlock(): void {
  if (ctx) { if (ctx.state === 'suspended') void ctx.resume(); return; }
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = state.sound ? 0.8 : 0;
  master.connect(ctx.destination);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0);
  let seed = 12345;
  for (let i = 0; i < d.length; i++) { seed = (seed * 1664525 + 1013904223) >>> 0; d[i] = (seed / 4294967296) * 2 - 1; }
  // trickle: band-passed noise
  const n = ctx.createBufferSource();
  n.buffer = noiseBuf; n.loop = true;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass'; bp.frequency.value = 2400; bp.Q.value = 0.8;
  trickleGain = ctx.createGain(); trickleGain.gain.value = 0;
  n.connect(bp).connect(trickleGain).connect(master);
  n.start();
  // whistle: a pure tone with a little breath and vibrato
  whistleOsc = ctx.createOscillator(); whistleOsc.type = 'sine'; whistleOsc.frequency.value = 1700;
  vib = ctx.createOscillator(); vib.frequency.value = 5.5;
  const vibGain = ctx.createGain(); vibGain.gain.value = 9;
  vib.connect(vibGain).connect(whistleOsc.frequency);
  whistleGain = ctx.createGain(); whistleGain.gain.value = 0;
  whistleOsc.connect(whistleGain).connect(master);
  const n2 = ctx.createBufferSource(); n2.buffer = noiseBuf; n2.loop = true;
  breathFilter = ctx.createBiquadFilter(); breathFilter.type = 'bandpass'; breathFilter.frequency.value = 1700; breathFilter.Q.value = 6;
  breathGain = ctx.createGain(); breathGain.gain.value = 0;
  n2.connect(breathFilter).connect(breathGain).connect(master);
  whistleOsc.start(); vib.start(); n2.start();
}
export function setSound(on: boolean): void {
  if (ctx) master.gain.setTargetAtTime(on ? 0.8 : 0, ctx.currentTime, 0.05);
}
/** continuous sounds, driven every frame from the simulation: inflow (0..1) and whistle jet speed (m/s) */
export function drive(flow: number, jet: number): void {
  if (!ctx) return;
  const now = ctx.currentTime;
  trickleGain.gain.setTargetAtTime(Math.min(0.05, flow * 0.05), now, 0.15);
  const g = jet > 0 ? Math.min(1, (jet - 8) / 18) : 0;
  const f = 1250 + jet * 22; // a harder blow sounds sharper
  whistleOsc.frequency.setTargetAtTime(f, now, 0.04);
  breathFilter.frequency.setTargetAtTime(f, now, 0.04);
  whistleGain.gain.setTargetAtTime(g * 0.16, now, 0.05);
  breathGain.gain.setTargetAtTime(g * 0.10, now, 0.05);
}
// two flutes, each a tone with its octave and a little breath; made at the first call
interface Voice { o: OscillatorNode; o2: OscillatorNode; g: GainNode; g2: GainNode; n: GainNode; f: BiquadFilterNode }
let voices: Voice[] | null = null;
const FLUTE_HZ = [587.33, 440];
/** continuous flutes of Machine 9, driven every frame by the air speed in each windway (m/s; 0 = silent) */
export function flutes(a: number, b: number): void {
  if (!ctx) return;
  if (!voices) {
    if (a <= 0 && b <= 0) return;
    const c = ctx;
    voices = FLUTE_HZ.map((hz) => {
      const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = hz;
      const o2 = c.createOscillator(); o2.type = 'sine'; o2.frequency.value = hz * 2;
      const lfo = c.createOscillator(); lfo.frequency.value = 4.6; const lg = c.createGain(); lg.gain.value = hz * 0.004;
      lfo.connect(lg); lg.connect(o.frequency);
      const g = c.createGain(); g.gain.value = 0; const g2 = c.createGain(); g2.gain.value = 0;
      const src = c.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
      const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = hz * 2; f.Q.value = 3;
      const n = c.createGain(); n.gain.value = 0;
      o.connect(g).connect(master); o2.connect(g2).connect(master); src.connect(f).connect(n).connect(master);
      o.start(); o2.start(); lfo.start(); src.start(0, Math.random());
      return { o, o2, g, g2, n, f };
    });
  }
  const now = ctx.currentTime;
  [a, b].forEach((v, i) => {
    const vo = voices![i], hz = FLUTE_HZ[i];
    const speaks = v >= 6 && v <= 28, shriek = v > 28;
    const loud = speaks ? 0.04 + (0.07 * (v - 6)) / 22 : 0;
    // blown harder the pitch rises a little; overblown it jumps to the octave and turns harsh
    vo.o.frequency.setTargetAtTime(hz * (1 + 0.003 * (v - 16)) * (shriek ? 2 : 1), now, 0.05);
    vo.o2.frequency.setTargetAtTime(hz * 2 * (1 + 0.003 * (v - 16)) * (shriek ? 1.5 : 1), now, 0.05);
    vo.g.gain.setTargetAtTime(shriek ? 0.07 : loud, now, 0.08);
    vo.g2.gain.setTargetAtTime(shriek ? 0.06 : loud * 0.25, now, 0.08);
    vo.n.gain.setTargetAtTime(shriek ? 0.05 : v > 1 ? 0.012 + loud * 0.15 : 0, now, 0.08);
  });
}
/** stop every continuous voice (leaving a level) */
export function hush(): void { drive(0, 0); flutes(0, 0); }
function burst(freq0: number, freq1: number, dur: number, gain: number, type: BiquadFilterType = 'lowpass'): void {
  if (!ctx) return;
  const now = ctx.currentTime;
  const n = ctx.createBufferSource(); n.buffer = noiseBuf;
  const f = ctx.createBiquadFilter(); f.type = type;
  f.frequency.setValueAtTime(freq0, now); f.frequency.exponentialRampToValueAtTime(freq1, now + dur);
  const g = ctx.createGain(); g.gain.setValueAtTime(gain, now); g.gain.exponentialRampToValueAtTime(0.001, now + dur);
  n.connect(f).connect(g).connect(master);
  n.start(now, Math.random()); n.stop(now + dur + 0.05);
}
function tone(freq: number, dur: number, gain: number, type: OscillatorType = 'sine', slide = 1): void {
  if (!ctx) return;
  const now = ctx.currentTime;
  const o = ctx.createOscillator(); o.type = type;
  o.frequency.setValueAtTime(freq, now); o.frequency.exponentialRampToValueAtTime(freq * slide, now + dur);
  const g = ctx.createGain(); g.gain.setValueAtTime(gain, now); g.gain.exponentialRampToValueAtTime(0.001, now + dur);
  o.connect(g).connect(master);
  o.start(now); o.stop(now + dur + 0.05);
}
export const sfx = {
  tick: (): void => tone(880, 0.05, 0.05, 'triangle'),
  ream: (): void => { burst(5200, 2600, 0.22, 0.07, 'bandpass'); tone(420, 0.08, 0.03, 'square', 0.8); },
  launch: (): void => { burst(900, 250, 0.35, 0.16); tone(140, 0.25, 0.10, 'sine', 0.6); },
  founder: (): void => { burst(2600, 180, 0.9, 0.30); tone(95, 0.6, 0.22, 'sine', 0.5); setTimeout(() => sfx.bubble(), 250); setTimeout(() => sfx.bubble(), 520); },
  bubble: (): void => tone(500 + Math.random() * 300, 0.09, 0.07, 'sine', 2.1),
  gurgle: (): void => { for (let i = 0; i < 5; i++) setTimeout(() => sfx.bubble(), i * 90); },
  /** the bucket tips: a slosh of water into the trough */
  pour: (): void => { burst(1400, 500, 0.7, 0.22); tone(180, 0.3, 0.08, 'sine', 0.7); setTimeout(() => sfx.bubble(), 300); },
  /** the servant rolls out and her doors swing open: a wooden knock, then a second */
  doors: (): void => { burst(700, 220, 0.12, 0.2); tone(160, 0.12, 0.12, 'triangle', 0.6); setTimeout(() => { burst(600, 200, 0.1, 0.16); tone(130, 0.1, 0.1, 'triangle', 0.6); }, 160); },
  /** a glass set back on the hand, and the servant pushed home */
  clink: (): void => { tone(2100, 0.25, 0.06); tone(3150, 0.18, 0.03); setTimeout(() => burst(500, 200, 0.1, 0.1), 220); },
  /** a struck brass bowl: three inharmonic partials */
  bell: (): void => { tone(523, 2.2, 0.10); tone(523 * 2.76, 1.4, 0.05); tone(523 * 5.4, 0.8, 0.025); },
  /** a jet starting: air and water hiss up through a narrow pipe */
  jet: (): void => { burst(900, 5200, 0.45, 0.10, 'bandpass'); setTimeout(() => burst(4200, 3000, 0.5, 0.05, 'highpass'), 200); },
  /** a brass valve thrown over by a falling bucket */
  valve: (): void => { tone(1320, 0.09, 0.07, 'square', 0.7); tone(2480, 0.16, 0.04); burst(1800, 600, 0.06, 0.12, 'bandpass'); },
  /** a wooden axle turning under load */
  creak: (): void => { tone(210 + Math.random() * 40, 0.22, 0.035, 'sawtooth', 1.35); burst(900, 1500, 0.18, 0.03, 'bandpass'); },
  /** metal on metal: the piston hits the cylinder head, or a valve is jammed shut */
  clank: (): void => { tone(310, 0.5, 0.12, 'square', 0.97); tone(310 * 2.4, 0.35, 0.07); tone(310 * 4.1, 0.2, 0.04); burst(3000, 800, 0.05, 0.2); },
  /** water arriving at the top of a pipe and spilling into a channel */
  spill: (): void => { burst(3000, 900, 1.1, 0.16, 'bandpass'); setTimeout(() => sfx.bubble(), 150); setTimeout(() => sfx.bubble(), 420); setTimeout(() => sfx.bubble(), 700); },
  /** a siphon breaking: it sucks air */
  slurp: (): void => { burst(500, 2600, 0.5, 0.14, 'bandpass'); for (let i = 0; i < 4; i++) setTimeout(() => tone(260 + i * 70, 0.08, 0.06, 'sine', 1.8), 120 + i * 80); },
  /** a small door on a hinge, then a soft two-note chime as a figure comes out */
  figure: (): void => { burst(800, 300, 0.08, 0.14); setTimeout(() => { tone(1175, 0.5, 0.05); tone(1568, 0.7, 0.04); }, 120); },
  /** a reed pen drawn across paper */
  scratch: (): void => { burst(3800, 5200, 0.16, 0.05, 'bandpass'); setTimeout(() => burst(4600, 3400, 0.1, 0.035, 'bandpass'), 120); },
  /** the last drops */
  drip: (): void => { for (let i = 0; i < 3; i++) setTimeout(() => tone(900 - i * 120, 0.07, 0.06, 'sine', 1.9), i * 260); },
};
