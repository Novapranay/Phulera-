import type { Activity, PlaceId, ScheduleBlock, VillagerProfile } from '../contracts/index.ts';

export interface Desire {
  placeId: PlaceId;
  activity: Activity;
  label: string;
  flex: boolean;
}

/** The block of a villager's routine that covers this moment. Later blocks win. */
export function blockAt(profile: VillagerProfile, weekday: number, minuteOfDay: number): ScheduleBlock | null {
  for (let i = profile.schedule.length - 1; i >= 0; i -= 1) {
    const block = profile.schedule[i] as ScheduleBlock;
    if (block.days && !block.days.includes(weekday)) continue;
    if (minuteOfDay >= block.from && minuteOfDay < block.to) return block;
  }
  return null;
}

export function routineDesire(profile: VillagerProfile, weekday: number, minuteOfDay: number): Desire {
  const block = blockAt(profile, weekday, minuteOfDay);
  if (!block) return { placeId: profile.homeId, activity: 'idle', label: 'At home', flex: true };
  return { placeId: block.placeId, activity: block.activity, label: block.label, flex: block.flex === true };
}

/** All blocks that apply on a weekday, in time order. Used for the "Today's plan" list. */
export function planFor(profile: VillagerProfile, weekday: number): ScheduleBlock[] {
  const chosen: ScheduleBlock[] = [];
  for (let minute = 0; minute < 1440; minute += 15) {
    const block = blockAt(profile, weekday, minute);
    if (block && !chosen.includes(block)) chosen.push(block);
  }
  return chosen.filter((b) => b.activity !== 'sleeping').sort((a, b) => a.from - b.from);
}
