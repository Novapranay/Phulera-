import { VILLAGERS } from '../data/villagers.ts';
import { requirePlace } from '../data/places.ts';

export const clamp = (value: number, lo = 0, hi = 1): number => Math.min(hi, Math.max(lo, value));

/** Small deterministic integer hash. Used where we need a stable "random" without touching the Rng. */
export function hash32(...parts: readonly (number | string)[]): number {
  let h = 2166136261;
  for (const part of parts) {
    const text = String(part);
    for (let i = 0; i < text.length; i += 1) {
      h ^= text.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    h ^= 0x9e3779b9;
    h = Math.imul(h, 2246822519);
  }
  h ^= h >>> 15;
  return h >>> 0;
}

/** What Phulera calls each person: Sachiv Ji, Pradhan Ji, Banrakas, Vidhayak Ji. */
const FIRST_NAMES = new Map(VILLAGERS.map((v) => [v.id, v.nickname]));

export function nameOf(id: string): string {
  return FIRST_NAMES.get(id) ?? id;
}

export function possessive(id: string): string {
  return `${nameOf(id)}’s`;
}

/** Lowercase the first letter. For splicing a sentence into another. */
const FIRST_NAME_SET = new Set(VILLAGERS.flatMap((v) => [v.name.split(' ')[0] as string, v.nickname.split(' ')[0] as string]));
const PROPER_STARTS = new Set(['I', 'Phulera', 'Sachiv', 'Pradhan', 'Vidhayak', 'Banrakas', 'Panchayat', 'Gram', 'Madam', 'Block', 'Bhabhi']);

/** Lower-case the first letter so a sentence can follow a colon, but never a name or "I". */
export function lowerFirst(text: string): string {
  const first = text.split(/[\s,’']/)[0] ?? '';
  if (PROPER_STARTS.has(first) || FIRST_NAME_SET.has(first)) return text;
  return text.charAt(0).toLowerCase() + text.slice(1);
}

export function stripEndPunctuation(text: string): string {
  return text.replace(/[.!?]+$/, '');
}

/** "at the Chai Tapri", "at Prahlad’s House" */
export function atPlace(placeId: string | null): string {
  if (!placeId) return 'on the road';
  const name = requirePlace(placeId).name;
  return /['’]s/.test(name) ? `at ${name}` : `at the ${name}`;
}
