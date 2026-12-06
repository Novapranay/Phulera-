import type { Weather, WeatherKind } from '../contracts/index.ts';
import { MONSOON_DAY } from './clock.ts';
import { hash32 } from './util.ts';

/** Is it raining at this moment? Deterministic from seed and time. Day 12 begins with a light shower. */
function rainAt(seed: number, day: number, minuteOfDay: number): 'none' | 'light' | 'heavy' {
  if (day < MONSOON_DAY) return 'none';
  if (day === MONSOON_DAY) {
    // The first drops arrive after midnight and fade before sunrise.
    return minuteOfDay >= 30 && minuteOfDay < 330 ? 'light' : 'none';
  }
  const roll = hash32(seed, 'rain', day) % 100;
  if (roll < 35) return 'none';
  const start = hash32(seed, 'rain-start', day) % 900;
  const length = 120 + (hash32(seed, 'rain-len', day) % 240);
  if (minuteOfDay < start || minuteOfDay >= start + length) return 'none';
  return roll > 78 ? 'heavy' : 'light';
}

export function weatherAt(seed: number, day: number, minuteOfDay: number): Weather {
  const rain = rainAt(seed, day, minuteOfDay);
  const hour = minuteOfDay / 60;
  // Temperature peaks around 15:00 and bottoms out near 05:00.
  const curve = Math.sin(((hour - 9) / 24) * Math.PI * 2);
  const monsoon = day >= MONSOON_DAY;
  const base = monsoon ? 28 : 34;
  const swing = monsoon ? 4 : 7;
  let temp = base + swing * curve + (hash32(seed, 'temp', day) % 3) - 1;
  if (rain !== 'none') temp -= 3;
  let kind: WeatherKind;
  if (rain === 'heavy') kind = 'rain';
  else if (rain === 'light') kind = 'light-rain';
  else if (monsoon) kind = 'cloudy';
  else kind = temp >= 38 ? 'hot' : 'clear';
  return { kind, tempC: Math.round(temp) };
}

export function isRaining(weather: Weather): boolean {
  return weather.kind === 'light-rain' || weather.kind === 'rain';
}

export const WEATHER_NAMES: Record<WeatherKind, string> = {
  clear: 'Clear',
  cloudy: 'Cloudy',
  'light-rain': 'Light Rain',
  rain: 'Heavy Rain',
  hot: 'Hot',
};
