import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Determinism rule (DECISIONS.md #5): simulation code may use only + - * / and Math.sqrt / Math.floor.
describe('simulation arithmetic rule', () => {
  const dir = join(import.meta.dirname, '../src/sim');
  for (const f of readdirSync(dir).filter((n) => n.endsWith('.ts'))) {
    it(`${f} uses no engine-dependent math`, () => {
      const code = readFileSync(join(dir, f), 'utf8').replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
      const used = [...code.matchAll(/Math\.(\w+)/g)].map((m) => m[1]);
      for (const u of used) expect(['sqrt', 'floor']).toContain(u);
      expect(code.includes('**')).toBe(false);
    });
  }
});
