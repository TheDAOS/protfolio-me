import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { portfolio } from '../app/portfolio-data.mjs';
const baseline = JSON.parse(readFileSync(new URL('./fixtures/portfolio-baseline.json', import.meta.url)));
test('all original portfolio data remains exact', () => assert.deepEqual(portfolio, baseline.content));
test('every original public asset and crawler route remains unchanged', () => {
  for (const [path, hash] of Object.entries({...baseline.assets, ...baseline.seo})) {
    assert.equal(createHash('sha256').update(readFileSync(new URL('../' + path, import.meta.url))).digest('hex'), hash, path);
  }
});
