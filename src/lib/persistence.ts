import type { SerializedSimulation, SimulationEngine } from '../contracts/index.ts';
import { VILLAGERS } from '../data/villagers.ts';

export const SAVE_KEY = 'phulera:save:v2';

/** The slice of the Storage API we use, so tests can pass a fake. */
export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export function saveSimulation(storage: KeyValueStorage, engine: SimulationEngine): void {
  try {
    storage.setItem(SAVE_KEY, JSON.stringify(engine.serialize()));
  } catch {
    // Storage may be full or blocked. Losing an autosave must never crash the village.
  }
}

/** Returns the saved simulation, or null if there is none or it is unusable. */
export function loadSimulation(storage: KeyValueStorage): SerializedSimulation | null {
  try {
    const raw = storage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return null;
    const data = parsed as Partial<SerializedSimulation>;
    if (data.version !== 2 || typeof data.seed !== 'number' || !data.world) return null;
    // A save from an earlier cast cannot be resumed: start a fresh village instead of crashing.
    const saved = (data.world as unknown as { villagers?: { id?: unknown }[] }).villagers ?? [];
    const cast = new Set(VILLAGERS.map((v) => v.id));
    if (saved.length !== cast.size || saved.some((v) => typeof v.id !== 'string' || !cast.has(v.id))) return null;
    return data as SerializedSimulation;
  } catch {
    return null;
  }
}

export function clearSave(storage: KeyValueStorage): void {
  storage.removeItem(SAVE_KEY);
}
