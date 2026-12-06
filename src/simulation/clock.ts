export const MINUTES_PER_DAY = 1440;
/** The village wakes up at 6 am on day 1. */
export const START_MINUTE = 6 * 60;
export const DAWN_MINUTE = 6 * 60;
/** Day 1 is Monday 9 June. */
export const FIRST_WEEKDAY = 0;

export const WEEKDAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;

export function dayOf(tick: number): number {
  return Math.floor(tick / MINUTES_PER_DAY) + 1;
}

export function minuteOfDayOf(tick: number): number {
  return tick % MINUTES_PER_DAY;
}

/** 0 = Monday .. 6 = Sunday. */
export function weekdayOf(day: number): number {
  return (((day - 1 + FIRST_WEEKDAY) % 7) + 7) % 7;
}

const MONTHS: readonly (readonly [string, number])[] = [
  ['June', 30],
  ['July', 31],
  ['August', 31],
];

/** "9 June" for day 1. */
export function dateLabel(day: number): string {
  let date = 9 + (day - 1);
  for (const [name, length] of MONTHS) {
    if (date <= length) return `${date} ${name}`;
    date -= length;
  }
  return `${date} September`;
}

/** "6:05 AM" */
export function formatClock(minuteOfDay: number): string {
  const hours24 = Math.floor(minuteOfDay / 60) % 24;
  const minutes = Math.floor(minuteOfDay % 60);
  const suffix = hours24 < 12 ? 'AM' : 'PM';
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return `${hours12}:${String(minutes).padStart(2, '0')} ${suffix}`;
}

export type DayPeriod = 'night' | 'morning' | 'afternoon' | 'evening';

export function periodOf(minuteOfDay: number): DayPeriod {
  const hour = minuteOfDay / 60;
  if (hour < 5 || hour >= 21) return 'night';
  if (hour < 12) return 'morning';
  if (hour < 17) return 'afternoon';
  return 'evening';
}

/** The first monsoon night. Before this day the village is hot and dry. */
export const MONSOON_DAY = 12;

export function seasonLabel(day: number): string {
  return day < MONSOON_DAY ? 'Pre-monsoon' : 'Sawan (Monsoon)';
}
