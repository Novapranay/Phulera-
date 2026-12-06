import type {
  Memory,
  DiaryEntry,
  SerializedSimulation,
  SimEvent,
  SimEventKind,
  SimEventListener,
  SimSpeed,
  SimulationEngine,
  VillagerId,
  VillagerState,
  WorldSnapshot,
} from '../contracts/index.ts';
import { VILLAGERS } from '../data/villagers.ts';
import { createInitialRelationships } from '../data/relationships.ts';
import { getPlace, placeEntry } from '../data/places.ts';
import { createRng } from '../lib/rng.ts';
import { DAWN_MINUTE, START_MINUTE, dayOf, minuteOfDayOf } from './clock.ts';

/** Real milliseconds per fixed tick at 1x. One tick is one game minute. */
export const TICK_MS = 50;
/** Never run more than this many ticks in one advance(), so a stalled tab cannot freeze on resume. */
export const MAX_TICKS_PER_ADVANCE = 400;
const MAX_RECENT_EVENTS = 200;

/** The part of the world the engine mutates in place. */
interface MutableWorld {
  seed: number;
  tick: number;
  day: number;
  minuteOfDay: number;
  villagers: VillagerState[];
  relationships: WorldSnapshot['relationships'];
  memories: Record<VillagerId, Memory[]>;
  diaries: Record<VillagerId, DiaryEntry[]>;
  rumors: WorldSnapshot['rumors'];
  recentEvents: SimEvent[];
}

export interface SimulationOptions {
  seed: number;
}

export function createSimulation(options: SimulationOptions): SimulationEngine {
  const rng = createRng(options.seed);
  const listeners = new Set<SimEventListener>();

  let paused = false;
  let speed: SimSpeed = 1;
  let accumulatorMs = 0;
  let eventCounter = 0;
  let world = createInitialWorld(options.seed);

  function emit(
    kind: SimEventKind,
    summary: string,
    extra: Partial<Pick<SimEvent, 'placeId' | 'participantIds' | 'data'>> = {},
  ): SimEvent {
    eventCounter += 1;
    const event: SimEvent = {
      id: `e${eventCounter}`,
      tick: world.tick,
      kind,
      placeId: extra.placeId ?? null,
      participantIds: extra.participantIds ?? [],
      summary,
      ...(extra.data ? { data: extra.data } : {}),
    };
    world.recentEvents = [...world.recentEvents, event].slice(-MAX_RECENT_EVENTS);
    for (const listener of [...listeners]) listener(event);
    return event;
  }

  function stepOnce(): void {
    world.tick += 1;
    world.day = dayOf(world.tick);
    world.minuteOfDay = minuteOfDayOf(world.tick);
    if (world.minuteOfDay === DAWN_MINUTE) {
      emit('day-started', `Day ${world.day} begins in Phulera. The rooster is, as usual, early and wrong.`);
    }
  }

  function createInitialWorld(seed: number): MutableWorld {
    const villagers: VillagerState[] = VILLAGERS.map((profile) => {
      const home = getPlace(profile.homeId);
      if (!home) throw new Error(`Unknown home ${profile.homeId} for ${profile.id}`);
      const entry = placeEntry(home);
      return {
        id: profile.id,
        needs: {
          hunger: 0.7 + rng.next() * 0.3,
          energy: 0.7 + rng.next() * 0.3,
          social: 0.5 + rng.next() * 0.4,
          purpose: 0.5 + rng.next() * 0.4,
          comfort: 0.6 + rng.next() * 0.3,
        },
        // Spread housemates out so they do not stand on each other.
        position: { x: entry.x + (rng.next() - 0.5) * 24, y: entry.y + rng.next() * 6 },
        placeId: home.id,
        activity: 'idle',
        mood: 0.2,
        money: rng.int(200, 2000),
      };
    });
    const memories: Record<VillagerId, Memory[]> = {};
    const diaries: Record<VillagerId, DiaryEntry[]> = {};
    for (const profile of VILLAGERS) {
      memories[profile.id] = [];
      diaries[profile.id] = [];
    }
    const tick = START_MINUTE;
    return {
      seed,
      tick,
      day: dayOf(tick),
      minuteOfDay: minuteOfDayOf(tick),
      villagers,
      relationships: createInitialRelationships(VILLAGERS.map((v) => v.id)),
      memories,
      diaries,
      rumors: [],
      recentEvents: [],
    };
  }

  return {
    getSnapshot: () => world,

    advance(realDeltaMs) {
      if (paused) return;
      accumulatorMs += Math.max(0, realDeltaMs) * speed;
      const ticks = Math.min(Math.floor(accumulatorMs / TICK_MS), MAX_TICKS_PER_ADVANCE);
      accumulatorMs -= Math.floor(accumulatorMs / TICK_MS) * TICK_MS;
      for (let i = 0; i < ticks; i += 1) stepOnce();
    },

    step(ticks = 1) {
      for (let i = 0; i < ticks; i += 1) stepOnce();
    },

    setPaused: (value) => {
      paused = value;
    },
    isPaused: () => paused,
    setSpeed: (value) => {
      speed = value;
    },
    getSpeed: () => speed,

    onEvent(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },

    serialize(): SerializedSimulation {
      return {
        version: 1,
        seed: world.seed,
        rngState: rng.getState(),
        eventCounter,
        world: structuredClone(world),
      };
    },

    restore(data) {
      if (data.version !== 1) throw new Error(`Unsupported save version ${String(data.version)}`);
      world = structuredClone(data.world) as MutableWorld;
      rng.setState(data.rngState);
      eventCounter = data.eventCounter;
      accumulatorMs = 0;
    },
  };
}
