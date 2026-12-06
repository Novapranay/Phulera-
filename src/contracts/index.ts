/**
 * Phulera shared contracts.
 *
 * This file is the single source of truth for data shapes shared between the
 * simulation (Developer 2) and the world/interface (Developer 1).
 * Do not redefine these shapes elsewhere. Change them in one PR that both
 * developers review, and update docs/ARCHITECTURE.md.
 *
 * Version 2: aligned with the lore in docs/game-design (see EMERGENT_SIMULATION.md section 11).
 */

// ---------------------------------------------------------------- identity

export type VillagerId = string;
export type PlaceId = string;

export type Occupation =
  | 'secretary'
  | 'pradhan'
  | 'pradhan-pati'
  | 'office-assistant'
  | 'elder'
  | 'student'
  | 'politician'
  | 'follower'
  | 'observer'
  | 'mla'
  | 'homemaker';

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

/** How a villager is drawn. Used by the portrait and the village renderer. */
export interface Look {
  skin: string;
  hair: string;
  /** Clothes colour. */
  top: string;
  hairStyle: 'short' | 'bun' | 'bald' | 'long' | 'parted';
  glasses?: boolean;
  mustache?: boolean;
  /** Draws a dupatta or shawl over the shoulder. */
  shawl?: string;
  cap?: string;
  bindi?: boolean;
}

export type Phase = 'Morning' | 'Afternoon' | 'Evening' | 'Night';

/** One block of a villager's normal day. Times are minutes since midnight. */
export interface ScheduleBlock {
  from: number;
  to: number;
  placeId: PlaceId;
  activity: Activity;
  /** Shown in the UI: "Office work", "Tea at the tapri". */
  label: string;
  /** A flexible block can be interrupted by an urgent need. */
  flex?: boolean;
  /** Weekday filter, 0 = Monday .. 6 = Sunday. Omitted means every day. */
  days?: readonly number[];
}

/** Static, authored profile. Never changes during a run. */
export interface VillagerProfile {
  id: VillagerId;
  name: string;
  nickname: string;
  age: number;
  occupation: Occupation;
  /** Display role, e.g. "Panchayat Secretary". */
  role: string;
  homeId: PlaceId;
  /** Hex colour used for the roster accent. */
  color: string;
  look: Look;
  /** Short line describing who they are. */
  bio: string;
  /** Flavour for the profile only. Diaries must never reuse it as a canned line. */
  catchphrase: string;
  personality: Personality;
  /** What they are trying to do. Shown on the profile. */
  goal: string;
  /** What keeps them awake. Shown on the profile. */
  worry: string;
  schedule: readonly ScheduleBlock[];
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
  | 'field'
  | 'bus-stop';

export interface Point {
  x: number;
  y: number;
}

export interface Place {
  id: PlaceId;
  kind: PlaceKind;
  name: string;
  /** Top-left corner and size, in world units. */
  x: number;
  y: number;
  w: number;
  h: number;
  /** The door or gate. Paths start and end here. */
  entry: Point;
  /** Where people stand when they are "at" the place. */
  spots: readonly Point[];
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

export type Feeling =
  | 'happy'
  | 'content'
  | 'focused'
  | 'tired'
  | 'hungry'
  | 'lonely'
  | 'worried'
  | 'annoyed'
  | 'angry';

/** A temporary detour from the daily schedule: a snack, a repair, going to find someone. */
export interface Errand {
  placeId: PlaceId;
  /** If set, the villager walks to wherever this person currently is. */
  targetId: VillagerId | null;
  activity: Activity;
  label: string;
  /** Tick when the errand lapses. */
  until: number;
  reason: 'need' | 'confront' | 'issue' | 'repair' | 'visit' | 'meeting';
}

/** Live, simulation-owned state of one villager. */
export interface VillagerState {
  id: VillagerId;
  needs: Needs;
  position: Point;
  /** Where they are standing, or null while walking between places. */
  placeId: PlaceId | null;
  /** Where they are heading, if walking. */
  destinationId: PlaceId | null;
  /** Remaining waypoints, nearest first. */
  path: Point[];
  activity: Activity;
  /** Plain sentence for the profile: "Checking pending files at Panchayat Bhavan". */
  doing: string;
  /** 0..1 (0 miserable, 1 delighted). */
  mood: number;
  feeling: Feeling;
  /** 0..1, decays over a day or two. */
  anger: number;
  /** 0..1, driven by open issues the villager cares about. */
  worry: number;
  /** Rupees. */
  money: number;
  bubble: 'talk' | 'alert' | 'sleep' | null;
  /** Face direction for drawing: -1 left, 1 right. */
  facing: -1 | 1;
  talkingWith: VillagerId | null;
  /** Ticks until the current conversation ends. */
  talkTicks: number;
  errand: Errand | null;
  /** Tick of the last conversation. Used to avoid back-to-back chatter. */
  lastTalkTick: number;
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
  /** 0..1, symmetric in the seed. How well they know each other. */
  familiarity: number;
  /** Plain-text opinion in the speaker's voice, from a real memory when one exists. */
  opinion: string;
  /** Tick of the last change. Zero means the seed value. */
  changedTick: number;
}

// ------------------------------------------------------------------ events

export type SimEventKind =
  | 'day-started'
  | 'weather'
  | 'moved'
  | 'work'
  | 'meal'
  | 'conversation'
  | 'trade'
  | 'argument'
  | 'reconciliation'
  | 'rumor-shared'
  | 'panchayat-incident'
  | 'issue';

export interface SimEvent {
  id: string;
  tick: number;
  kind: SimEventKind;
  placeId: PlaceId | null;
  participantIds: VillagerId[];
  /** Human-readable line for the activity feed. Built from what happened. */
  summary: string;
  /** 0..1. High values appear in Highlights. */
  importance: number;
  /** Structured detail so memories and diaries can be grounded in the event. */
  data?: Record<string, string | number | boolean>;
}

// ---------------------------------------------------------------- memories

/** E experienced, W witnessed, T told, R rumour, I inferred, M promise. */
export type MemoryKind = 'E' | 'W' | 'T' | 'R' | 'I' | 'M';

export interface Memory {
  id: string;
  villagerId: VillagerId;
  kind: MemoryKind;
  /** The real event this memory came from. */
  eventId: string;
  tick: number;
  day: number;
  /** -1 (awful) .. 1 (wonderful). */
  valence: number;
  /** 0..1, how likely it is to be remembered and written about. */
  salience: number;
  subjectIds: VillagerId[];
  /** Who told them, for T and R memories. */
  sourceId: VillagerId | null;
  rumorId: string | null;
  placeId: PlaceId | null;
  /** First person, in the villager's own words. */
  text: string;
}

// ------------------------------------------------------------------ rumors

export type RumorStatus = 'spreading' | 'contested' | 'confirmed' | 'debunked' | 'dormant';

export interface RumorHolder {
  id: VillagerId;
  /** Index into the rumour's ladder: which wording this person holds. */
  version: number;
  /** 0..1, how much they believe it. */
  belief: number;
}

export interface RumorHop {
  tick: number;
  fromId: VillagerId;
  toId: VillagerId;
  version: number;
  placeId: PlaceId | null;
  /** What changed in this retelling, if anything. */
  change: 'same' | 'inflated' | 'softened' | 'corrected' | 'distorted';
}

export interface Rumor {
  id: string;
  /** Code from the lore docs, e.g. R01. */
  code: string;
  title: string;
  subjectId: VillagerId;
  originId: VillagerId;
  /** The wording at every stage. Index 0 is closest to what really happened. */
  ladder: readonly string[];
  /** How true each ladder step is, 0..1. */
  truthLadder: readonly number[];
  /** The newest wording anyone holds. */
  text: string;
  truthfulness: number;
  status: RumorStatus;
  hops: number;
  /** The real event it started from, if it has happened in-game. */
  sourceEventId: string | null;
  holders: RumorHolder[];
  trail: RumorHop[];
}

// ------------------------------------------------------------------- diary

export interface DiaryEntry {
  id: string;
  villagerId: VillagerId;
  day: number;
  text: string;
  /** Every entry must cite the real events it was written from. */
  sourceEventIds: string[];
  feeling: Feeling;
}

// ------------------------------------------------------- issues and pulse

export type IssueId = 'pump' | 'wall' | 'uc' | 'pipeline';

export interface OpenIssue {
  id: IssueId;
  title: string;
  /** Current state in plain words. Updated by the simulation. */
  text: string;
  /** 0..1 */
  severity: number;
  /** 0..1 progress towards resolution. */
  progress: number;
  resolved: boolean;
  /** Day the issue opened, may be before day 1. */
  sinceDay: number;
  /** People who care most. */
  stakeholderIds: VillagerId[];
}

export interface VillagePulse {
  /** All 0..1. */
  progress: number;
  trust: number;
  harmony: number;
}

export type WeatherKind = 'clear' | 'cloudy' | 'light-rain' | 'rain' | 'hot';

export interface Weather {
  kind: WeatherKind;
  tempC: number;
}

export interface CalendarEntry {
  day: number;
  /** Minutes since midnight. */
  minute: number;
  title: string;
  placeId: PlaceId | null;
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
  /** 0 = Monday .. 6 = Sunday. Day 1 is Monday 9 June. */
  readonly weekday: number;
  /** 0..1439 */
  readonly minuteOfDay: number;
  readonly weather: Weather;
  readonly villagers: readonly VillagerState[];
  readonly relationships: readonly Relationship[];
  readonly memories: Readonly<Record<VillagerId, readonly Memory[]>>;
  readonly diaries: Readonly<Record<VillagerId, readonly DiaryEntry[]>>;
  readonly rumors: readonly Rumor[];
  readonly issues: readonly OpenIssue[];
  readonly pulse: VillagePulse;
  readonly calendar: readonly CalendarEntry[];
  /** Newest last. Capped by the engine. */
  readonly recentEvents: readonly SimEvent[];
}

export interface SerializedSimulation {
  version: 2;
  seed: number;
  rngState: number;
  eventCounter: number;
  world: WorldSnapshot;
}

// ------------------------------------------------------ engine and renderer

export type SimEventListener = (event: SimEvent) => void;

/** Owned by Developer 2. Must not import the DOM or the renderer. */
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

/** Owned by Developer 1. Must not import the simulation internals. */
export interface VillageRenderer {
  /** Re-measure the canvas. Call when its container changes size. */
  resize(): void;
  /** Draw one frame from the latest snapshot. Called from requestAnimationFrame. */
  render(): void;
  /** Which villager is under this screen point, if any. */
  hitTest(clientX: number, clientY: number): VillagerId | null;
  /** Zoom around a screen point (or the centre when omitted). */
  zoomBy(factor: number, clientX?: number, clientY?: number): void;
  /** Drag the view by a number of screen pixels. */
  panBy(dxPx: number, dyPx: number): void;
  resetView(): void;
  destroy(): void;
}
