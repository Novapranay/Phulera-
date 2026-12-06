import type {
  SerializedSimulation,
  SimEvent,
  SimEventKind,
  SimEventListener,
  SimSpeed,
  SimulationEngine,
} from '../contracts/index.ts';
import { VILLAGERS } from '../data/villagers.ts';
import { createRng } from '../lib/rng.ts';
import { updateBehaviour } from './behaviour.ts';
import { DAWN_MINUTE, dayOf, minuteOfDayOf, weekdayOf } from './clock.ts';
import { tickConversations } from './conversation.ts';
import { tickDiaries } from './diary.ts';
import { refreshIssues, tickIssues } from './issues.ts';
import { tickMeetings } from './meetings.ts';
import { tickNeeds } from './needs.ts';
import { sweepRumors } from './rumors.ts';
import { WEATHER_NAMES, weatherAt } from './weather.ts';
import { MAX_RECENT_EVENTS, createInitialWorld, type MutableWorld, type SimContext } from './world.ts';

/** Real milliseconds per fixed tick at 1x. One tick is one game minute. */
export const TICK_MS = 50;
/** Never run more than this many ticks in one advance(), so a stalled tab cannot freeze on resume. */
export const MAX_TICKS_PER_ADVANCE = 400;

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
  let world: MutableWorld = createInitialWorld(options.seed, rng);

  const ctx: SimContext = {
    get world() {
      return world;
    },
    rng,
    emit(kind: SimEventKind, summary, extra = {}): SimEvent {
      eventCounter += 1;
      const event: SimEvent = {
        id: `e${eventCounter}`,
        tick: world.tick,
        kind,
        placeId: extra.placeId ?? null,
        participantIds: extra.participantIds ?? [],
        summary,
        importance: extra.importance ?? 0.2,
        ...(extra.data ? { data: extra.data } : {}),
      };
      world.recentEvents.push(event);
      if (world.recentEvents.length > MAX_RECENT_EVENTS) world.recentEvents.splice(0, world.recentEvents.length - MAX_RECENT_EVENTS);
      for (const listener of [...listeners]) listener(event);
      return event;
    },
  };

  function stepOnce(): void {
    world.tick += 1;
    world.day = dayOf(world.tick);
    world.weekday = weekdayOf(world.day);
    world.minuteOfDay = minuteOfDayOf(world.tick);

    const previousWeather = world.weather.kind;
    world.weather = weatherAt(world.seed, world.day, world.minuteOfDay);
    if (world.weather.kind !== previousWeather) {
      const rainStart = world.weather.kind === 'light-rain' || world.weather.kind === 'rain';
      ctx.emit(
        'weather',
        rainStart
          ? `${WEATHER_NAMES[world.weather.kind]} started in Phulera.`
          : `The weather turns ${WEATHER_NAMES[world.weather.kind].toLowerCase()} in Phulera.`,
        { importance: rainStart ? 0.45 : 0.1 },
      );
    }

    if (world.minuteOfDay === DAWN_MINUTE) {
      ctx.emit('day-started', `Day ${world.day} begins in Phulera. The rooster is, as usual, early and wrong.`, { importance: 0.1 });
      sweepRumors(ctx);
    }

    VILLAGERS.forEach((profile, index) => {
      const v = world.villagers[index];
      if (!v) return;
      tickNeeds(world, v, profile);
      updateBehaviour(ctx, v, profile, index);
    });
    tickConversations(ctx);
    tickIssues(ctx);
    tickMeetings(ctx);
    tickDiaries(world);
    if (world.tick % 30 === 0) refreshIssues(ctx);
  }

  // Seed the readouts so the first frame is not blank.
  refreshIssues(ctx);

  return {
    getSnapshot: () => world,

    advance(realDeltaMs) {
      if (paused) return;
      accumulatorMs += Math.max(0, realDeltaMs) * speed;
      const whole = Math.floor(accumulatorMs / TICK_MS);
      const ticks = Math.min(whole, MAX_TICKS_PER_ADVANCE);
      accumulatorMs -= whole * TICK_MS;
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
        version: 2,
        seed: world.seed,
        rngState: rng.getState(),
        eventCounter,
        world: structuredClone(world),
      };
    },

    restore(data) {
      if (data.version !== 2) throw new Error(`Unsupported save version ${String(data.version)}`);
      world = structuredClone(data.world) as MutableWorld;
      rng.setState(data.rngState);
      eventCounter = data.eventCounter;
      accumulatorMs = 0;
    },
  };
}
