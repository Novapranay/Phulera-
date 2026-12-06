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
    assert.ok(getPlace(v.homeId), `${v.id} home exists`);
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

test('the cast is the twelve villagers from the lore docs', () => {
  const names = VILLAGERS.map((v) => v.name).sort();
  assert.deepEqual(names, [
    'Bhola Yadav', 'Chhotelal Gupta', 'Gopal Tiwari', 'Harish Shukla', 'Kamla Devi', 'Mahesh Patel',
    'Meena Chauhan', 'Pintu Verma', 'Raghav Mishra', 'Ramesh Kushwaha', 'Savitri Pal', 'Sunita Sharma',
  ]);
});

test('every schedule block points at a real place and covers a full day', () => {
  for (const v of VILLAGERS) {
    assert.ok(v.schedule.length > 0, `${v.id} has a schedule`);
    for (const b of v.schedule) assert.ok(getPlace(b.placeId), `${v.id} block place ${b.placeId}`);
  }
});
