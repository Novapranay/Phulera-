import { VILLAGERS } from '../../data/villagers.ts';

/** What the village calls each person, by id, for UI text. Matches the simulation's wording. */
export function nameLookup(): (id: string) => string {
  const map = new Map(VILLAGERS.map((v) => [v.id, v.nickname]));
  return (id) => map.get(id) ?? id;
}
