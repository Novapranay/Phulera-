import type { VillagerId } from '../contracts/index.ts';

/**
 * Who plays which part in the village's stories. The simulation reads these
 * instead of hard-coding names, so the cast can change without touching the engine.
 * Snapshot: the early-series setup, where Manju Devi is the elected Pradhan and
 * Brij Bhushan is the Pradhan-pati behind her.
 */
export const HEAD: VillagerId = 'manju_devi';
export const PRADHAN_PATI: VillagerId = 'brij_bhushan';
export const SECRETARY: VillagerId = 'abhishek';
/** The office assistant who gets the practical jobs done: pump, taps, errands. */
export const FIXER: VillagerId = 'vikas';
export const CHALLENGER: VillagerId = 'bhushan';
export const MLA: VillagerId = 'mla_chandrakishore';

/** People the village goes to with a complaint. */
export const OFFICIALS: readonly VillagerId[] = [HEAD, SECRETARY];
/** People who know where the ₹35,000 went, and who will dodge the question. */
export const SECRET_KEEPERS: readonly VillagerId[] = [HEAD, PRADHAN_PATI];
/** The elder who thanks everyone for the school wall without knowing who paid. */
export const WALL_THANKER: VillagerId = 'prahlad';
/** The household voice who keeps asking about the leaking tap at home. */
export const HOME_FIX_ASKER: VillagerId = 'khushboo';
/** Where that tap is, and what it is called in conversation. */
export const HOME_FIX_PLACE = 'vikas-house';
export const HOME_FIX_JOB = 'the leaking tap at home';
/** The quiet one who sees who went where, and writes it down. */
export const WATCHER: VillagerId = 'madhav';
/** Takes whatever rumour he hears at face value. */
export const CREDULOUS: VillagerId = 'binod';

export const isOfficial = (id: VillagerId): boolean => OFFICIALS.includes(id);
export const isSecretKeeper = (id: VillagerId): boolean => SECRET_KEEPERS.includes(id);
