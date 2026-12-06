import type {
  Activity,
  MemoryKind,
  OpenIssue,
  PlaceId,
  Rumor,
  SimEventKind,
  VillagerId,
  VillagerState,
} from '../contracts/index.ts';
import { requirePlace } from '../data/places.ts';
import { setOpinion, type OpinionTag } from './opinions.ts';
import { chooseRumor, describeChange, heatOf, holderOf, retell, spawnRumor, valenceOf } from './rumors.ts';
import { atPlace, clamp, lowerFirst, nameOf, stripEndPunctuation } from './util.ts';
import { affinityTo, nudge, profileOf, relOf, remember, stateOf, type MutableWorld, type SimContext } from './world.ts';

type TopicKind = 'smalltalk' | 'rumor' | 'confront' | 'issue' | 'repair' | 'debt' | 'trade' | 'argue' | 'reconcile';

interface Outcome {
  kind: SimEventKind;
  topic: TopicKind;
  summary: string;
  importance: number;
  activity: Activity;
  bubble: 'talk' | 'alert';
  /** Short phrase for "Talking with X about ...". */
  label: string;
  textA: string;
  textB: string;
  kindB: MemoryKind;
  valA: number;
  valB: number;
  salA: number;
  salB: number;
  /** Others in the room can see or hear this. */
  open: boolean;
  /** Villagers the memory is about, besides the pair. */
  subjects?: VillagerId[];
  rumorId?: string;
  opinionA?: OpinionTag;
  opinionB?: OpinionTag;
}

const INTERESTS: Record<VillagerId, readonly string[]> = {
  raghav: ['the state exam syllabus', 'a form that needs six signatures', 'why English still matters', 'the stray dog he calls Audit'],
  kamla: ['the next ward visit', 'who still has no ration card', 'wedding season', 'the old register on her table'],
  bhola: ['the tractor rental rates', 'the bus timings', 'what the janta is saying', 'the next election'],
  ramesh: ['last night’s cricket score', 'the price of milk', 'an old film song', 'who sat where at the tapri'],
  mahesh: ['the wheat stubble', 'when the rain will come', 'seed prices', 'the canal gate'],
  sunita: ['the leaking school roof', 'books for the children', 'the new term', 'handwriting'],
  chhotelal: ['the price of onions', 'Thursday’s haat', 'what sells and what sits', 'rising rates'],
  gopal: ['a fan that works only on Tuesdays', 'why wires are never labelled', 'a stubborn compressor', 'his bicycle toolbox'],
  meena: ['a bride’s blouse', 'festival fabric', 'her son’s school', 'a new stitch pattern'],
  harish: ['how the post used to travel', 'a letter from 1989', 'the old banyan', 'the good old rates'],
  pintu: ['a video everyone is sharing', 'the exam form', 'how to get to Lucknow', 'a song he cannot stop humming'],
  savitri: ['the price of fodder', 'buffalo health', 'the milk rates', 'a calf’s name'],
};
const GENERIC = ['the heat', 'the price of everything', 'the bus being late', 'a wedding in the next village', 'who is selling what'];
const VERBS = ['talk about', 'chat about', 'swap stories about', 'grumble about', 'trade opinions on'];
const QUARRELS = [
  'who left a cycle blocking the lane',
  'a borrowed ladder that never came back',
  'the queue at the pump',
  'who sits where at meetings',
  'an old favour nobody repaid',
  'the radio being too loud',
  'what was said last week',
];

const SHOPS: Record<string, { owner: VillagerId; items: readonly string[]; price: readonly [number, number]; food: boolean }> = {
  'chai-tapri': { owner: 'ramesh', items: ['two cups of chai', 'chai and biscuits', 'a samosa and a glass of tea'], price: [10, 25], food: true },
  kirana: { owner: 'chhotelal', items: ['sugar and tea leaves', 'atta and dal', 'a packet of salt', 'a bottle of mustard oil'], price: [40, 260], food: false },
  dairy: { owner: 'savitri', items: ['a litre of milk', 'a pot of curd'], price: [30, 70], food: true },
  'tailor-shop': { owner: 'meena', items: ['a blouse alteration', 'a kurta to be stitched'], price: [150, 500], food: false },
  workshop: { owner: 'gopal', items: ['a repaired table fan', 'a new switchboard'], price: [60, 300], food: false },
};

const at = atPlace;

const isOfficial = (id: VillagerId): boolean => id === 'kamla' || id === 'raghav';

function isFree(v: VillagerState, tick: number, strict: boolean): boolean {
  if (v.talkTicks > 0 || v.path.length > 0 || v.activity === 'sleeping' || v.placeId === null) return false;
  return !strict || tick - v.lastTalkTick >= 30;
}

// ------------------------------------------------------------- topics

function smalltalk(ctx: SimContext, a: VillagerState, b: VillagerState): Outcome {
  const { world, rng } = ctx;
  const pool = [...(INTERESTS[a.id] ?? []), ...(INTERESTS[b.id] ?? []), ...GENERIC];
  const weatherTopic =
    world.weather.kind === 'rain' || world.weather.kind === 'light-rain'
      ? 'the rain'
      : world.weather.tempC >= 37
        ? 'the heat'
        : 'the late monsoon';
  pool.push(weatherTopic, weatherTopic);
  const topic = rng.pick(pool);
  const place = at(a.placeId);
  const rel = relOf(world, a.id, b.id);
  const tone = rel.affinity > 0.4 ? 'It felt easy.' : rel.affinity < -0.1 ? 'It felt like effort.' : 'Nothing much came of it.';
  nudge(world, a.id, b.id, { affinity: 0.012, familiarity: 0.006 });
  nudge(world, b.id, a.id, { affinity: 0.012, familiarity: 0.006 });
  return {
    kind: 'conversation',
    topic: 'smalltalk',
    summary: `${nameOf(a.id)} and ${nameOf(b.id)} ${rng.pick(VERBS)} ${topic} ${place}.`,
    importance: 0.15,
    activity: 'chatting',
    bubble: 'talk',
    label: topic,
    textA: `I talked with ${nameOf(b.id)} ${place} about ${topic}. ${tone}`,
    textB: `${nameOf(a.id)} and I talked about ${topic} ${place}. ${tone}`,
    kindB: 'E',
    valA: 0.2,
    valB: 0.2,
    salA: 0.2,
    salB: 0.2,
    open: false,
    opinionA: 'chat',
    opinionB: 'chat',
  };
}

function rumorTalk(ctx: SimContext, a: VillagerState, b: VillagerState, rumor: Rumor, eventIdHint: string): Outcome {
  const { world } = ctx;
  const r = retell(ctx, a.id, b.id, rumor, a.placeId, eventIdHint);
  const note = r.change === 'same' ? '' : `, ${lowerFirst(describeChange(r.change))}`;
  const first = r.original ? ` The first version said: “${stripEndPunctuation(r.original)}.”` : '';
  const believe = r.believed ? 'I believe it' : 'I am not sure I believe it';
  if (r.believed && valenceOf(rumor) < -0.4 && affinityTo(world, b.id, rumor.subjectId) < 0.3) {
    b.anger = clamp(b.anger + r.belief * 0.12);
  }
  return {
    kind: 'rumor-shared',
    topic: 'rumor',
    summary: `${nameOf(a.id)} tells ${nameOf(b.id)}: “${stripEndPunctuation(r.text)}.” (Version ${r.version + 1}${note}.${first})`,
    importance: clamp(0.5 + 0.08 * r.version + (rumor.subjectId === 'kamla' ? 0.1 : 0)),
    activity: 'gossiping',
    bubble: 'talk',
    label: `a rumour about ${nameOf(rumor.subjectId)}`,
    textA: `I told ${nameOf(b.id)} ${at(a.placeId)}: ${lowerFirst(stripEndPunctuation(r.text))}.`,
    textB: `${nameOf(a.id)} told me ${at(a.placeId)} that ${lowerFirst(stripEndPunctuation(r.text))}. ${believe}.`,
    kindB: 'R',
    valA: 0.05,
    valB: valenceOf(rumor) * 0.5,
    salA: 0.3,
    salB: 0.55 + 0.15 * heatOf(rumor),
    open: false,
    subjects: [rumor.subjectId],
    rumorId: rumor.id,
    opinionB: valenceOf(rumor) < 0 && r.believed ? 'rumor-bad' : 'rumor-ok',
  };
}

function confront(ctx: SimContext, a: VillagerState, b: VillagerState, rumor: Rumor): Outcome {
  const { world } = ctx;
  const holder = holderOf(rumor, a.id);
  const version = holder?.version ?? 0;
  const truthful = (rumor.truthLadder[version] ?? 0.5) >= 0.5;
  const pb = profileOf(b.id);
  const pa = profileOf(a.id);
  const exposure = world.internal.exposure;
  const secretive = b.id === 'kamla' && rumor.code === 'R01';
  const mode: 'evade' | 'admit' | 'deny' = !truthful
    ? 'deny'
    : secretive
      ? exposure > 0.75
        ? 'admit'
        : 'evade'
      : pb.personality.honesty >= 0.6
        ? 'admit'
        : 'evade';
  const quote = `“${stripEndPunctuation(rumor.ladder[version] as string)}.”`;
  const place = at(a.placeId);
  let summary: string;
  let textA: string;
  let textB: string;
  let kind: SimEventKind = 'conversation';
  let activity: Activity = 'chatting';
  let tagA: OpinionTag = 'confronted';
  let tagB: OpinionTag = 'chat';
  let importance = 0.65;

  if (mode === 'evade') {
    if (holder) holder.belief = clamp(holder.belief + 0.1);
    nudge(world, a.id, b.id, { affinity: -0.04, trust: -0.07 });
    a.anger = clamp(a.anger + 0.15 + 0.2 * pa.personality.temper);
    b.worry = clamp(b.worry + 0.1);
    if (rumor.code === 'R01') world.internal.exposure = clamp(world.internal.exposure + 0.015);
    summary = `${nameOf(a.id)} asks ${nameOf(b.id)} straight out ${place}: ${quote} ${nameOf(b.id)} offers tea and changes the subject.`;
    textA = `I asked ${nameOf(b.id)} straight out ${place}. I got a cup of tea and no answer.`;
    textB = `${nameOf(a.id)} asked me about it ${place}. I did not answer. I do not know how long I can keep doing that.`;
    tagA = 'evaded';
    if (a.anger > 0.5) {
      kind = 'argument';
      activity = 'arguing';
      world.internal.argumentTicks.push(world.tick);
      world.internal.lastConfront[`quarrel:${[a.id, b.id].sort().join('|')}`] = world.tick;
      importance = 0.8;
    }
  } else if (mode === 'admit') {
    if (holder) {
      // They now know the plain version, so it stops being a grievance and becomes a fact they live with.
      holder.version = 0;
      holder.belief = 0.45;
    }
    nudge(world, a.id, b.id, { trust: truthful && valenceOf(rumor) < -0.4 ? -0.03 : 0.03, respect: 0.04, affinity: -0.01 });
    b.worry = clamp(b.worry + 0.06);
    if (rumor.code === 'R01') world.internal.exposure = clamp(world.internal.exposure + 0.02);
    summary = `${nameOf(a.id)} asks ${nameOf(b.id)} about it ${place}. ${nameOf(b.id)} admits part of it: “${stripEndPunctuation(rumor.ladder[0] as string)}.”`;
    textA = `I asked ${nameOf(b.id)} ${place}, and got a straight answer. It was less than the gossip and more than I wanted.`;
    textB = `${nameOf(a.id)} asked me ${place}. I told the truth, or most of it. It was easier than I expected.`;
    importance = 0.75;
  } else {
    if (holder) {
      holder.belief = clamp(holder.belief - 0.35);
      holder.version = Math.max(0, holder.version - 1);
    }
    nudge(world, a.id, b.id, { affinity: 0.03, trust: 0.03 });
    summary = `${nameOf(a.id)} asks ${nameOf(b.id)} ${place}: ${quote} ${nameOf(b.id)} denies it and sets the record straight.`;
    textA = `I asked ${nameOf(b.id)} ${place} about what I had heard. It was not true. I should have asked sooner.`;
    textB = `${nameOf(a.id)} came to me ${place} with a story about me. I put it right.`;
    tagA = 'cleared';
    if (pa.personality.temper > 0.7 && relOf(world, a.id, b.id).trust < 0.4) {
      kind = 'argument';
      activity = 'arguing';
      a.anger = clamp(a.anger + 0.2);
      world.internal.argumentTicks.push(world.tick);
      nudge(world, a.id, b.id, { affinity: -0.04 });
    }
  }
  return {
    kind,
    topic: 'confront',
    summary,
    importance,
    activity,
    bubble: activity === 'arguing' ? 'alert' : 'talk',
    label: 'what is being said about them',
    textA,
    textB,
    kindB: 'E',
    valA: mode === 'deny' ? 0.1 : -0.4,
    valB: mode === 'deny' ? 0.2 : -0.3,
    salA: 0.75,
    salB: 0.7,
    open: kind === 'argument',
    subjects: [rumor.subjectId],
    rumorId: rumor.id,
    opinionA: tagA,
    opinionB: tagB,
  };
}

function issueTalk(ctx: SimContext, a: VillagerState, b: VillagerState, issue: OpenIssue): Outcome {
  const { world } = ctx;
  const place = at(a.placeId);
  const A = nameOf(a.id);
  const B = nameOf(b.id);
  let summary: string;
  let textA: string;
  let textB: string;
  let importance = 0.4;
  let open = false;
  let valence = -0.2;
  let opinion: OpinionTag = 'chat';

  if (issue.id === 'uc' && isOfficial(a.id) && isOfficial(b.id)) {
    issue.progress = clamp(issue.progress + 0.03);
    summary = `${A} and ${B} close the door ${place} and go through the water-fund figures. The numbers still do not agree.`;
    textA = `${B} and I went through the water-fund figures ${place}. We both pretended the gap was a typing mistake.`;
    textB = `${A} and I went through the water-fund figures ${place}. The gap is still there, ₹35,000 wide.`;
    importance = 0.55;
  } else if (issue.id === 'pump') {
    world.internal.pumpPressure = clamp(world.internal.pumpPressure + 0.07);
    if (isOfficial(b.id)) {
      const answer = b.id === 'raghav' ? 'Raghav says the file is “pending”.' : 'Kamla promises the Bhavan will look into it.';
      summary = `${A} asks ${B} ${place} when the hand pump at Pani Chowk will be mended. ${answer}`;
      textA = `I asked ${B} ${place} about the hand pump. ${answer.replace(/^(\w+) (says|promises)/, 'They $2')}`;
      textB = `${A} asked me ${place} about the hand pump. I gave the answer I always give.`;
      opinion = 'promised';
      valence = -0.3;
      nudge(world, a.id, b.id, { trust: -0.02 });
    } else {
      summary = `${A} and ${B} grumble about the hand pump at Pani Chowk ${place}.`;
      textA = `${B} and I grumbled about the hand pump ${place}. Neither of us has a handle to offer.`;
      textB = `${A} and I grumbled about the hand pump ${place}.`;
    }
  } else if (issue.id === 'pipeline') {
    summary = `${A} and ${B} compare how many days the water tank has been dry ${place}. Nobody has good news.`;
    textA = `${B} and I counted the days the tank has been dry ${place}. We lost count and started again.`;
    textB = `${A} and I counted the dry days ${place}. The number only goes one way.`;
    valence = -0.3;
  } else if (issue.id === 'wall') {
    if (a.id === 'sunita' && (b.id === 'kamla' || b.id === 'chhotelal' || b.id === 'raghav')) {
      summary = `Sunita thanks ${B} ${place} for the new school wall. ${B} looks at the ground.`;
      textA = `I thanked ${B} for the school wall ${place}. ${B} looked uncomfortable. Modesty, probably.`;
      textB = `Sunita thanked me for the school wall ${place}. I smiled. I know who really paid for it.`;
      b.worry = clamp(b.worry + 0.05);
      valence = 0.1;
    } else {
      summary = `${A} and ${B} admire the new school wall ${place}. ${B} wonders aloud who paid for it.`;
      textA = `${B} and I talked about the school wall ${place}. ${B} asked who paid. I had no answer.`;
      textB = `${A} and I talked about the school wall ${place}. I asked who paid. Nobody seems to know.`;
      world.internal.exposure = clamp(world.internal.exposure + 0.004);
    }
  } else {
    summary = `${A} and ${B} talk about ${issue.title.toLowerCase()} ${place}.`;
    textA = `${B} and I talked about ${issue.title.toLowerCase()} ${place}.`;
    textB = `${A} and I talked about ${issue.title.toLowerCase()} ${place}.`;
  }
  open = false;
  nudge(world, a.id, b.id, { familiarity: 0.005 });
  return {
    kind: 'conversation',
    topic: 'issue',
    summary,
    importance,
    activity: 'chatting',
    bubble: 'talk',
    label: issue.title.toLowerCase(),
    textA,
    textB,
    kindB: 'E',
    valA: valence,
    valB: valence,
    salA: 0.45,
    salB: 0.45,
    open,
    opinionA: opinion,
  };
}

function repairTalk(ctx: SimContext, a: VillagerState, b: VillagerState): Outcome {
  const { world, rng } = ctx;
  const A = nameOf(a.id);
  const place = at(a.placeId);
  const cooler = a.id === 'savitri';
  if (cooler) world.internal.coolerAsks += 1;
  else world.internal.pumpPressure = clamp(world.internal.pumpPressure + 0.15);
  const job = cooler ? 'the cooler' : 'the hand pump';
  const excuse = rng.pick(['“Kal pakka.”', '“Just one part missing, then it is done.”', '“Parso at the latest.”', '“I was just about to go.”']);
  b.worry = clamp(b.worry + 0.08);
  nudge(world, a.id, b.id, { trust: -0.03, respect: -0.01 });
  if (cooler) a.anger = clamp(a.anger + 0.2);
  const placeKey = cooler ? 'dairy' : 'pani-chowk';
  if (cooler && world.internal.coolerAsks >= 3 && !world.internal.coolerDone && !b.errand) {
    b.errand = { placeId: 'dairy', targetId: null, activity: 'working', label: 'Fixing Savitri’s cooler', until: world.tick + 240, reason: 'repair' };
  } else if (!cooler && world.internal.pumpPressure > 0.5 && !b.errand && world.issues.some((i) => i.id === 'pump' && !i.resolved)) {
    b.errand = { placeId: placeKey, targetId: null, activity: 'working', label: 'Fixing the hand pump', until: world.tick + 240, reason: 'repair' };
  }
  return {
    kind: 'conversation',
    topic: 'repair',
    summary: `${A} reminds Gopal about ${job} ${place}. Gopal says ${excuse}`,
    importance: cooler ? 0.55 : 0.5,
    activity: 'chatting',
    bubble: 'alert',
    label: `${job} that is still not fixed`,
    textA: `I asked Gopal about ${job} ${place}. He said ${excuse} I have heard that before.`,
    textB: `${A} asked about ${job} ${place}. I said ${excuse} I meant it. I always mean it.`,
    kindB: 'M',
    valA: -0.35,
    valB: -0.3,
    salA: 0.6,
    salB: 0.65,
    open: true,
    opinionA: 'promised',
    opinionB: 'chat',
  };
}

function debtTalk(ctx: SimContext, a: VillagerState, b: VillagerState): Outcome | null {
  const { world } = ctx;
  const debt = world.internal.debts.find((d) => d.creditorId === a.id && d.debtorId === b.id && d.amount > 0);
  if (!debt) return null;
  const key = `debt:${a.id}>${b.id}`;
  world.internal.lastConfront[key] = world.tick;
  const A = nameOf(a.id);
  const B = nameOf(b.id);
  const place = at(a.placeId);
  const installment = Math.min(debt.amount, Math.max(200, Math.round((debt.amount * 0.04) / 100) * 100));
  const paying = Math.min(installment, Math.floor(b.money * 0.7));
  if (paying >= Math.min(installment, 300) && paying > 0) {
    b.money -= paying;
    a.money += paying;
    debt.amount -= paying;
    nudge(world, a.id, b.id, { trust: 0.02 });
    return {
      kind: 'trade',
      topic: 'debt',
      summary: `${B} pays ${A} ₹${paying.toLocaleString('en-IN')} against the ledger ${place}.`,
      importance: 0.4,
      activity: 'chatting',
      bubble: 'talk',
      label: 'the ledger',
      textA: `${B} paid ₹${paying.toLocaleString('en-IN')} ${place}. The ledger shrinks, slowly.`,
      textB: `I paid ${A} ₹${paying.toLocaleString('en-IN')} ${place}. Not enough, but not nothing.`,
      kindB: 'E',
      valA: 0.2,
      valB: -0.1,
      salA: 0.4,
      salB: 0.5,
      open: false,
      opinionA: 'paid',
      opinionB: 'paid',
    };
  }
  b.anger = clamp(b.anger + 0.1);
  nudge(world, a.id, b.id, { trust: -0.03, affinity: -0.02 });
  nudge(world, b.id, a.id, { affinity: -0.02 });
  return {
    kind: 'conversation',
    topic: 'debt',
    summary: `${A} reminds ${B} about the ledger ${place}. ${B} asks for another week.`,
    importance: 0.55,
    activity: 'chatting',
    bubble: 'alert',
    label: 'what is owed',
    textA: `I reminded ${B} about the ledger ${place}. Another week, he says. I wrote it down.`,
    textB: `${A} reminded me about the ledger ${place}. I asked for another week. My face was hot.`,
    kindB: 'E',
    valA: -0.2,
    valB: -0.5,
    salA: 0.45,
    salB: 0.65,
    open: true,
    opinionA: 'late',
    opinionB: 'late',
  };
}

function tradeTalk(ctx: SimContext, a: VillagerState, b: VillagerState): Outcome | null {
  const { world, rng } = ctx;
  const shop = a.placeId ? SHOPS[a.placeId] : undefined;
  if (!shop || shop.owner !== b.id) return null;
  const item = rng.pick(shop.items);
  let price = rng.int(shop.price[0], shop.price[1]);
  const A = nameOf(a.id);
  const B = nameOf(b.id);
  const place = at(a.placeId);
  let summary: string;
  if (a.money >= price) {
    a.money -= price;
    b.money += price;
    summary = `${A} buys ${item} from ${B} (₹${price}) ${place}.`;
  } else {
    price = 0;
    summary = `${A} takes ${item} from ${B} ${place} and says “put it on the tab.”`;
  }
  if (shop.food) a.needs.hunger = clamp(a.needs.hunger + 0.15);
  nudge(world, a.id, b.id, { familiarity: 0.004, affinity: 0.006 });
  return {
    kind: 'trade',
    topic: 'trade',
    summary,
    importance: 0.12,
    activity: 'chatting',
    bubble: 'talk',
    label: 'the day’s business',
    textA: `I bought ${item} from ${B} ${place}. ${price ? 'Paid in full.' : 'On the tab again.'}`,
    textB: `${A} bought ${item} ${place}. ${price ? `₹${price} in the till.` : 'Another line in the tab.'}`,
    kindB: 'E',
    valA: 0.1,
    valB: 0.1,
    salA: 0.15,
    salB: 0.15,
    open: false,
    opinionA: 'bought',
    opinionB: 'bought',
  };
}

function argue(ctx: SimContext, a: VillagerState, b: VillagerState): Outcome {
  const { world, rng } = ctx;
  const A = nameOf(a.id);
  const B = nameOf(b.id);
  const place = at(a.placeId);
  const reason = rng.pick(QUARRELS);
  const loud = profileOf(a.id).personality.temper > 0.7 ? 'loudly' : 'icily';
  nudge(world, a.id, b.id, { affinity: -0.06, trust: -0.04, respect: -0.02 });
  nudge(world, b.id, a.id, { affinity: -0.06, trust: -0.04, respect: -0.02 });
  a.anger = clamp(a.anger + 0.28);
  b.anger = clamp(b.anger + 0.2);
  world.internal.argumentTicks.push(world.tick);
  world.internal.lastConfront[`quarrel:${[a.id, b.id].sort().join('|')}`] = world.tick;
  return {
    kind: 'argument',
    topic: 'argue',
    summary: `${A} and ${B} argue ${loud} about ${reason} ${place}.`,
    importance: 0.75,
    activity: 'arguing',
    bubble: 'alert',
    label: reason,
    textA: `${B} and I argued about ${reason} ${place}. I said more than I meant to.`,
    textB: `${A} argued with me about ${reason} ${place}. I will not forget the tone.`,
    kindB: 'E',
    valA: -0.5,
    valB: -0.5,
    salA: 0.7,
    salB: 0.7,
    open: true,
    opinionA: 'argued',
    opinionB: 'argued',
  };
}

function reconcile(ctx: SimContext, a: VillagerState, b: VillagerState): Outcome {
  const { world } = ctx;
  const A = nameOf(a.id);
  const B = nameOf(b.id);
  const place = at(a.placeId);
  nudge(world, a.id, b.id, { affinity: 0.09, trust: 0.05 });
  nudge(world, b.id, a.id, { affinity: 0.09, trust: 0.05 });
  a.anger = 0;
  b.anger = clamp(b.anger - 0.2);
  return {
    kind: 'reconciliation',
    topic: 'reconcile',
    summary: `${A} makes the first move ${place}. ${B} accepts. They share tea and say nothing about it.`,
    importance: 0.7,
    activity: 'chatting',
    bubble: 'talk',
    label: 'letting it go',
    textA: `I made the first move with ${B} ${place}. It cost me something. It was worth it.`,
    textB: `${A} made the first move ${place}. I accepted. We had tea.`,
    kindB: 'E',
    valA: 0.6,
    valB: 0.6,
    salA: 0.7,
    salB: 0.7,
    open: true,
    opinionA: 'reconciled',
    opinionB: 'reconciled',
  };
}

// ----------------------------------------------------------- selection

function bestIssue(world: MutableWorld, a: VillagerState, b: VillagerState): OpenIssue | null {
  const open = world.issues.filter((i) => !i.resolved && (i.stakeholderIds.includes(a.id) || i.stakeholderIds.includes(b.id)));
  if (open.length === 0) return null;
  return open.reduce((best, i) => (i.severity > best.severity ? i : best));
}

function pickAndResolve(ctx: SimContext, a: VillagerState, b: VillagerState, forced: 'confront' | 'issue' | 'repair' | 'visit' | null): Outcome {
  const { world, rng } = ctx;
  const pa = profileOf(a.id);
  const rel = relOf(world, a.id, b.id);
  const options: { weight: number; run: () => Outcome | null }[] = [];

  const grievance = world.rumors.find((r) => {
    const h = holderOf(r, a.id);
    return !!h && h.belief > 0.5 && r.subjectId === b.id && valenceOf(r) < -0.3;
  });
  const confrontKey = `${a.id}>${b.id}`;
  const confrontReady = world.tick - (world.internal.lastConfront[confrontKey] ?? -99999) > 1.5 * 1440;
  if (grievance && (forced === 'confront' || confrontReady)) {
    options.push({
      weight: forced === 'confront' ? 100 : 3 * (0.5 + pa.personality.temper),
      run: () => {
        world.internal.lastConfront[confrontKey] = world.tick;
        return confront(ctx, a, b, grievance);
      },
    });
  }

  const pumpOpen = world.issues.some((i) => i.id === 'pump' && !i.resolved);
  if (b.id === 'gopal' && a.id !== 'gopal') {
    const coolerWanted = a.id === 'savitri' && !world.internal.coolerDone;
    const pumpWanted = pumpOpen && world.issues.find((i) => i.id === 'pump')?.stakeholderIds.includes(a.id);
    if (coolerWanted || pumpWanted) {
      options.push({ weight: forced === 'repair' ? 100 : coolerWanted ? 2.5 : 2, run: () => repairTalk(ctx, a, b) });
    }
  }

  const issue = bestIssue(world, a, b);
  if (issue && (forced === 'issue' || (isOfficial(a.id) || isOfficial(b.id) || (issue.stakeholderIds.includes(a.id) && issue.stakeholderIds.includes(b.id))))) {
    options.push({ weight: forced === 'issue' ? 60 : 1.2 + issue.severity, run: () => issueTalk(ctx, a, b, issue) });
  }

  const rumor = chooseRumor(ctx, a.id, b.id);
  if (rumor) {
    options.push({ weight: Math.max(1, pa.personality.gossip * 3.2), run: () => rumorTalk(ctx, a, b, rumor, '') });
  }

  const debtKey = `debt:${a.id}>${b.id}`;
  if (a.id === 'chhotelal' && world.tick - (world.internal.lastConfront[debtKey] ?? -99999) > 3 * 1440) {
    options.push({ weight: 1.4, run: () => debtTalk(ctx, a, b) });
  }

  if (a.placeId && SHOPS[a.placeId]?.owner === b.id) {
    options.push({ weight: 2.6, run: () => tradeTalk(ctx, a, b) });
  }

  const quarrelWeight = pa.personality.temper * (0.1 + a.anger * 2 + Math.max(0, -rel.affinity) * 1.1);
  if (quarrelWeight > 0.2) options.push({ weight: quarrelWeight * 4, run: () => argue(ctx, a, b) });

  const quarrelAge = world.tick - (world.internal.lastConfront[`quarrel:${[a.id, b.id].sort().join('|')}`] ?? -99999);
  if (rel.affinity < 0.2 && quarrelAge > 90 && quarrelAge < 4 * 1440 && a.anger < 0.25 && b.anger < 0.3) {
    options.push({ weight: 1.6 * pa.personality.generosity, run: () => reconcile(ctx, a, b) });
  }

  options.push({ weight: 2 * (0.4 + rel.familiarity), run: () => smalltalk(ctx, a, b) });

  const total = options.reduce((s, o) => s + o.weight, 0);
  let roll = rng.next() * total;
  for (const option of options) {
    roll -= option.weight;
    if (roll <= 0) {
      const result = option.run();
      if (result) return result;
      break;
    }
  }
  return smalltalk(ctx, a, b);
}

// -------------------------------------------------------------- resolve

function resolve(ctx: SimContext, a: VillagerState, b: VillagerState, forced: 'confront' | 'issue' | 'repair' | 'visit' | null): void {
  const { world, rng } = ctx;
  const out = pickAndResolve(ctx, a, b, forced);
  const event = ctx.emit(out.kind, out.summary, {
    placeId: a.placeId,
    participantIds: [a.id, b.id],
    importance: out.importance,
    data: { topic: out.topic, ...(out.rumorId ? { rumorId: out.rumorId } : {}) },
  });

  remember(world, {
    villagerId: a.id,
    kind: out.topic === 'repair' ? 'E' : 'E',
    eventId: event.id,
    valence: out.valA,
    salience: out.salA,
    subjectIds: [b.id, ...(out.subjects ?? [])],
    rumorId: out.rumorId ?? null,
    placeId: a.placeId,
    text: out.textA,
  });
  remember(world, {
    villagerId: b.id,
    kind: out.kindB,
    eventId: event.id,
    valence: out.valB,
    salience: out.salB,
    subjectIds: [a.id, ...(out.subjects ?? [])],
    sourceId: out.kindB === 'R' ? a.id : null,
    rumorId: out.rumorId ?? null,
    placeId: a.placeId,
    text: out.textB,
  });
  const placeName = a.placeId ? requirePlace(a.placeId).name : 'the lane';
  if (out.opinionA) setOpinion(world, a.id, b.id, out.opinionA, { place: placeName, topic: out.label });
  if (out.opinionB) setOpinion(world, b.id, a.id, out.opinionB, { place: placeName, topic: out.label });
  if (out.topic === 'rumor' && out.opinionB && out.subjects?.[0] && out.subjects[0] !== a.id) {
    setOpinion(world, b.id, out.subjects[0], out.opinionB, { place: placeName });
  }

  // Both settle into the conversation for a while.
  const ticks = rng.int(20, 50);
  for (const [self, other] of [[a, b], [b, a]] as const) {
    self.talkTicks = ticks;
    self.talkingWith = other.id;
    self.activity = out.activity;
    self.bubble = out.bubble;
    self.doing = `Talking with ${nameOf(other.id)} about ${out.label}`;
    self.lastTalkTick = world.tick + ticks;
    self.path = [];
    if (self.errand && (self.errand.targetId === other.id || self.errand.reason === 'confront' || self.errand.reason === 'issue')) self.errand = null;
  }
  a.facing = b.position.x >= a.position.x ? 1 : -1;
  b.facing = (a.facing * -1) as 1 | -1;
  const gap = Math.hypot(a.position.x - b.position.x, a.position.y - b.position.y);
  if (gap > 18) b.path = [{ x: a.position.x + a.facing * 15, y: a.position.y + 2 }];

  // Witnesses and eavesdroppers.
  for (const w of world.villagers) {
    if (w.id === a.id || w.id === b.id || w.placeId !== a.placeId || w.activity === 'sleeping') continue;
    const wp = profileOf(w.id);
    const aware = out.open || (wp.personality.gossip > 0.7 && rng.chance(0.3 * wp.personality.gossip));
    if (!aware) continue;
    const verb = out.kind === 'argument' ? 'argue' : out.kind === 'reconciliation' ? 'make up' : 'speak quietly';
    remember(world, {
      villagerId: w.id,
      kind: 'W',
      eventId: event.id,
      valence: out.kind === 'reconciliation' ? 0.3 : -0.2,
      salience: 0.45,
      subjectIds: [a.id, b.id],
      placeId: a.placeId,
      text: `I saw ${nameOf(a.id)} and ${nameOf(b.id)} ${verb} ${at(a.placeId)}.`,
    });
    const pairKey = [a.id, b.id].sort().join('|');
    const gate = world.internal.rumorSpawnDay[pairKey] ?? -99;
    if ((out.kind === 'argument' || out.topic === 'debt') && world.day - gate >= 2 && rng.chance(wp.personality.gossip * 0.55)) {
      world.internal.rumorSpawnDay[pairKey] = world.day;
      const A = nameOf(a.id);
      const B = nameOf(b.id);
      const where = at(a.placeId);
      if (out.topic === 'debt') {
        spawnRumor(ctx, {
          subjectId: b.id,
          originId: w.id,
          title: `${B} and the ledger`,
          ladder: [`${B} is behind on what is owed to ${A}.`, `${B} cannot pay what is owed to ${A}.`, `${B} is about to lose everything to ${A}.`],
          valence: -0.4,
          eventId: event.id,
          placeId: a.placeId,
        });
      } else {
        spawnRumor(ctx, {
          subjectId: a.id,
          originId: w.id,
          title: `${A} and ${B}`,
          ladder: [`${A} and ${B} had words ${where}.`, `${A} and ${B} are not on speaking terms.`, `${A} and ${B} have fallen out for good.`],
          valence: -0.2,
          eventId: event.id,
          placeId: a.placeId,
        });
      }
    }
  }
}

// ------------------------------------------------------------------ tick

export function tickConversations(ctx: SimContext): void {
  const { world, rng } = ctx;

  for (const v of world.villagers) {
    if (v.talkTicks > 0) {
      v.talkTicks -= 1;
      if (v.talkTicks === 0) {
        v.talkingWith = null;
        v.bubble = null;
        v.activity = 'idle';
      }
    }
  }

  // Villagers who set out to find someone talk the moment they meet.
  for (const a of world.villagers) {
    const errand = a.errand;
    if (!errand || !errand.targetId || !isFree(a, world.tick, false)) continue;
    const b = stateOf(world, errand.targetId);
    if (b.placeId !== a.placeId || !isFree(b, world.tick, false)) continue;
    const reason = errand.reason === 'confront' || errand.reason === 'issue' || errand.reason === 'repair' ? errand.reason : 'visit';
    resolve(ctx, a, b, reason);
  }

  const byPlace = new Map<PlaceId, VillagerState[]>();
  for (const v of world.villagers) {
    if (!isFree(v, world.tick, true)) continue;
    const list = byPlace.get(v.placeId as PlaceId) ?? [];
    list.push(v);
    byPlace.set(v.placeId as PlaceId, list);
  }
  for (const people of byPlace.values()) {
    if (people.length < 2 || !rng.chance(0.1)) continue;
    const initiatorWeights = people.map((p) => {
      const base = 0.3 + profileOf(p.id).personality.gossip + (1 - p.needs.social) * 1.2;
      return p.activity === 'working' ? base * 0.45 : base;
    });
    const total = initiatorWeights.reduce((s, w) => s + w, 0);
    let roll = rng.next() * total;
    let ai = 0;
    for (let i = 0; i < people.length; i += 1) {
      roll -= initiatorWeights[i] as number;
      if (roll <= 0) {
        ai = i;
        break;
      }
    }
    const a = people[ai] as VillagerState;
    const others = people.filter((p) => p !== a);
    const partnerWeights = others.map((o) => {
      const rel = relOf(world, a.id, o.id);
      return rel.familiarity * (0.5 + (rel.affinity + 1) / 2) * (o.activity === 'working' ? 0.6 : 1);
    });
    const sum = partnerWeights.reduce((s, w) => s + w, 0);
    let r2 = rng.next() * sum;
    let bi = 0;
    for (let i = 0; i < others.length; i += 1) {
      r2 -= partnerWeights[i] as number;
      if (r2 <= 0) {
        bi = i;
        break;
      }
    }
    resolve(ctx, a, others[bi] as VillagerState, null);
  }
}
