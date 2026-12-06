import type { CalendarEntry, WorldSnapshot } from '../../contracts/index.ts';
import { dateLabel, formatClock } from '../../simulation/index.ts';

/** Upcoming entries, soonest first. Entries already past are dropped. */
export function CALENDAR_VIEW(snapshot: WorldSnapshot): CalendarEntry[] {
  const now = (snapshot.day - 1) * 1440 + snapshot.minuteOfDay;
  return snapshot.calendar
    .filter((c) => (c.day - 1) * 1440 + c.minute >= now - 60)
    .sort((a, b) => (a.day - 1) * 1440 + a.minute - ((b.day - 1) * 1440 + b.minute));
}

export function formatCalendarEntry(entry: CalendarEntry, snapshot: WorldSnapshot): string {
  const away = entry.day - snapshot.day;
  const when = away === 0 ? 'Today' : away === 1 ? 'Tomorrow' : `Day ${entry.day}`;
  return `${when} · ${away > 1 ? `${dateLabel(entry.day)} · ` : ''}${formatClock(entry.minute)}`;
}
