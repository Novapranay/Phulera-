export const MINUTES_PER_DAY = 1440;
/** The village wakes up at 6 am on day 1. */
export const START_MINUTE = 6 * 60;
export const DAWN_MINUTE = 6 * 60;

export function dayOf(tick: number): number {
  return Math.floor(tick / MINUTES_PER_DAY) + 1;
}

export function minuteOfDayOf(tick: number): number {
  return tick % MINUTES_PER_DAY;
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
