import type { DiaryEntry, Feeling, Memory, VillagerState } from '../contracts/index.ts';
import { getVillager } from '../data/villagers.ts';
import { hash32 } from './util.ts';
import type { MutableWorld } from './world.ts';

const OPENERS: Record<Feeling, readonly string[]> = {
  happy: ['A good day, which I will deny tomorrow.', 'Today went better than it had any right to.', 'I am smiling and I do not even know why.'],
  content: ['An ordinary day, the kind I would not trade.', 'Nothing broke. I count that as a good day.', 'A quiet sort of day. Quiet is underrated.'],
  focused: ['Mostly work today.', 'I stayed on task, which is rarer than it sounds.', 'My head was full of work, and that was fine.'],
  tired: ['I am too tired to be clever tonight.', 'My feet are writing this, not me.', 'Short entry. The bed is calling.'],
  hungry: ['I am writing this on an empty stomach.', 'Meals were something that happened to other people today.'],
  lonely: ['The day was crowded and I still felt alone in it.', 'I wanted someone to talk to and could not say who.'],
  worried: ['There is something heavy on my mind tonight.', 'I cannot stop turning one thing over.', 'I am writing this to stop thinking it.'],
  annoyed: ['Some days are made of small irritations.', 'I will say it here so I do not say it elsewhere: today was irritating.'],
  angry: ['I am still angry. I am writing it down so I do not shout it.', 'Today I held my tongue. Barely.'],
};

const CLOSERS: Record<Feeling, readonly string[]> = {
  happy: ['Tomorrow can try to be as good.', 'I will sleep well.'],
  content: ['Tomorrow will be much the same, and that is all right.', 'Good night, Phulera.'],
  focused: ['More of the same tomorrow.', 'The list never ends, but it shrinks.'],
  tired: ['Sleep now.', 'Tomorrow I will be a better person after a better sleep.'],
  hungry: ['First thing tomorrow: breakfast.', 'Food, then I will feel kinder.'],
  lonely: ['Perhaps tomorrow I will say something to someone.', 'The tapri will still be there.'],
  worried: ['I do not know how this ends. I will sleep on it.', 'We shall see what the morning brings.'],
  annoyed: ['Tomorrow I will try to let it go.', 'Sleep will help. It usually does.'],
  angry: ['Let the night cool it.', 'I will decide tomorrow what to do about it.'],
};

function timePhrase(tick: number): string {
  const hour = (((tick % 1440) + 1440) % 1440) / 60;
  if (hour < 5) return 'In the dead of night';
  if (hour < 11) return 'In the morning';
  if (hour < 14) return 'Around noon';
  if (hour < 17) return 'In the afternoon';
  if (hour < 20) return 'By evening';
  return 'Later that night';
}

/** The entry is built from what the villager really lived through today. No memories, no story. */
export function composeDiary(world: MutableWorld, v: VillagerState): DiaryEntry {
  const profile = getVillager(v.id);
  const day = world.day;
  const todays: Memory[] = (world.memories[v.id] ?? []).filter((m) => m.day === day && m.eventId !== 'seed');
  const chosen = [...todays]
    .sort((a, b) => b.salience * (1 + Math.abs(b.valence)) - a.salience * (1 + Math.abs(a.valence)))
    .slice(0, 4)
    .sort((a, b) => a.tick - b.tick);

  const pick = <T,>(list: readonly T[], salt: string): T => list[hash32(v.id, day, salt) % list.length] as T;
  const parts: string[] = [pick(OPENERS[v.feeling], 'open')];

  if (chosen.length === 0) {
    parts.push('Nothing happened that I would put in writing. The day passed through me like water through a sieve.');
  } else {
    for (const m of chosen) parts.push(`${timePhrase(m.tick)}, ${m.text}`);
  }

  const open = world.issues
    .filter((i) => !i.resolved && i.stakeholderIds.includes(v.id))
    .sort((a, b) => b.severity - a.severity)[0];
  if (open && v.worry > 0.35) {
    parts.push(
      open.id === 'uc'
        ? `The Utilization Certificate still sits on my mind. ${Math.max(0, 22 - day)} days.`
        : `${open.title} is still on my mind.`,
    );
  }
  if (v.needs.hunger < 0.3) parts.push('I am going to bed hungry.');
  if (profile && profile.personality.sarcasm > 0.6 && chosen.length > 1 && hash32(v.id, day, 'dry') % 3 === 0) {
    parts.push('Phulera remains a place where nothing happens loudly.');
  }
  parts.push(pick(CLOSERS[v.feeling], 'close'));

  const sourceEventIds = [...new Set(chosen.map((m) => m.eventId))];
  return {
    id: `diary-${v.id}-${day}`,
    villagerId: v.id,
    day,
    text: parts.join(' '),
    sourceEventIds,
    feeling: v.feeling,
  };
}

/** Villagers write when they go to bed. Called every tick; cheap unless someone just lay down. */
export function tickDiaries(world: MutableWorld): void {
  const hour = world.minuteOfDay / 60;
  if (hour < 18) return;
  for (const v of world.villagers) {
    if (v.activity !== 'sleeping' || v.placeId === null) continue;
    if (world.internal.diaryDay[v.id] === world.day) continue;
    world.internal.diaryDay[v.id] = world.day;
    const list = (world.diaries[v.id] ??= []);
    list.push(composeDiary(world, v));
    if (list.length > 40) list.shift();
  }
}
