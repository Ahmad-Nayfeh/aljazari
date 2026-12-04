// Determinism measurement inside browsers (same sim module, bundled in dist). Appends to hashes.json.
import { chromium, firefox, webkit } from './pw.mjs';
import { startServer } from './serve.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const hashesPath = path.join(root, 'hashes.json');
const hashes = JSON.parse(fs.readFileSync(hashesPath, 'utf8'));
const cps = JSON.parse(fs.readFileSync(path.join(root, 'state_checkpoints.json'), 'utf8')).checkpoints;
const { server, url } = await startServer();
for (const [name, type] of [['chromium', chromium], ['firefox', firefox], ['webkit', webkit]]) {
  let browser;
  try { browser = await type.launch(); } catch (e) {
    hashes[name] = { not_measured: 'browser not installed in this container: ' + String(e).split('\n')[0].slice(0, 160) };
    console.log(name, 'NOT MEASURED (launch failed)');
    continue;
  }
  const runs = [];
  for (let i = 0; i < 3; i++) {
    const page = await (await browser.newContext()).newPage(); // fresh context per run
    await page.goto(url + '?sw=0');
    await page.waitForFunction(() => typeof window.__runDeterminism === 'function');
    runs.push(await page.evaluate(() => window.__runDeterminism(100000, 10000, [1000, 2000, 5000, 10000, 100000])));
    await page.context().close();
  }
  const same = runs.every((r) => JSON.stringify(r) === JSON.stringify(runs[0]));
  const matchNode = JSON.stringify(runs[0].hashes) === JSON.stringify(hashes.node.hashes);
  const cpMatch = JSON.stringify(runs[0].checkpoints) === JSON.stringify(cps);
  hashes[name] = { engine: `${name} ${browser.version()} (Playwright headless)`, runs: 3, all_runs_identical: same, identical_to_node: matchNode, checkpoints_identical_to_node: cpMatch, hashes: runs[0].hashes };
  console.log(name, browser.version(), 'runs identical:', same, 'matches node:', matchNode, 'checkpoints match:', cpMatch);
  await browser.close();
}
server.close();
fs.writeFileSync(hashesPath, JSON.stringify(hashes, null, 2) + '\n');
