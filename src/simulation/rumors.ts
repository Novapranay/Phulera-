import type { Rumor, RumorHolder, VillagerId, PlaceId } from '../contracts/index.ts';
import { RUMOR_SEEDS } from '../data/rumors.ts';
import { CREDULOUS } from '../data/roles.ts';
import { affinityTo, nudge, profileOf, relOf, remember, type SimContext } from './world.ts';
import { clamp, lowerFirst, nameOf, stripEndPunctuation } from './util.ts';

const HEAT = new Map(RUMOR_SEEDS.map((r) => [r.code, r.heat]));
const VALENCE = new Map(RUMOR_SEEDS.map((r) => [r.code, r.valence]));

export function heatOf(rumor: Rumor): number {
  return HEAT.get(rumor.code) ?? 0.6;
}

export function valenceOf(rumor: Rumor): number {
  return VALENCE.get(rumor.code) ?? -0.3;
}

export function holderOf(rumor: Rumor, id: VillagerId): RumorHolder | undefined {
  return rumor.holders.find((h) => h.id === id);
}

export interface Retelling {
  rumor: Rumor;
  version: number;
  change: 'same' | 'inflated' | 'softened' | 'corrected' | 'distorted';
  believed: boolean;
  belief: number;
  text: string;
  /** What the first version said, when the new one differs. */
  original: string | null;
}

/** Roulette pick of a rumour that `teller` could pass to `listener`. Returns null if they have nothing to say. */
export function chooseRumor(ctx: SimContext, tellerId: VillagerId, listenerId: VillagerId): Rumor | null {
  const { world, rng } = ctx;
  const teller = profileOf(tellerId);
  const options: { rumor: Rumor; weight: number }[] = [];
  for (const rumor of world.rumors) {
    const mine = holderOf(rumor, tellerId);
    if (!mine || mine.belief < 0.25) continue;
    if (rumor.subjectId === listenerId) continue;
    if (rumor.status === 'dormant' || rumor.status === 'debunked') continue;
    const theirs = holderOf(rumor, listenerId);
    if (theirs && theirs.version >= mine.version && theirs.belief > 0.3) continue;
    let weight = teller.personality.gossip * heatOf(rumor) * 3 * (0.5 + relOf(world, tellerId, listenerId).familiarity);
    // Loyalty: friends do not spread bad news about friends.
    const loyalty = affinityTo(world, tellerId, rumor.subjectId);
    if (loyalty > 0.5 && valenceOf(rumor) < 0) weight *= 0.2;
    if (rumor.subjectId === tellerId) weight *= 0.1;
    if (weight > 0.05) options.push({ rumor, weight });
  }
  if (options.length === 0) return null;
  const total = options.reduce((sum, o) => sum + o.weight, 0);
  let roll = rng.next() * total;
  for (const o of options) {
    roll -= o.weight;
    if (roll <= 0) return o.rumor;
  }
  return (options[options.length - 1] as { rumor: Rumor }).rumor;
}

/** Passes a rumour on. The wording can drift. The listener decides for themselves whether to believe it. */
export function retell(
  ctx: SimContext,
  tellerId: VillagerId,
  listenerId: VillagerId,
  rumor: Rumor,
  placeId: PlaceId | null,
  eventId: string,
): Retelling {
  const { world, rng } = ctx;
  const teller = profileOf(tellerId);
  const listener = profileOf(listenerId);
  const mine = holderOf(rumor, tellerId) as RumorHolder;
  const last = rumor.ladder.length - 1;
  let version = mine.version;
  let change: Retelling['change'] = 'same';

  const toSubject = affinityTo(world, tellerId, rumor.subjectId);
  if (teller.personality.honesty > 0.8 && version > 0 && rng.chance(0.55)) {
    version -= 1;
    change = 'corrected';
  } else if (
    rng.chance(0.15 + 0.35 * teller.personality.gossip + 0.15 * teller.personality.sarcasm + (toSubject < -0.2 ? 0.12 : 0)) &&
    version < last
  ) {
    version += 1;
    change = 'inflated';
  } else if (toSubject > 0.4 && version > 0 && rng.chance(0.3)) {
    version -= 1;
    change = 'softened';
  }

  // Would the listener believe it? Trust in the teller, plausibility, and what they already feel about the subject.
  const trustInTeller = relOf(world, listenerId, tellerId).trust;
  const plausibility = 1 - 0.45 * (version / Math.max(1, last));
  const toSubjectL = affinityTo(world, listenerId, rumor.subjectId);
  let belief = 0.55 * trustInTeller + 0.35 * plausibility + 0.1;
  if (valenceOf(rumor) < 0) belief += toSubjectL < -0.2 ? 0.18 : toSubjectL > 0.45 ? -0.2 : 0;
  if (listener.personality.honesty > 0.85) belief -= 0.12;
  if (listenerId === CREDULOUS) belief += 0.1;
  belief = clamp(belief + (rng.next() - 0.5) * 0.12, 0.05, 0.95);
  const believed = belief > 0.45;

  const existing = holderOf(rumor, listenerId);
  if (existing) {
    existing.version = believed ? version : existing.version;
    existing.belief = clamp((existing.belief + belief) / 2 + 0.05);
  } else {
    rumor.holders.push({ id: listenerId, version, belief });
  }

  rumor.hops += 1;
  world.internal.hopCount += 1;
  rumor.trail.push({ tick: world.tick, fromId: tellerId, toId: listenerId, version, placeId, change });
  if (rumor.trail.length > 40) rumor.trail.shift();
  const top = Math.max(...rumor.holders.map((h) => h.version));
  rumor.text = rumor.ladder[top] as string;
  rumor.truthfulness = rumor.truthLadder[top] ?? 0.5;
  rumor.status = rumor.holders.some((h) => h.belief < 0.35) && rumor.holders.some((h) => h.belief > 0.65) ? 'contested' : 'spreading';

  if (believed && rumor.subjectId !== listenerId) {
    const swing = valenceOf(rumor) * belief;
    nudge(world, listenerId, rumor.subjectId, { affinity: swing * 0.08, trust: swing * 0.06 });
  }

  void eventId;
  return {
    rumor,
    version,
    change,
    believed,
    belief,
    text: rumor.ladder[version] as string,
    original: version > 0 ? (rumor.ladder[0] as string) : null,
  };
}

/** A rumour that starts from something that really happened in the game. */
export function spawnRumor(
  ctx: SimContext,
  args: {
    subjectId: VillagerId;
    originId: VillagerId;
    title: string;
    ladder: readonly [string, string, string];
    valence: number;
    eventId: string;
    placeId: PlaceId | null;
  },
): Rumor {
  const { world } = ctx;
  world.internal.rumorCounter += 1;
  const rumor: Rumor = {
    id: `rumor-e${world.internal.rumorCounter}`,
    code: `E${String(world.internal.rumorCounter).padStart(2, '0')}`,
    title: args.title,
    subjectId: args.subjectId,
    originId: args.originId,
    ladder: args.ladder,
    truthLadder: [1, 0.55, 0.15],
    text: args.ladder[0],
    truthfulness: 1,
    status: 'spreading',
    hops: 0,
    sourceEventId: args.eventId,
    holders: [{ id: args.originId, version: 0, belief: 1 }],
    trail: [],
  };
  HEAT.set(rumor.code, 0.7);
  VALENCE.set(rumor.code, args.valence);
  world.rumors.push(rumor);
  remember(world, {
    villagerId: args.originId,
    kind: 'W',
    eventId: args.eventId,
    valence: args.valence,
    salience: 0.6,
    subjectIds: [args.subjectId],
    rumorId: rumor.id,
    placeId: args.placeId,
    text: `I saw it with my own eyes: ${lowerFirst(stripEndPunctuation(args.ladder[0]))}.`,
  });
  return rumor;
}

/** Once a day: rumours nobody has retold for four days go quiet. */
export function sweepRumors(ctx: SimContext): void {
  const { world } = ctx;
  for (const rumor of world.rumors) {
    const lastHop = rumor.trail[rumor.trail.length - 1];
    if (rumor.status === 'dormant' || rumor.status === 'debunked' || rumor.status === 'confirmed') continue;
    if (lastHop && world.tick - lastHop.tick > 4 * 1440) rumor.status = 'dormant';
  }
}

export function describeChange(change: Retelling['change']): string {
  switch (change) {
    case 'inflated':
      return 'It grew in the telling';
    case 'softened':
      return 'The teller softened it';
    case 'corrected':
      return 'The teller corrected it';
    case 'distorted':
      return 'It came out wrong';
    default:
      return 'Told as heard';
  }
}

export { nameOf };
