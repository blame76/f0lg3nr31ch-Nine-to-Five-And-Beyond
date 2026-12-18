import test from 'node:test';
import assert from 'node:assert/strict';
import { demand, scenario, scenarios } from '../magazine/2026-12/termination-shock-modell.mjs';

test('illustrative scenarios reproduce all headline figures', () => {
  const [before, normal, fallback, noAi, sevenDays] = scenarios.map(scenario);
  assert.deepEqual([before.completed,normal.completed,fallback.completed,noAi.completed,sevenDays.completed],
    [4800,4800,3600,2400,3960]);
  assert.deepEqual([before.directBalance,normal.directBalance,fallback.directBalance,noAi.directBalance,sevenDays.directBalance],
    [240000,244000,148000,52000,176800]);
  assert.equal(normal.directBalance - before.directBalance, 4000);
  assert.equal(normal.revenuePotential - sevenDays.revenuePotential, 67200);
  assert.equal(sevenDays.backlog, 840);
  assert.equal(fallback.fulfillment, 0.75);
  assert.equal(noAi.fulfillment, 0.5);
});

test('limited demand caps billable output; an equally productive replacement avoids a modeled shortfall', () => {
  const normal = scenarios[1];
  assert.equal(scenario({...normal, productivity: 3}).completed, demand);
  assert.equal(scenario({...normal, productivity: 2}).backlog, 0);
});

test('reject invalid inputs and outage lengths', () => {
  assert.throws(() => scenario({...scenarios[1], productivity: -1}), RangeError);
  assert.throws(() => scenario({...scenarios[1], normalDays: 21}), RangeError);
  assert.throws(() => scenario({...scenarios[1], price: -1}), RangeError);
});
