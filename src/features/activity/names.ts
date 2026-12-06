import { VILLAGERS } from '../../data/villagers.ts';

/** First name by id, for UI text. */
export function nameLookup(): (id: string) => string {
  const map = new Map(VILLAGERS.map((v) => [v.id, v.name.split(' ')[0] as string]));
  return (id) => map.get(id) ?? id;
}
