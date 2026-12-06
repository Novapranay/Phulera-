import type { Relationship, VillagerId } from '../contracts/index.ts';

/**
 * Starting feelings. Anything not listed starts at a neutral stranger-ish baseline.
 * Directional: `[from, to, affinity, trust, respect]`.
 */
const SEEDED: ReadonlyArray<readonly [VillagerId, VillagerId, number, number, number]> = [
  // Old political rivalry
  ['ramdhari', 'jagdish', -0.6, 0.1, 0.3],
  ['jagdish', 'ramdhari', -0.7, 0.05, 0.2],
  // The Pradhan's household
  ['ramdhari', 'kamla', 0.5, 0.8, 0.7],
  ['kamla', 'ramdhari', 0.2, 0.5, 0.3],
  // The sarcastic outsider and the people stuck with him
  ['aarav', 'ramdhari', -0.1, 0.3, 0.3],
  ['ramdhari', 'aarav', 0.0, 0.3, 0.4],
  ['aarav', 'guddu', 0.4, 0.6, 0.4],
  ['guddu', 'aarav', 0.8, 0.9, 0.9],
  ['aarav', 'hariprasad', 0.3, 0.7, 0.6],
  ['hariprasad', 'aarav', 0.2, 0.6, 0.6],
  // Gossip circuit
  ['kamla', 'shanti', 0.1, 0.3, 0.4],
  ['shanti', 'kamla', -0.2, 0.2, 0.3],
  ['chaman', 'shanti', 0.4, 0.5, 0.5],
  ['shanti', 'chaman', 0.3, 0.4, 0.4],
  // Money
  ['murari', 'jagdish', -0.2, 0.3, 0.3],
  ['jagdish', 'murari', -0.5, 0.2, 0.2],
  ['chaman', 'murari', -0.3, 0.3, 0.3],
  // Kids and caretakers
  ['rukmini', 'chhotu', 0.6, 0.6, 0.5],
  ['chhotu', 'rukmini', 0.5, 0.6, 0.8],
  ['hariprasad', 'chhotu', -0.2, 0.2, 0.4],
  ['chhotu', 'hariprasad', -0.4, 0.2, 0.5],
  // Water, the eternal problem
  ['lallan', 'ramdhari', -0.1, 0.3, 0.2],
  ['ramdhari', 'lallan', -0.3, 0.2, 0.2],
  ['shanti', 'lallan', -0.5, 0.2, 0.2],
];

/**
 * One directional relationship for every ordered pair of distinct villagers.
 * Unlisted pairs start at a mild neutral baseline.
 */
export function createInitialRelationships(ids: readonly VillagerId[]): Relationship[] {
  const seeded = new Map<string, readonly [number, number, number]>();
  for (const [from, to, affinity, trust, respect] of SEEDED) {
    seeded.set(`${from}>${to}`, [affinity, trust, respect]);
  }
  const result: Relationship[] = [];
  for (const fromId of ids) {
    for (const toId of ids) {
      if (fromId === toId) continue;
      const [affinity, trust, respect] = seeded.get(`${fromId}>${toId}`) ?? [0.05, 0.4, 0.4];
      result.push({ fromId, toId, affinity, trust, respect, opinion: '' });
    }
  }
  return result;
}
