import { test } from 'node:test';
import assert from 'node:assert/strict';
import { VILLAGERS } from '../src/data/villagers.ts';
import { PLACES, getPlace } from '../src/data/places.ts';
import { createInitialRelationships } from '../src/data/relationships.ts';

test('there are exactly 12 villagers with unique ids', () => {
  assert.equal(VILLAGERS.length, 12);
  assert.equal(new Set(VILLAGERS.map((v) => v.id)).size, 12);
});

test('every villager has a valid home and traits within 0..1', () => {
  for (const v of VILLAGERS) {
    assert.equal(getPlace(v.homeId)?.kind, 'house', `${v.id} home`);
    for (const value of Object.values(v.personality)) assert.ok(value >= 0 && value <= 1, `${v.id} trait`);
  }
});

test('place ids are unique', () => {
  assert.equal(new Set(PLACES.map((p) => p.id)).size, PLACES.length);
});

test('relationships cover every ordered pair and stay in range', () => {
  const ids = VILLAGERS.map((v) => v.id);
  const relationships = createInitialRelationships(ids);
  assert.equal(relationships.length, 12 * 11);
  for (const r of relationships) {
    assert.notEqual(r.fromId, r.toId);
    assert.ok(ids.includes(r.fromId) && ids.includes(r.toId));
    assert.ok(r.affinity >= -1 && r.affinity <= 1);
  }
});
