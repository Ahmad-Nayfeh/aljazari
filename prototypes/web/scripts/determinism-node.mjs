// Determinism measurement, Node side. Run: node scripts/determinism-node.mjs
// Imports the TypeScript sim directly (Node >= 22.18 strips types natively).
import { runDeterminism, derivedConstants, hexOfDouble } from '../src/sim/sim.ts';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const TOTAL = 100000, EVERY = 10000, CPS = [1000, 2000, 5000, 10000, 100000];
const runs = [];
const times = [];
for (let i = 0; i < 3; i++) {
  const t0 = performance.now();
  runs.push(runDeterminism(TOTAL, EVERY, CPS));
  times.push(performance.now() - t0);
}
const same = runs.every((r) => JSON.stringify(r) === JSON.stringify(runs[0]));
const consts = Object.fromEntries(
  Object.entries(derivedConstants()).map(([k, v]) => [k, { value: v.toPrecision(17), hex: hexOfDouble(v) }]),
);
const hashesPath = path.join(root, 'hashes.json');
let hashes = {};
try { hashes = JSON.parse(fs.readFileSync(hashesPath, 'utf8')); } catch {}
hashes.spec = { total_steps: TOTAL, hash_every: EVERY, hash: 'FNV-1a 64 over 32 little-endian bytes of [V1,V2,theta,omega]' };
hashes.node = { engine: `node ${process.version} (V8 ${process.versions.v8}) ${process.arch}`, runs: 3, all_runs_identical: same, ms_per_run: times.map((t) => Math.round(t)), hashes: runs[0].hashes };
fs.writeFileSync(hashesPath, JSON.stringify(hashes, null, 2) + '\n');
fs.writeFileSync(path.join(root, 'state_checkpoints.json'), JSON.stringify({
  note: 'State after N completed steps. state = toPrecision(17) decimal, hex = IEEE-754 binary64 big-endian hex. Order: [V1 m^3, V2 m^3, theta rad, omega rad/s].',
  produced_by: hashes.node.engine,
  derived_constants: consts,
  checkpoints: runs[0].checkpoints,
}, null, 2) + '\n');
console.log('identical across 3 runs:', same, 'ms:', times.map((t) => t.toFixed(0)).join(','));
for (const h of runs[0].hashes) console.log(h.step, h.hash);
for (const c of runs[0].checkpoints) console.log(c.step, c.state.join(' '));
console.log(consts);
