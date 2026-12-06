import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRng } from '../src/lib/rng.ts';
import { createStore } from '../src/lib/store.ts';
import { SAVE_KEY, loadSimulation, saveSimulation, type KeyValueStorage } from '../src/lib/persistence.ts';
import { createSimulation, TICK_MS } from '../src/simulation/engine.ts';
import { formatClock, periodOf } from '../src/simulation/clock.ts';
import { daylight } from '../src/features/village/renderer/daylight.ts';
import { createUiStore } from '../src/store/uiStore.ts';

const fakeStorage = (): KeyValueStorage => {
  const map = new Map<string, string>();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => void map.set(k, v),
    removeItem: (k) => void map.delete(k),
  };
};

test('rng is deterministic per seed and restorable', () => {
  const a = createRng(7);
  const b = createRng(7);
  assert.deepEqual([a.next(), a.next(), a.next()], [b.next(), b.next(), b.next()]);
  const state = a.getState();
  const expected = a.next();
  a.setState(state);
  assert.equal(a.next(), expected);
});

test('the same seed builds the same village', () => {
  const one = createSimulation({ seed: 42 }).getSnapshot();
  const two = createSimulation({ seed: 42 }).getSnapshot();
  assert.deepEqual(one.villagers, two.villagers);
  assert.notDeepEqual(one.villagers, createSimulation({ seed: 43 }).getSnapshot().villagers);
});

test('clock formatting and periods', () => {
  assert.equal(formatClock(0), '12:00 AM');
  assert.equal(formatClock(6 * 60 + 5), '6:05 AM');
  assert.equal(formatClock(13 * 60), '1:00 PM');
  assert.equal(periodOf(2 * 60), 'night');
  assert.equal(periodOf(9 * 60), 'morning');
});

test('advance runs whole fixed ticks and respects speed', () => {
  const engine = createSimulation({ seed: 1 });
  const start = engine.getSnapshot().tick;
  engine.advance(TICK_MS * 10);
  assert.equal(engine.getSnapshot().tick, start + 10);
  engine.setSpeed(4);
  engine.advance(TICK_MS * 10);
  assert.equal(engine.getSnapshot().tick, start + 50);
});

test('paused engine does not advance', () => {
  const engine = createSimulation({ seed: 1 });
  engine.setPaused(true);
  const start = engine.getSnapshot().tick;
  engine.advance(TICK_MS * 100);
  assert.equal(engine.getSnapshot().tick, start);
});

test('a long stall cannot run away', () => {
  const engine = createSimulation({ seed: 1 });
  const start = engine.getSnapshot().tick;
  engine.advance(60 * 60 * 1000);
  assert.ok(engine.getSnapshot().tick - start <= 400);
});

test('a new day emits a day-started event at dawn', () => {
  const engine = createSimulation({ seed: 1 });
  const seen: string[] = [];
  engine.onEvent((e) => seen.push(e.kind));
  engine.step(24 * 60);
  assert.deepEqual(seen, ['day-started']);
  assert.equal(engine.getSnapshot().day, 2);
});

test('serialize then restore resumes identically', () => {
  const engine = createSimulation({ seed: 5 });
  engine.step(500);
  const saved = JSON.parse(JSON.stringify(engine.serialize()));
  const clone = createSimulation({ seed: 999 });
  clone.restore(saved);
  assert.deepEqual(clone.getSnapshot(), engine.getSnapshot());
  engine.step(1000);
  clone.step(1000);
  assert.deepEqual(clone.getSnapshot(), engine.getSnapshot());
});

test('persistence saves, loads and rejects garbage', () => {
  const storage = fakeStorage();
  assert.equal(loadSimulation(storage), null);
  const engine = createSimulation({ seed: 3 });
  saveSimulation(storage, engine);
  assert.equal(loadSimulation(storage)?.seed, 3);
  storage.setItem(SAVE_KEY, '{not json');
  assert.equal(loadSimulation(storage), null);
  storage.setItem(SAVE_KEY, JSON.stringify({ version: 2 }));
  assert.equal(loadSimulation(storage), null);
});

test('daylight is dark at midnight and bright at noon', () => {
  assert.ok(daylight(0).darkness > 0.5);
  assert.equal(daylight(12 * 60).darkness, 0);
  assert.ok(daylight(21 * 60).darkness > 0.5);
  assert.ok(daylight(6 * 60).warmth > 0.5);
});

test('store notifies subscribers and can unsubscribe', () => {
  const store = createStore({ n: 0 });
  const seen: number[] = [];
  const off = store.subscribe((s) => seen.push(s.n));
  store.setState({ n: 1 });
  off();
  store.setState({ n: 2 });
  assert.deepEqual(seen, [1]);
});

test('ui store actions update shared state', () => {
  const ui = createUiStore();
  assert.equal(ui.getState().introOpen, true);
  ui.actions.dismissIntro();
  ui.actions.selectVillager('aarav');
  ui.actions.togglePause();
  ui.actions.setSpeed(4);
  const s = ui.getState();
  assert.deepEqual([s.introOpen, s.selectedVillagerId, s.paused, s.speed], [false, 'aarav', true, 4]);
});
