// Runs the Linux headless determinism script in 3 separate processes, merges the web-export result
// (results/det_web_raw.json from `measure.mjs det`), writes hashes.json + state_checkpoints.json and
// compares with ../web/{hashes,state_checkpoints}.json if present.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const GODOT = process.env.GODOT || '/opt/godot/Godot_v4.7.2-stable_linux.x86_64';
const dec = hex => { const b = Buffer.from(hex, 'hex'); const v = b.readDoubleBE(0); return Object.is(v, -0) ? '-0.0000000000000000' : v.toPrecision(17); };
const linux = [];
for (let i = 0; i < 3; i++) {
  const out = execFileSync(GODOT, ['--headless', '--path', '.', '--script', 'res://det_run.gd'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  linux.push(JSON.parse(out.split('\n').find(l => l.startsWith('DET_JSON ')).slice(9)));
}
const web = JSON.parse(fs.readFileSync('results/det_web_raw.json', 'utf8'));
const flat = procs => procs.flatMap(p => p.runs);
const same = runs => runs.every(r => JSON.stringify(r.hashes) === JSON.stringify(runs[0].hashes) && JSON.stringify(r.checkpoints) === JSON.stringify(runs[0].checkpoints));
const lr = flat(linux), wr = flat(web.loads);
const hashes = {
  spec: { total_steps: 100000, hash_every: 10000, hash: 'FNV-1a 64 over 32 little-endian bytes of [V1,V2,theta,omega]' },
  godot_linux_headless: { engine: 'Godot ' + linux[0].engine + ' linux.x86_64 editor binary, --headless --script', runs: lr.length, processes: linux.length, all_runs_identical: same(lr), ms_per_run: lr.map(r => Math.round(r.ms)), hashes: lr[0].hashes },
  godot_web_chromium: { engine: 'Godot ' + web.loads[0].engine + ' web export (wasm, nothreads) in headless ' + web.browser, runs: wr.length, page_loads: web.loads.length, all_runs_identical: same(wr), ms_per_run: wr.map(r => Math.round(r.ms)), hashes: wr[0].hashes },
};
hashes.linux_equals_web = JSON.stringify(lr[0].hashes) === JSON.stringify(wr[0].hashes) && JSON.stringify(lr[0].checkpoints) === JSON.stringify(wr[0].checkpoints);
const cps = src => src.checkpoints.map(c => ({ step: c.step, state: c.hex.map(dec), hex: c.hex }));
const constOut = c => Object.fromEntries(Object.entries(c).map(([k, hex]) => [k, { value: dec(hex), hex }]));
const state = {
  note: 'State after N completed steps. hex = IEEE-754 binary64 big-endian bit pattern emitted by GDScript; state = that bit pattern printed with toPrecision(17) by Node (GDScript has no %.17g). Order: [V1 m^3, V2 m^3, theta rad, omega rad/s].',
  primary_constants_as_parsed_by_gdscript: constOut(linux[0].constants.primary),
  derived_constants: constOut(linux[0].constants.derived),
  constants_identical_linux_web: JSON.stringify(linux[0].constants) === JSON.stringify(web.loads[0].constants),
  godot_linux_headless: cps(lr[0]),
  godot_web_chromium: cps(wr[0]),
};
// comparison with the web-stack prototype
const cmp = { reference_present: false };
try {
  const rh = JSON.parse(fs.readFileSync('../web/hashes.json', 'utf8'));
  const rs = JSON.parse(fs.readFileSync('../web/state_checkpoints.json', 'utf8'));
  cmp.reference_present = true;
  cmp.reference_engines = Object.keys(rh).filter(k => k !== 'spec').map(k => k + ': ' + rh[k].engine);
  const refH = rh.node.hashes;
  cmp.hashes_equal = refH.length === 10 && refH.every((h, i) => h.step === lr[0].hashes[i].step && h.hash === lr[0].hashes[i].hash && h.hash === wr[0].hashes[i].hash);
  cmp.checkpoints_equal = rs.checkpoints.every((c, i) => c.step === lr[0].checkpoints[i].step && JSON.stringify(c.hex) === JSON.stringify(lr[0].checkpoints[i].hex) && JSON.stringify(c.hex) === JSON.stringify(wr[0].checkpoints[i].hex));
  cmp.checkpoint_decimal_strings_equal = rs.checkpoints.every((c, i) => JSON.stringify(c.state) === JSON.stringify(state.godot_linux_headless[i].state));
  cmp.derived_constants_equal = Object.entries(rs.derived_constants).every(([k, v]) => v.hex === linux[0].constants.derived[k]);
  const lit = { G: 9.81, RHO: 1000.0, CD: 0.61, PI: 3.141592653589793, A1: 0.04, H1_0: 0.5, D_OR: 0.006, A2: 0.02, MF: 0.3, AF: 0.008, HF: 0.08, C_DAMP: 2.0, LF: 0.15, MC: 0.1, LC: 0.2, I_LEVER: 0.004, TH_MAX: 0.35, TH_MIN: -0.35, Y0: 0.06 };
  const hx = v => { const b = Buffer.alloc(8); b.writeDoubleBE(v); return b.toString('hex'); };
  cmp.gdscript_literal_parse_matches_js = Object.entries(lit).every(([k, v]) => hx(v) === linux[0].constants.primary[k]);
} catch (e) { cmp.error = String(e.message); }
hashes.comparison_with_web_stack = cmp;
fs.writeFileSync('hashes.json', JSON.stringify(hashes, null, 2) + '\n');
fs.writeFileSync('state_checkpoints.json', JSON.stringify(state, null, 2) + '\n');
console.log(JSON.stringify({ linux_identical: hashes.godot_linux_headless.all_runs_identical, web_identical: hashes.godot_web_chromium.all_runs_identical, linux_equals_web: hashes.linux_equals_web, cmp, final: lr[0].hashes[9] }, null, 1));
