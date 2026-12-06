import type { OpenIssue, VillagerState } from '../contracts/index.ts';
import { MINUTES_PER_DAY } from './clock.ts';
import { clamp, nameOf } from './util.ts';
import { isRaining } from './weather.ts';
import { nudge, relOf, remember, stateOf, type MutableWorld, type SimContext } from './world.ts';

const PUMP_WORK_NEEDED = 90;
const COOLER_WORK_NEEDED = 60;
const UC_PER_WORKING_MINUTE = 0.00012;

function issue(world: MutableWorld, id: OpenIssue['id']): OpenIssue {
  const found = world.issues.find((i) => i.id === id);
  if (!found) throw new Error(`Unknown issue ${id}`);
  return found;
}

function praise(ctx: SimContext, doerId: string, event: string, text: (name: string) => string): void {
  const { world } = ctx;
  const target = world.issues.find((i) => i.id === 'pump');
  for (const id of target?.stakeholderIds ?? []) {
    if (id === doerId) continue;
    nudge(world, id, doerId, { affinity: 0.05, trust: 0.04, respect: 0.03 });
    remember(world, {
      villagerId: id,
      kind: 'W',
      eventId: event,
      valence: 0.6,
      salience: 0.7,
      subjectIds: [doerId],
      placeId: 'pani-chowk',
      text: text(nameOf(doerId)),
    });
  }
}

/** Runs every tick. Cheap checks only. */
export function tickIssues(ctx: SimContext): void {
  const { world } = ctx;
  const raghav = stateOf(world, 'raghav');
  const gopal = stateOf(world, 'gopal');

  // The certificate moves while Raghav is actually working at the Bhavan.
  const uc = issue(world, 'uc');
  if (!uc.resolved && raghav.placeId === 'panchayat-bhavan' && raghav.activity === 'working' && raghav.talkTicks === 0) {
    uc.progress = clamp(uc.progress + UC_PER_WORKING_MINUTE);
    if (uc.progress >= 1) {
      uc.resolved = true;
      uc.text = 'Raghav filed the Utilization Certificate before the deadline.';
      ctx.emit('issue', 'Raghav files the water-fund Utilization Certificate before the deadline. The Bhavan exhales.', {
        placeId: 'panchayat-bhavan',
        participantIds: ['raghav'],
        importance: 0.85,
      });
    }
  }

  // Rain refills the tank.
  const tank = issue(world, 'pipeline');
  if (isRaining(world.weather)) {
    world.internal.rainTicks += world.weather.kind === 'rain' ? 2 : 1;
    if (!tank.resolved) tank.progress = clamp(world.internal.rainTicks / 300);
    if (!tank.resolved && world.internal.rainTicks >= 300) {
      tank.resolved = true;
      tank.text = 'The monsoon refilled the tank. For now, nobody is arguing about water.';
      ctx.emit('issue', 'The overhead tank is filling at last. Pani Chowk cheers, quietly, in case it changes its mind.', {
        placeId: 'pani-chowk',
        importance: 0.85,
      });
      for (const id of tank.stakeholderIds) stateOf(world, id).worry = clamp(stateOf(world, id).worry - 0.15);
    }
  }

  // Gopal on a repair job.
  const job = gopal.errand;
  if (job?.reason === 'repair' && gopal.placeId === job.placeId && gopal.talkTicks === 0) {
    if (job.label.includes('hand pump')) {
      world.internal.pumpWork += 1;
      const pump = issue(world, 'pump');
      pump.progress = clamp(world.internal.pumpWork / PUMP_WORK_NEEDED);
      if (!pump.resolved && world.internal.pumpWork >= PUMP_WORK_NEEDED) {
        pump.resolved = true;
        pump.text = 'Gopal mended the hand pump. It works. Nobody can quite believe it.';
        gopal.errand = null;
        gopal.worry = clamp(gopal.worry - 0.2);
        const e = ctx.emit('issue', 'Gopal finally mends the hand pump at Pani Chowk. People stand and watch it work, just to be sure.', {
          placeId: 'pani-chowk',
          participantIds: ['gopal'],
          importance: 0.9,
        });
        remember(world, {
          villagerId: 'gopal',
          kind: 'E',
          eventId: e.id,
          valence: 0.8,
          salience: 0.85,
          subjectIds: [],
          placeId: 'pani-chowk',
          text: 'I fixed the hand pump. Today, not tomorrow. It felt strange and good.',
        });
        praise(ctx, 'gopal', e.id, (n) => `${n} finally fixed the hand pump at Pani Chowk. I did not think I would see the day.`);
      }
    } else if (job.label.includes('cooler')) {
      world.internal.coolerWork += 1;
      if (!world.internal.coolerDone && world.internal.coolerWork >= COOLER_WORK_NEEDED) {
        world.internal.coolerDone = true;
        gopal.errand = null;
        gopal.worry = clamp(gopal.worry - 0.1);
        const savitri = stateOf(world, 'savitri');
        savitri.anger = 0;
        nudge(world, 'savitri', 'gopal', { affinity: 0.1, trust: 0.08 });
        const e = ctx.emit('issue', 'Gopal fixes Savitri’s cooler. She checks it twice, then nods once.', {
          placeId: 'dairy',
          participantIds: ['gopal', 'savitri'],
          importance: 0.8,
        });
        remember(world, {
          villagerId: 'savitri',
          kind: 'E',
          eventId: e.id,
          valence: 0.6,
          salience: 0.8,
          subjectIds: ['gopal'],
          placeId: 'dairy',
          text: 'Gopal fixed the cooler himself, with no excuse attached. I may owe him an apology for the tone.',
        });
        remember(world, {
          villagerId: 'gopal',
          kind: 'E',
          eventId: e.id,
          valence: 0.6,
          salience: 0.8,
          subjectIds: ['savitri'],
          placeId: 'dairy',
          text: 'I kept my promise to Savitri Madam, late but whole. She nodded once. That is high praise from her.',
        });
      }
    }
  }
}

/** Runs every 30 minutes: wording, severity, worry and the village pulse. */
export function refreshIssues(ctx: SimContext): void {
  const { world } = ctx;
  const day = world.day;
  const ex = world.internal.exposure;

  const pump = issue(world, 'pump');
  if (!pump.resolved) {
    const days = 8 + day - 1;
    pump.severity = clamp(0.5 + 0.02 * day + world.internal.pumpPressure * 0.2, 0, 0.95);
    pump.text = `The hand pump at Pani Chowk lost its handle ${days} days ago. ${
      world.internal.pumpPressure > 0.6
        ? 'Everyone has asked Gopal. Gopal has said tomorrow.'
        : 'Gopal said he would fix it tomorrow.'
    }`;
  }

  const tank = issue(world, 'pipeline');
  if (!tank.resolved) {
    tank.severity = clamp(0.72 - world.internal.rainTicks / 500, 0.15, 0.9);
    tank.text =
      world.internal.rainTicks > 0
        ? 'It has started to rain, but the tank needs a few more good showers before anyone relaxes.'
        : `The overhead tank has been dry for ${19 + day - 1} days and the monsoon is late.`;
  }

  const uc = issue(world, 'uc');
  if (!uc.resolved) {
    const left = 22 - day;
    uc.severity = left < 0 ? 1 : clamp(0.45 + (day / 22) * 0.45);
    uc.text =
      left < 0
        ? 'The Utilization Certificate is overdue. The Block office has started asking questions.'
        : `The Utilization Certificate for the water fund is due on Day 22 (${left} day${left === 1 ? '' : 's'} left). ${
            uc.progress < 0.5 ? 'The numbers do not add up yet.' : 'Raghav is nearly through the figures.'
          }`;
  }

  const wall = issue(world, 'wall');
  wall.severity = clamp(0.3 + ex * 0.5);
  wall.text =
    ex < 0.4
      ? 'The school wall stands three feet high. Nobody has asked where the cement came from.'
      : ex < 0.7
        ? 'People are starting to wonder who paid for the school wall.'
        : 'The whole village is asking where the wall money came from.';

  // Worry follows the issues each villager has a stake in.
  for (const v of world.villagers) {
    let target = 0.12;
    for (const i of world.issues) if (!i.resolved && i.stakeholderIds.includes(v.id)) target += i.severity * 0.2;
    if (v.id === 'kamla') target += 0.45 * ex;
    if (v.id === 'raghav') target += 0.3 * ex;
    if (v.id === 'gopal' && !pump.resolved) target += world.internal.pumpPressure * 0.3;
    if (v.id === 'bhola') target += 0.15;
    v.worry = clamp(v.worry + (clamp(target) - v.worry) * 0.2);
  }

  // Village pulse.
  let progress = 0;
  for (const i of world.issues) progress += i.resolved ? 1 : i.progress;
  progress /= world.issues.length;
  let trust = 0;
  let affinity = 0;
  for (const r of world.relationships) {
    trust += r.trust;
    affinity += (r.affinity + 1) / 2;
  }
  trust /= world.relationships.length;
  affinity /= world.relationships.length;
  const recent = world.internal.argumentTicks.filter((t) => world.tick - t < 2 * MINUTES_PER_DAY).length;
  world.internal.argumentTicks = world.internal.argumentTicks.filter((t) => world.tick - t < 3 * MINUTES_PER_DAY);
  const harmony = clamp(affinity + 0.1 - 0.05 * recent);
  const p = world.pulse;
  p.progress = clamp(p.progress + (progress - p.progress) * 0.4);
  p.trust = clamp(p.trust + (trust - p.trust) * 0.4);
  p.harmony = clamp(p.harmony + (harmony - p.harmony) * 0.4);
}

export function villagerById(world: MutableWorld, id: string): VillagerState {
  return stateOf(world, id);
}

export { relOf };
