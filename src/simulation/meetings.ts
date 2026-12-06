import type { VillagerState } from '../contracts/index.ts';
import { isMeetingDay } from './behaviour.ts';
import { HEAD, SECRETARY } from '../data/roles.ts';
import { clamp, nameOf } from './util.ts';
import { nudge, profileOf, relOf, remember, stateOf, type SimContext } from './world.ts';

/** Minute of day when the meeting is "called to order". Villagers start arriving at 15:30. */
const MEETING_START = 16 * 60 + 15;

/**
 * Open Panchayat meetings and the Gram Sabha. What happens depends on what has really happened in the
 * village so far (how much of the water-fund secret is out, who is angry), not on a script.
 */
export function tickMeetings(ctx: SimContext): void {
  const { world } = ctx;
  if (world.minuteOfDay !== MEETING_START || !isMeetingDay(world.day, world.weekday)) return;
  if (world.internal.meetingsHeld.includes(world.day)) return;
  world.internal.meetingsHeld.push(world.day);

  const grand = world.day === 20;
  const placeId = grand ? 'square' : 'panchayat-bhavan';
  const attendees = world.villagers.filter((v) => v.placeId === placeId && v.activity !== 'sleeping');
  if (attendees.length < 3) return;

  const ex = world.internal.exposure;
  const head = stateOf(world, HEAD);
  const H = nameOf(HEAD);
  const open = world.issues.filter((i) => !i.resolved).sort((a, b) => b.severity - a.severity);
  const top = open[0];

  // The loudest worried stakeholder raises the main issue.
  const pool = attendees.filter((v) => v.id !== HEAD && v.id !== SECRETARY);
  const raiser: VillagerState | undefined = [...pool].sort(
    (a, b) =>
      b.worry + b.anger + profileOf(b.id).personality.temper * 0.5 - (a.worry + a.anger + profileOf(a.id).personality.temper * 0.5),
  )[0];
  const title = grand ? 'The Gram Sabha' : 'The open Panchayat meeting';

  let summary: string;
  let effect: 'smooth' | 'tense' | 'confession';
  if (!raiser) {
    summary = `${title} is held with hardly anyone willing to speak. Chairs scrape. Nothing is decided.`;
    effect = 'smooth';
  } else if (ex >= 0.8 && grand) {
    summary = `${title}: ${nameOf(raiser.id)} asks for the water-fund accounts. ${H} stands, ignores her husband’s cough, and admits the school wall was paid from the water fund. She promises to return every rupee.`;
    effect = 'confession';
  } else if (ex >= 0.5) {
    summary = `${title}: ${nameOf(raiser.id)} asks where the pump money went. ${H} says the accounts will be presented properly, “in time”. The room hears what it expected.`;
    effect = 'tense';
  } else {
    summary = top
      ? `${title}: ${nameOf(raiser.id)} raises ${top.title.toLowerCase()}. ${H} promises the Bhavan will act. ${nameOf(SECRETARY)} writes it down.`
      : `${title} passes quietly. Tea is served. Everyone agrees on the tea.`;
    effect = 'smooth';
  }

  const event = ctx.emit('panchayat-incident', summary, {
    placeId,
    participantIds: attendees.map((a) => a.id),
    importance: 0.95,
    data: { outcome: effect },
  });

  if (effect === 'confession') world.internal.exposure = 1;
  if (effect === 'tense') world.internal.exposure = clamp(world.internal.exposure + 0.06);

  for (const a of attendees) {
    const text =
      effect === 'confession'
        ? `At the Gram Sabha ${H} admitted the school wall was paid from the water fund. ${a.id === HEAD ? 'I said it out loud at last.' : 'I saw her face as she said it.'}`
        : effect === 'tense'
          ? `At the meeting ${raiser ? nameOf(raiser.id) : 'someone'} asked about the money and ${H} did not really answer.`
          : `I sat through the meeting. ${top ? `${top.title} was raised.` : 'Nothing much was decided.'}`;
    remember(world, {
      villagerId: a.id,
      kind: a.id === HEAD ? 'E' : 'W',
      eventId: event.id,
      valence: effect === 'confession' ? (a.id === HEAD ? 0.1 : -0.1) : effect === 'tense' ? -0.4 : 0.1,
      salience: effect === 'smooth' ? 0.4 : 0.9,
      subjectIds: [HEAD, ...(raiser ? [raiser.id] : [])],
      placeId,
      text,
    });
    if (a.id === HEAD) continue;
    if (effect === 'confession') {
      const rel = relOf(world, a.id, HEAD);
      nudge(world, a.id, HEAD, { respect: 0.06, trust: rel.trust < 0.4 ? 0.03 : -0.03, affinity: 0.02 });
    } else if (effect === 'tense') {
      nudge(world, a.id, HEAD, { trust: -0.04 });
    }
  }
  if (effect === 'confession') head.worry = clamp(head.worry - 0.3);
  if (raiser && effect !== 'smooth') raiser.anger = clamp(raiser.anger + 0.1);
}
