import type {
  CalendarEntry,
  DiaryEntry,
  Feeling,
  Memory,
  MemoryKind,
  OpenIssue,
  PlaceId,
  Relationship,
  Rumor,
  SimEvent,
  SimEventKind,
  VillagePulse,
  VillagerId,
  VillagerState,
  Weather,
  WorldSnapshot,
} from '../contracts/index.ts';
import { DEBTS, STARTING_MONEY } from '../data/debts.ts';
import { createInitialRelationships } from '../data/relationships.ts';
import { RUMOR_SEEDS } from '../data/rumors.ts';
import { SEED_MEMORIES } from '../data/seedMemories.ts';
import { VILLAGERS, getVillager } from '../data/villagers.ts';
import { placeSpot, requirePlace } from '../data/places.ts';
import type { Rng } from '../lib/rng.ts';
import { MINUTES_PER_DAY, START_MINUTE, dayOf, minuteOfDayOf, weekdayOf } from './clock.ts';
import { routineDesire } from './schedule.ts';
import { clamp, hash32 } from './util.ts';
import { weatherAt } from './weather.ts';

/** State the simulation needs but the UI never reads. It travels with saves. */
export interface Internal {
  /** Ticks of recent public arguments, for the Harmony readout. */
  argumentTicks: number[];
  /** Last day each villager wrote a diary entry. */
  diaryDay: Record<VillagerId, number>;
  /** How much of the water-fund secret is out. 0..1. */
  exposure: number;
  /** How hard the village is pressing the fixer (Vikas) about the hand pump. 0..1. */
  pumpPressure: number;
  /** Minutes of rain since Day 1, for refilling the tank. */
  rainTicks: number;
  /** Minutes the fixer has spent repairing the pump. */
  pumpWork: number;
  /** Day each pair last spawned a rumour, to stop spam. Key: "a|b". */
  rumorSpawnDay: Record<string, number>;
  /** Days on which a public meeting has already been held. */
  meetingsHeld: number[];
  /** Tick of each villager's last paid tea, to avoid paying every minute. */
  paidTick: Record<VillagerId, number>;
  /** Count of dynamic rumours created so far. */
  rumorCounter: number;
  /** Day the last rumour was tidied (dormancy check). */
  lastRumorSweepDay: number;
  /** Money still owed. Shrinks as people pay. */
  debts: { debtorId: VillagerId; creditorId: VillagerId; amount: number }[];
  /**
   * The household repair (Khushboo's leaking tap). Field names kept from an earlier cast so
   * saves keep their shape. Minutes spent on it so far.
   */
  coolerWork: number;
  /** How many times she has asked about it. */
  coolerAsks: number;
  coolerDone: boolean;
  /** Last tick a villager went looking for someone about a grievance. Key: "a>b". */
  lastConfront: Record<string, number>;
  /** Last day a villager went to press an official about an issue. */
  lastIssueErrandDay: Record<VillagerId, number>;
  /** Total number of rumour hops so far. */
  hopCount: number;
  memorySeq: number;
}

export interface MutableWorld {
  seed: number;
  tick: number;
  day: number;
  weekday: number;
  minuteOfDay: number;
  weather: Weather;
  villagers: VillagerState[];
  relationships: Relationship[];
  memories: Record<VillagerId, Memory[]>;
  diaries: Record<VillagerId, DiaryEntry[]>;
  rumors: Rumor[];
  issues: OpenIssue[];
  pulse: VillagePulse;
  calendar: CalendarEntry[];
  recentEvents: SimEvent[];
  internal: Internal;
}

/** What each simulation module receives. */
export interface SimContext {
  world: MutableWorld;
  rng: Rng;
  emit(
    kind: SimEventKind,
    summary: string,
    extra?: {
      placeId?: PlaceId | null;
      participantIds?: VillagerId[];
      importance?: number;
      data?: Record<string, string | number | boolean>;
    },
  ): SimEvent;
}

export const MAX_RECENT_EVENTS = 300;
export const MAX_MEMORIES = 90;

// ---------------------------------------------------------------- lookups

const relCache = new WeakMap<Relationship[], Map<string, Relationship>>();

export function relOf(world: MutableWorld, fromId: VillagerId, toId: VillagerId): Relationship {
  let index = relCache.get(world.relationships);
  if (!index) {
    index = new Map(world.relationships.map((r) => [`${r.fromId}>${r.toId}`, r]));
    relCache.set(world.relationships, index);
  }
  const found = index.get(`${fromId}>${toId}`);
  if (!found) throw new Error(`No relationship ${fromId} to ${toId}`);
  return found;
}

/** Affinity of one villager towards another; zero for themselves. */
export function affinityTo(world: MutableWorld, fromId: VillagerId, toId: VillagerId): number {
  return fromId === toId ? 0 : relOf(world, fromId, toId).affinity;
}

export function stateOf(world: MutableWorld, id: VillagerId): VillagerState {
  const found = world.villagers.find((v) => v.id === id);
  if (!found) throw new Error(`Unknown villager ${id}`);
  return found;
}

export function profileOf(id: VillagerId) {
  const found = getVillager(id);
  if (!found) throw new Error(`Unknown villager ${id}`);
  return found;
}

export interface RelationshipDelta {
  affinity?: number;
  trust?: number;
  respect?: number;
  familiarity?: number;
}

/** Small, bounded change to how `fromId` feels about `toId`. */
export function nudge(world: MutableWorld, fromId: VillagerId, toId: VillagerId, delta: RelationshipDelta): void {
  const rel = relOf(world, fromId, toId);
  const cap = 0.12;
  rel.affinity = clamp(rel.affinity + clamp(delta.affinity ?? 0, -cap, cap), -1, 1);
  rel.trust = clamp(rel.trust + clamp(delta.trust ?? 0, -cap, cap));
  rel.respect = clamp(rel.respect + clamp(delta.respect ?? 0, -cap, cap));
  rel.familiarity = clamp(rel.familiarity + clamp(delta.familiarity ?? 0, -cap, cap));
  rel.changedTick = world.tick;
}

export type Band = 'Hostile' | 'Cold' | 'Neutral' | 'Warm' | 'Close';

export function bandOf(affinity: number): Band {
  if (affinity <= -0.6) return 'Hostile';
  if (affinity < -0.2) return 'Cold';
  if (affinity < 0.2) return 'Neutral';
  if (affinity < 0.6) return 'Warm';
  return 'Close';
}

// ----------------------------------------------------------------- memory

export interface NewMemory {
  villagerId: VillagerId;
  kind: MemoryKind;
  eventId: string;
  valence: number;
  salience: number;
  subjectIds?: VillagerId[];
  sourceId?: VillagerId | null;
  rumorId?: string | null;
  placeId?: PlaceId | null;
  text: string;
}

export function remember(world: MutableWorld, memory: NewMemory): Memory {
  world.internal.memorySeq += 1;
  const stored: Memory = {
    id: `m${world.tick}-${world.internal.memorySeq}`,
    villagerId: memory.villagerId,
    kind: memory.kind,
    eventId: memory.eventId,
    tick: world.tick,
    day: world.day,
    valence: clamp(memory.valence, -1, 1),
    salience: clamp(memory.salience),
    subjectIds: memory.subjectIds ?? [],
    sourceId: memory.sourceId ?? null,
    rumorId: memory.rumorId ?? null,
    placeId: memory.placeId ?? null,
    text: memory.text,
  };
  const list = (world.memories[memory.villagerId] ??= []);
  list.push(stored);
  if (list.length > MAX_MEMORIES) {
    // Forget the faintest old memory first. Recent ones are kept.
    let worst = 0;
    let worstScore = Infinity;
    for (let i = 0; i < list.length - 10; i += 1) {
      const m = list[i] as Memory;
      const score = m.salience - (world.tick - m.tick) / 20000;
      if (score < worstScore) {
        worst = i;
        worstScore = score;
      }
    }
    list.splice(worst, 1);
  }
  return stored;
}

// ------------------------------------------------------------ feelings

export function deriveFeeling(v: VillagerState): Feeling {
  if (v.anger > 0.55) return 'angry';
  if (v.needs.hunger < 0.22) return 'hungry';
  if (v.needs.energy < 0.2) return 'tired';
  if (v.anger > 0.3) return 'annoyed';
  if (v.worry > 0.6) return 'worried';
  if (v.needs.social < 0.22) return 'lonely';
  if (v.mood > 0.68) return 'happy';
  if (v.activity === 'working' && v.mood > 0.4) return 'focused';
  if (v.mood < 0.35) return 'annoyed';
  return 'content';
}

// ----------------------------------------------------------- calendar

export const CALENDAR: readonly CalendarEntry[] = [
  { day: 4, minute: 420, title: 'Thursday haat in the square', placeId: 'square' },
  { day: 6, minute: 960, title: 'Open Panchayat meeting', placeId: 'panchayat-bhavan' },
  { day: 9, minute: 600, title: 'Block review of the water fund', placeId: null },
  { day: 11, minute: 420, title: 'Thursday haat in the square', placeId: 'square' },
  { day: 12, minute: 30, title: 'The first monsoon showers', placeId: null },
  { day: 15, minute: 600, title: 'School grant decision expected', placeId: null },
  { day: 18, minute: 420, title: 'Thursday haat in the square', placeId: 'square' },
  { day: 20, minute: 960, title: 'Gram Sabha in the square', placeId: 'square' },
  { day: 22, minute: 1020, title: 'Utilization Certificate due', placeId: 'panchayat-bhavan' },
  { day: 23, minute: 450, title: 'School reopens', placeId: 'school' },
  { day: 24, minute: 1020, title: 'Sachiv ji’s exam form closes', placeId: null },
];

// ----------------------------------------------------------------- issues

export function initialIssues(): OpenIssue[] {
  return [
    {
      id: 'pump',
      title: 'Broken Hand Pump',
      text: 'The hand pump at Pani Chowk lost its handle a week ago. Vikas said the office would see to it tomorrow.',
      severity: 0.62,
      progress: 0,
      resolved: false,
      sinceDay: -8,
      stakeholderIds: ['khushboo', 'prahlad', 'manju_devi', 'vikas', 'abhishek', 'kranti_devi'],
    },
    {
      id: 'pipeline',
      title: 'Dry Water Tank',
      text: 'The overhead tank has been dry for 19 days and the monsoon is late.',
      severity: 0.7,
      progress: 0,
      resolved: false,
      sinceDay: -18,
      stakeholderIds: ['khushboo', 'manju_devi', 'abhishek', 'prahlad', 'bhushan', 'rinki'],
    },
    {
      id: 'uc',
      title: 'Water-Fund Certificate',
      text: 'The Utilization Certificate for the water fund is due on Day 22. The numbers do not add up yet.',
      severity: 0.5,
      progress: 0.05,
      resolved: false,
      sinceDay: -30,
      stakeholderIds: ['abhishek', 'manju_devi'],
    },
    {
      id: 'wall',
      title: 'School Wall',
      text: 'The school wall stands three feet high. Nobody has asked where the cement came from.',
      severity: 0.35,
      progress: 0.4,
      resolved: false,
      sinceDay: -5,
      stakeholderIds: ['prahlad', 'manju_devi', 'brij_bhushan', 'abhishek'],
    },
  ];
}

// ---------------------------------------------------------- initial world

export function createInitialWorld(seed: number, rng: Rng): MutableWorld {
  const tick = START_MINUTE;
  const day = dayOf(tick);
  const weekday = weekdayOf(day);
  const minuteOfDay = minuteOfDayOf(tick);

  const villagers: VillagerState[] = VILLAGERS.map((profile, index) => {
    const desire = routineDesire(profile, weekday, minuteOfDay);
    const place = requirePlace(desire.placeId);
    const spot = placeSpot(place, hash32(profile.id) + index);
    return {
      id: profile.id,
      needs: {
        hunger: 0.55 + rng.next() * 0.35,
        energy: 0.6 + rng.next() * 0.35,
        social: 0.4 + rng.next() * 0.4,
        purpose: 0.5 + rng.next() * 0.4,
        comfort: 0.55 + rng.next() * 0.3,
      },
      position: { x: spot.x, y: spot.y },
      placeId: desire.placeId,
      destinationId: null,
      path: [],
      activity: desire.activity,
      doing: desire.label,
      mood: 0.5 + rng.next() * 0.2,
      feeling: 'content',
      anger: 0,
      worry: 0.25,
      money: STARTING_MONEY[profile.id] ?? 300,
      bubble: null,
      facing: index % 2 === 0 ? 1 : -1,
      talkingWith: null,
      talkTicks: 0,
      lastTalkTick: -999,
      errand: null,
    };
  });
  for (const v of villagers) v.feeling = deriveFeeling(v);

  const memories: Record<VillagerId, Memory[]> = {};
  const diaries: Record<VillagerId, DiaryEntry[]> = {};
  for (const profile of VILLAGERS) {
    memories[profile.id] = [];
    diaries[profile.id] = [];
  }
  for (const [index, seedMemory] of SEED_MEMORIES.entries()) {
    const memoryTick = (seedMemory.day - 1) * MINUTES_PER_DAY + 9 * 60 + (index % 7) * 40;
    (memories[seedMemory.villagerId] ??= []).push({
      id: `seed-${index}`,
      villagerId: seedMemory.villagerId,
      kind: seedMemory.kind,
      eventId: 'seed',
      tick: memoryTick,
      day: seedMemory.day,
      valence: seedMemory.valence,
      salience: seedMemory.salience,
      subjectIds: [...seedMemory.subjectIds],
      sourceId: seedMemory.sourceId ?? null,
      rumorId: null,
      placeId: seedMemory.placeId ?? null,
      text: seedMemory.text,
    });
  }

  const rumors: Rumor[] = RUMOR_SEEDS.map((seedRumor) => {
    const top = Math.max(...seedRumor.holders.map((h) => h.version));
    return {
      id: `rumor-${seedRumor.code.toLowerCase()}`,
      code: seedRumor.code,
      title: seedRumor.title,
      subjectId: seedRumor.subjectId,
      originId: seedRumor.originId,
      ladder: seedRumor.ladder,
      truthLadder: seedRumor.truth,
      text: seedRumor.ladder[top] ?? (seedRumor.ladder[0] as string),
      truthfulness: seedRumor.truth[top] ?? 0.5,
      status: 'spreading',
      hops: seedRumor.holders.length - 1,
      sourceEventId: null,
      holders: seedRumor.holders.map((h) => ({ ...h })),
      trail: [],
    };
  });

  return {
    seed,
    tick,
    day,
    weekday,
    minuteOfDay,
    weather: weatherAt(seed, day, minuteOfDay),
    villagers,
    relationships: createInitialRelationships(),
    memories,
    diaries,
    rumors,
    issues: initialIssues(),
    pulse: { progress: 0.3, trust: 0.55, harmony: 0.6 },
    calendar: CALENDAR.map((c) => ({ ...c })),
    recentEvents: [],
    internal: {
      argumentTicks: [],
      diaryDay: {},
      exposure: 0.25,
      pumpPressure: 0.2,
      rainTicks: 0,
      pumpWork: 0,
      rumorSpawnDay: {},
      meetingsHeld: [],
      paidTick: {},
      rumorCounter: 0,
      lastRumorSweepDay: 0,
      debts: DEBTS.map((d) => ({ ...d })),
      coolerWork: 0,
      coolerAsks: 0,
      coolerDone: false,
      lastConfront: {},
      lastIssueErrandDay: {},
      hopCount: 0,
      memorySeq: 0,
    },
  };
}

export type { WorldSnapshot };
