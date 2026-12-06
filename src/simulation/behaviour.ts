import type { Errand, VillagerProfile, VillagerState } from '../contracts/index.ts';
import { PLACES, placeSpot, requirePlace, routeTo } from '../data/places.ts';
import { stepMovement } from './movement.ts';
import { routineDesire, type Desire } from './schedule.ts';
import { atPlace, hash32, nameOf } from './util.ts';
import { holderOf, valenceOf } from './rumors.ts';
import { relOf, stateOf, type SimContext } from './world.ts';
import { isRaining } from './weather.ts';

const MEETING_FROM = 15 * 60;
const MEETING_TO = 17 * 60 + 30;

/** Open Panchayat meeting every second Saturday (Days 6, 20, 34 ...). Day 20 is the Gram Sabha in the square. */
export function isMeetingDay(day: number, weekday: number): boolean {
  return weekday === 5 && day % 14 === 6;
}

function meetingDesire(day: number, weekday: number, minute: number): Desire | null {
  if (!isMeetingDay(day, weekday) || minute < MEETING_FROM || minute >= MEETING_TO) return null;
  const grand = day === 20;
  return {
    placeId: grand ? 'square' : 'panchayat-bhavan',
    activity: 'working',
    label: grand ? 'Gram Sabha' : 'Open Panchayat meeting',
    flex: false,
  };
}

function errandPlace(ctx: SimContext, errand: Errand): string {
  if (!errand.targetId) return errand.placeId;
  const target = stateOf(ctx.world, errand.targetId);
  return target.placeId ?? target.destinationId ?? errand.placeId;
}

function needErrand(ctx: SimContext, v: VillagerState, profile: VillagerProfile, base: Desire): Errand | null {
  const { world } = ctx;
  if (base.activity === 'sleeping') return null;
  const hour = world.minuteOfDay / 60;
  const n = v.needs;
  const likesTapri = hash32(v.id, world.day, 'bite') % 5 < 2;
  const lunchSpot = likesTapri && v.money >= 20 && hour >= 6 && hour < 21.5 && profile.homeId !== 'chai-tapri' ? 'chai-tapri' : profile.homeId;
  if (n.hunger < 0.22 || (n.hunger < 0.4 && base.flex)) {
    return { placeId: lunchSpot, targetId: null, activity: 'eating', label: 'Grabbing a bite', until: world.tick + 40, reason: 'need' };
  }
  if (n.energy < 0.12) {
    return { placeId: profile.homeId, targetId: null, activity: 'sleeping', label: 'Catching a nap', until: world.tick + 60, reason: 'need' };
  }
  if (n.social < 0.2 && base.flex && hour >= 7 && hour < 21) {
    return { placeId: hour >= 17 ? 'chai-tapri' : 'square', targetId: null, activity: 'idle', label: 'Looking for company', until: world.tick + 45, reason: 'need' };
  }
  return null;
}

/** Villagers occasionally set out to find someone: to ask about a rumour, or to press about an open issue. */
function socialErrand(ctx: SimContext, v: VillagerState, profile: VillagerProfile): Errand | null {
  const { world, rng } = ctx;
  const hour = world.minuteOfDay / 60;
  if (hour < 7 || hour > 20 || !rng.chance(0.003 + 0.002 * profile.personality.temper)) return null;

  for (const r of world.rumors) {
    const h = holderOf(r, v.id);
    if (!h || h.belief < 0.55 || valenceOf(r) > -0.3 || r.subjectId === v.id) continue;
    const key = `${v.id}>${r.subjectId}`;
    if (world.tick - (world.internal.lastConfront[key] ?? -99999) < 1.5 * 1440) continue;
    const rel = relOf(world, v.id, r.subjectId);
    if (rel.trust > 0.6 && profile.personality.temper < 0.65) continue;
    const target = stateOf(world, r.subjectId);
    if (target.activity === 'sleeping') continue;
    return { placeId: target.placeId ?? 'square', targetId: target.id, activity: 'idle', label: `Going to speak to ${nameOf(target.id)}`, until: world.tick + 150, reason: 'confront' };
  }

  if (world.internal.lastIssueErrandDay[v.id] === world.day || v.worry < 0.4) return null;
  const pump = world.issues.find((i) => i.id === 'pump' && !i.resolved);
  if (v.id !== 'gopal' && ((pump && pump.stakeholderIds.includes(v.id)) || (v.id === 'savitri' && !world.internal.coolerDone))) {
    const gopal = stateOf(world, 'gopal');
    if (gopal.activity !== 'sleeping') {
      world.internal.lastIssueErrandDay[v.id] = world.day;
      return { placeId: gopal.placeId ?? 'workshop', targetId: 'gopal', activity: 'idle', label: 'Going to ask Gopal about the repair', until: world.tick + 150, reason: 'repair' };
    }
  }
  const official = v.id === 'raghav' ? 'kamla' : v.id === 'kamla' ? 'raghav' : hash32(v.id, world.day) % 2 === 0 ? 'raghav' : 'kamla';
  const open = world.issues.find((i) => !i.resolved && i.stakeholderIds.includes(v.id) && i.id !== 'wall');
  const target = stateOf(world, official);
  if (open && target.activity !== 'sleeping' && v.id !== 'gopal') {
    world.internal.lastIssueErrandDay[v.id] = world.day;
    return { placeId: target.placeId ?? 'panchayat-bhavan', targetId: target.id, activity: 'idle', label: `Going to see ${nameOf(target.id)} about ${open.title.toLowerCase()}`, until: world.tick + 150, reason: 'issue' };
  }
  return null;
}

function chooseDesire(ctx: SimContext, v: VillagerState, profile: VillagerProfile): Desire {
  const { world } = ctx;
  if (v.errand) {
    return { placeId: errandPlace(ctx, v.errand), activity: v.errand.activity, label: v.errand.label, flex: false };
  }
  const meeting = meetingDesire(world.day, world.weekday, world.minuteOfDay);
  if (meeting) return meeting;

  let desire = routineDesire(profile, world.weekday, world.minuteOfDay);
  const raining = isRaining(world.weather);
  if (raining && desire.flex && (desire.placeId === 'square' || desire.placeId === 'pani-chowk' || desire.placeId === 'bus-stop')) {
    desire = { ...desire, placeId: 'chai-tapri', label: 'Sheltering from the rain at the tapri' };
  }
  if (raining && desire.placeId === 'mahesh-farm' && desire.activity === 'working') {
    desire = { ...desire, activity: 'idle', label: 'Waiting out the rain in the farmhouse' };
  }

  const errand = needErrand(ctx, v, profile, desire) ?? socialErrand(ctx, v, profile);
  if (errand) {
    v.errand = errand;
    return { placeId: errandPlace(ctx, errand), activity: errand.activity, label: errand.label, flex: false };
  }
  return desire;
}

function describe(desire: Desire, placeId: string): string {
  if (desire.activity === 'sleeping') return desire.label === 'Asleep' ? 'Asleep' : desire.label;
  return `${desire.label} ${atPlace(placeId)}`;
}

/** Decide where to be, walk there, and settle into an activity. */
export function updateBehaviour(ctx: SimContext, v: VillagerState, profile: VillagerProfile, index: number): void {
  const { world } = ctx;
  if (v.talkTicks > 0) {
    stepMovement(v);
    return;
  }
  if (v.errand && world.tick >= v.errand.until) v.errand = null;
  const desire = chooseDesire(ctx, v, profile);

  const heading = v.destinationId ?? v.placeId;
  if (heading !== desire.placeId) {
    const spot = placeSpot(requirePlace(desire.placeId), hash32(v.id) + index);
    v.path = routeTo(v.position, v.placeId, desire.placeId, spot);
    v.destinationId = desire.placeId;
    v.placeId = null;
    if (v.activity === 'sleeping') v.activity = 'walking';
  }

  stepMovement(v);

  if (v.path.length > 0 || v.destinationId) {
    v.activity = 'walking';
    v.bubble = null;
    const place = requirePlace(v.destinationId ?? desire.placeId);
    v.doing = `Walking to ${place.name}`;
    return;
  }

  v.placeId = desire.placeId;
  v.activity = desire.activity;
  v.doing = describe(desire, desire.placeId);
  v.bubble = desire.activity === 'sleeping' ? 'sleep' : null;

  // Paid tea at the tapri, now and then.
  if (desire.activity === 'eating' && v.placeId === 'chai-tapri' && v.id !== 'ramesh' && v.id !== 'pintu') {
    if (world.tick - (world.internal.paidTick[v.id] ?? -9999) > 240) {
      world.internal.paidTick[v.id] = world.tick;
      const ramesh = stateOf(world, 'ramesh');
      const price = 10 + (hash32(v.id, world.tick) % 3) * 5;
      if (ramesh.placeId === 'chai-tapri' && v.money >= price) {
        v.money -= price;
        ramesh.money += price;
        if (hash32(v.id, world.tick) % 3 === 0) ctx.emit('meal', `${nameOf(v.id)} has tea and a biscuit at the Chai Tapri (₹${price}).`, {
          placeId: 'chai-tapri',
          participantIds: [v.id, 'ramesh'],
          importance: 0.1,
        });
      }
    }
  }
}

export function allPlaceIds(): string[] {
  return PLACES.map((p) => p.id);
}
