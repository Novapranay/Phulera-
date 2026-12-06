/**
 * Phulera shared contracts.
 *
 * This file is the single source of truth for data shapes shared between the
 * simulation (Developer 2) and the world/interface (Developer 1).
 * Do not redefine these shapes elsewhere. Change them in one PR that both
 * developers review, and update docs/ARCHITECTURE.md.
 */

// ---------------------------------------------------------------- identity

export type VillagerId = string;
export type PlaceId = string;

export type Occupation =
  | 'pradhan'
  | 'pradhan-patni'
  | 'sachiv'
  | 'office-assistant'
  | 'chai-wala'
  | 'teacher'
  | 'farmer'
  | 'anganwadi-worker'
  | 'pump-operator'
  | 'student'
  | 'shopkeeper'
  | 'dairy-seller';

// ------------------------------------------------------------- personality

/** All traits are 0..1. */
export interface Personality {
  sarcasm: number;
  gossip: number;
  temper: number;
  generosity: number;
  ambition: number;
  honesty: number;
}
export type TraitKey = keyof Personality;

/** Static, authored profile. Never changes during a run. */
export interface VillagerProfile {
  id: VillagerId;
  name: string;
  age: number;
  occupation: Occupation;
  homeId: PlaceId;
  /** Hex colour used by the renderer for the villager's clothes. */
  color: string;
  /** Short line describing who they are. */
  bio: string;
  /** Something they say all the time. Flavour only; diaries must not use it as a canned line. */
  catchphrase: string;
  personality: Personality;
}

// ------------------------------------------------------------------- needs

/** All needs are 0..1 where 1 is fully satisfied. */
export interface Needs {
  hunger: number;
  energy: number;
  social: number;
  purpose: number;
  comfort: number;
}
export type NeedKey = keyof Needs;

// ------------------------------------------------------------------ places

export type PlaceKind =
  | 'house'
  | 'panchayat'
  | 'chai-tapri'
  | 'square'
  | 'water-tank'
  | 'school'
  | 'shop'
  | 'field';

export interface Place {
  id: PlaceId;
  kind: PlaceKind;
  name: string;
  /** Top-left corner and size, in world units. */
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Point {
  x: number;
  y: number;
}

// ------------------------------------------------------------ agent state

export type Activity =
  | 'idle'
  | 'sleeping'
  | 'walking'
  | 'working'
  | 'eating'
  | 'chatting'
  | 'arguing'
  | 'gossiping';

/** Live, simulation-owned state of one villager. */
export interface VillagerState {
  id: VillagerId;
  needs: Needs;
  position: Point;
  placeId: PlaceId | null;
  activity: Activity;
  /** -1 (miserable) .. 1 (delighted). */
  mood: number;
  /** Rupees. */
  money: number;
}

// ----------------------------------------------------------- relationships

/** How `fromId` feels about `toId`. Directional: A to B is not B to A. */
export interface Relationship {
  fromId: VillagerId;
  toId: VillagerId;
  /** -1 (hates) .. 1 (adores). */
  affinity: number;
  /** 0..1 */
  trust: number;
  /** 0..1 */
  respect: number;
  /** Plain-text opinion, generated from real events. Empty until they have one. */
  opinion: string;
}

// ------------------------------------------------------------------ events

export type SimEventKind =
  | 'day-started'
  | 'moved'
  | 'conversation'
  | 'trade'
  | 'argument'
  | 'reconciliation'
  | 'rumor-shared'
  | 'panchayat-incident';

export interface SimEvent {
  id: string;
  tick: number;
  kind: SimEventKind;
  placeId: PlaceId | null;
  participantIds: VillagerId[];
  /** Human-readable line for the activity feed. Built from what happened. */
  summary: string;
  /** Structured detail so memories and diaries can be grounded in the event. */
  data?: Record<string, string | number | boolean>;
}

// ---------------------------------------------------------------- memories

export interface Memory {
  id: string;
  villagerId: VillagerId;
  /** The real event this memory came from. */
  eventId: string;
  tick: number;
  /** -1 (awful) .. 1 (wonderful). */
  valence: number;
  /** 0..1, how likely it is to be remembered and talked about. */
  salience: number;
  subjectIds: VillagerId[];
  text: string;
}

// ------------------------------------------------------------------ rumors

export interface Rumor {
  id: string;
  subjectId: VillagerId;
  originId: VillagerId;
  /** Current wording. Changes as the rumor spreads. */
  text: string;
  /** 0 = pure fiction, 1 = exactly what happened. */
  truthfulness: number;
  hops: number;
  /** The real event it started from, if any. */
  sourceEventId: string | null;
  holderIds: VillagerId[];
}

// ------------------------------------------------------------------- diary

export interface DiaryEntry {
  id: string;
  villagerId: VillagerId;
  day: number;
  text: string;
  /** Every entry must cite the real events it was written from. */
  sourceEventIds: string[];
}

// --------------------------------------------------------------- the world

export type SimSpeed = 1 | 2 | 4;

/** Read-only view of the world that the UI and renderer consume. */
export interface WorldSnapshot {
  readonly seed: number;
  /** Game minutes since midnight of day 1. */
  readonly tick: number;
  /** 1-based. */
  readonly day: number;
  /** 0..1439 */
  readonly minuteOfDay: number;
  readonly villagers: readonly VillagerState[];
  readonly relationships: readonly Relationship[];
  readonly memories: Readonly<Record<VillagerId, readonly Memory[]>>;
  readonly diaries: Readonly<Record<VillagerId, readonly DiaryEntry[]>>;
  readonly rumors: readonly Rumor[];
  /** Newest last. Capped by the engine. */
  readonly recentEvents: readonly SimEvent[];
}

export interface SerializedSimulation {
  version: 1;
  seed: number;
  rngState: number;
  eventCounter: number;
  world: WorldSnapshot;
}

// ------------------------------------------------------ engine and renderer

export type SimEventListener = (event: SimEvent) => void;

/** Owned by Developer 2. Must not import React, the DOM, or the renderer. */
export interface SimulationEngine {
  getSnapshot(): WorldSnapshot;
  /** Feed real elapsed time. The engine runs whole fixed ticks internally. */
  advance(realDeltaMs: number): void;
  /** Run exactly `ticks` fixed steps, ignoring pause. For tests and tools. */
  step(ticks?: number): void;
  setPaused(paused: boolean): void;
  isPaused(): boolean;
  setSpeed(speed: SimSpeed): void;
  getSpeed(): SimSpeed;
  onEvent(listener: SimEventListener): () => void;
  serialize(): SerializedSimulation;
  restore(data: SerializedSimulation): void;
}

/** Owned by Developer 1. Must not import React or the simulation internals. */
export interface VillageRenderer {
  /** Re-measure the canvas. Call when its container changes size. */
  resize(): void;
  /** Draw one frame from the latest snapshot. Called from requestAnimationFrame. */
  render(): void;
  /** Which villager is under this screen point, if any. */
  hitTest(clientX: number, clientY: number): VillagerId | null;
  destroy(): void;
}
