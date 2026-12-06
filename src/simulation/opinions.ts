import type { VillagerId } from '../contracts/index.ts';
import { relOf, type MutableWorld } from './world.ts';
import { hash32, nameOf } from './util.ts';

export type OpinionTag =
  | 'chat'
  | 'argued'
  | 'helped'
  | 'paid'
  | 'late'
  | 'promised'
  | 'rumor-bad'
  | 'rumor-ok'
  | 'confronted'
  | 'evaded'
  | 'cleared'
  | 'reconciled'
  | 'bought';

const POOLS: Record<OpinionTag, readonly string[]> = {
  chat: [
    'We talked at the {place}. Easy company.',
    'Stopped to talk about {topic}. I did not mind.',
    'Good for ten minutes of {topic}, and no more.',
  ],
  argued: [
    'Raised their voice at the {place}. I have not forgotten.',
    'We argued about {topic}. Neither of us blinked.',
    'Said too much at the {place}, and so did I.',
  ],
  helped: [
    'Helped when it counted. I noted that.',
    'Quiet help, no speech. I owe {name} one.',
    'Showed up. That is rarer than it sounds.',
  ],
  paid: [
    'Paid what was due without a fuss.',
    'Settled up at the {place}. Fair is fair.',
  ],
  late: [
    'Asked for more time again. Patience is a loan too.',
    'Money talk at the {place}, and an awkward silence after.',
  ],
  promised: [
    'Promised it again. We shall see.',
    '"Tomorrow", {name} said. I have heard that before.',
    'Gave me their word. I am counting the days.',
  ],
  'rumor-bad': [
    'Heard something about {name}. Not sure what to believe.',
    'The story going round about {name} sits badly with me.',
    'Somebody told me about {name} at the {place}. I keep thinking about it.',
  ],
  'rumor-ok': [
    'What I heard about {name} makes me think better of them.',
    'Heard the full story about {name}. It was less than the gossip.',
  ],
  confronted: [
    'Asked {name} straight out at the {place}. Got an answer, at least.',
    'We had it out at the {place}. The air is clearer.',
  ],
  evaded: [
    'Asked a direct question and got a cup of tea. Not an answer.',
    '{name} changed the subject at the {place}. That tells me something.',
  ],
  cleared: [
    'Turns out I had it wrong about {name}. I said so.',
    'The gossip was bigger than the truth. I should know better.',
  ],
  reconciled: [
    'We made up at the {place}. Better late than never.',
    'First move was not easy. Worth it.',
  ],
  bought: [
    'Bought what I needed at the {place}. Fair prices, mostly.',
    'Regular business at the {place}. No complaints.',
  ],
};

/** Replace the opinion text of `fromId` about `toId` with a line grounded in what just happened. */
export function setOpinion(
  world: MutableWorld,
  fromId: VillagerId,
  toId: VillagerId,
  tag: OpinionTag,
  context: { place: string; topic?: string },
): void {
  const pool = POOLS[tag];
  const pick = pool[hash32(fromId, toId, tag, world.day) % pool.length] as string;
  const rel = relOf(world, fromId, toId);
  rel.opinion = pick
    .replaceAll('{name}', nameOf(toId))
    .replaceAll('{place}', context.place.toLowerCase())
    .replaceAll('{topic}', context.topic ?? 'this and that');
  rel.changedTick = world.tick;
}
