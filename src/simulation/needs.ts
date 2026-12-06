import type { VillagerProfile, VillagerState } from '../contracts/index.ts';
import { getPlace } from '../data/places.ts';
import { deriveFeeling, type MutableWorld } from './world.ts';
import { clamp } from './util.ts';

const OUTDOOR = new Set(['square', 'water-tank', 'field', 'bus-stop']);

/** One minute of needs. Rates follow docs/game-design/DAILY_LIFE.md section 1. */
export function tickNeeds(world: MutableWorld, v: VillagerState, profile: VillagerProfile): void {
  const n = v.needs;
  const asleep = v.activity === 'sleeping';
  const perMinute = 1 / 60;
  const kind = v.placeId ? getPlace(v.placeId)?.kind : undefined;
  const outdoors = v.placeId === null || (kind !== undefined && OUTDOOR.has(kind));
  const hot = world.weather.tempC >= 37;
  const raining = world.weather.kind === 'rain' || world.weather.kind === 'light-rain';

  n.hunger -= (asleep ? 0.02 : 0.07) * perMinute;
  n.energy -= asleep ? -0.12 * perMinute : 0.05 * perMinute;
  n.social -= asleep ? 0 : 0.04 * (0.6 + profile.personality.gossip) * perMinute;
  if (v.activity === 'working') n.purpose += 0.02 * perMinute;
  else if (!asleep) n.purpose -= 0.03 * perMinute;
  n.comfort += (outdoors ? -(hot ? 0.07 : 0.01) - (raining ? 0.04 : 0) : 0.02) * perMinute;

  if (v.activity === 'eating') n.hunger += 0.014;
  if (v.activity === 'chatting' || v.activity === 'gossiping') n.social += 0.012;
  if (v.activity === 'arguing') n.social += 0.004;
  if (v.activity === 'idle' && !outdoors) n.comfort += 0.004;

  n.hunger = clamp(n.hunger);
  n.energy = clamp(n.energy);
  n.social = clamp(n.social);
  n.purpose = clamp(n.purpose);
  n.comfort = clamp(n.comfort);

  v.anger = clamp(v.anger - 0.0007);
  const average = (n.hunger + n.energy + n.social + n.purpose + n.comfort) / 5;
  const target = clamp(0.12 + 0.68 * average + 0.12 * (1 - v.anger) + 0.08 * (1 - v.worry));
  v.mood = clamp(v.mood + (target - v.mood) * 0.04);
  v.feeling = deriveFeeling(v);
}
