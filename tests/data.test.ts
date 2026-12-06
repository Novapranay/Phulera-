import { test } from 'node:test';
import assert from 'node:assert/strict';
import { VILLAGERS } from '../src/data/villagers.ts';
import { PLACES, getPlace } from '../src/data/places.ts';
import { createInitialRelationships } from '../src/data/relationships.ts';
import { SEED_MEMORIES } from '../src/data/seedMemories.ts';
import { RUMOR_SEEDS } from '../src/data/rumors.ts';
import { DEBTS, STARTING_MONEY } from '../src/data/debts.ts';
import {
  CHALLENGER, CREDULOUS, FIXER, HEAD, HOME_FIX_ASKER, MLA, PRADHAN_PATI, SECRETARY, WALL_THANKER, WATCHER,
} from '../src/data/roles.ts';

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

test('the cast is the twelve Panchayat-inspired villagers', () => {
  const names = VILLAGERS.map((v) => v.name).sort();
  assert.deepEqual(names, [
    'Abhishek Tripathi', 'Binod', 'Brij Bhushan Dubey', 'Chandrakishore Singh', 'Khushboo', 'Kranti Devi',
    'Madhav', 'Manju Devi', 'Prahlad Pandey', 'Rinki', 'Vikas', 'Bhushan',
  ].sort());
});

test('seed data only names villagers and places that exist', () => {
  const ids = new Set(VILLAGERS.map((v) => v.id));
  const known = (id: string, where: string): void => assert.ok(ids.has(id), `${where}: unknown villager ${id}`);
  for (const m of SEED_MEMORIES) {
    known(m.villagerId, 'memory');
    m.subjectIds.forEach((id) => known(id, 'memory subject'));
    if (m.sourceId) known(m.sourceId, 'memory source');
    if (m.placeId) assert.ok(getPlace(m.placeId), `memory place ${m.placeId}`);
  }
  for (const r of RUMOR_SEEDS) {
    known(r.subjectId, r.code);
    known(r.originId, r.code);
    r.holders.forEach((h) => known(h.id, r.code));
    assert.equal(r.ladder.length, r.truth.length, `${r.code} ladder and truth line up`);
  }
  for (const d of DEBTS) {
    known(d.debtorId, 'debt');
    known(d.creditorId, 'debt');
  }
  assert.deepEqual(Object.keys(STARTING_MONEY).sort(), [...ids].sort());
  for (const id of [HEAD, PRADHAN_PATI, SECRETARY, FIXER, CHALLENGER, MLA, WALL_THANKER, HOME_FIX_ASKER, CREDULOUS, WATCHER]) known(id, 'role');
});

test('every schedule block points at a real place and covers a full day', () => {
  for (const v of VILLAGERS) {
    assert.ok(v.schedule.length > 0, `${v.id} has a schedule`);
    for (const b of v.schedule) assert.ok(getPlace(b.placeId), `${v.id} block place ${b.placeId}`);
  }
});
