import type { SerializedSimulation, SimulationEngine } from '../contracts/index.ts';

export const SAVE_KEY = 'phulera:save:v1';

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
    if (data.version !== 1 || typeof data.seed !== 'number' || !data.world) return null;
    return data as SerializedSimulation;
  } catch {
    return null;
  }
}

export function clearSave(storage: KeyValueStorage): void {
  storage.removeItem(SAVE_KEY);
}
