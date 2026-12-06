import type { Relationship, VillagerId } from '../contracts/index.ts';

/**
 * Starting relationships, from docs/game-design/CHARACTER_RELATIONSHIP_MATRIX.md.
 * Scores follow the context pack's -2..+2 scale: row feels about column.
 * Order: Abhishek, Brij Bhushan, Manju Devi, Vikas, Prahlad, Rinki, Bhushan, Kranti Devi,
 * Binod, MLA Chandrakishore, Madhav, Khushboo. The diagonal is ignored.
 */
export const COHORT: readonly VillagerId[] = [
  'abhishek', 'brij_bhushan', 'manju_devi', 'vikas', 'prahlad', 'rinki',
  'bhushan', 'kranti_devi', 'binod', 'mla_chandrakishore', 'madhav', 'khushboo',
];

const SCORE: readonly (readonly number[])[] = [
  /* abhishek  */ [0, 1, 1, 2, 2, 2, -2, -1, -1, -1, -1, 1],
  /* brij      */ [1, 0, 2, 1, 2, 2, -2, -1, -1, -1, -1, 1],
  /* manju     */ [1, 2, 0, 1, 2, 2, -2, -1, -1, -1, -1, 1],
  /* vikas     */ [2, 1, 1, 0, 2, 1, -1, -1, -1, 0, -1, 2],
  /* prahlad   */ [2, 2, 2, 2, 0, 1, -1, -1, 0, -1, 0, 1],
  /* rinki     */ [2, 2, 2, 1, 1, 0, -1, -1, 0, 0, 0, 1],
  /* bhushan   */ [-2, -2, -2, -1, -1, 0, 0, 2, 2, 1, 1, 0],
  /* kranti    */ [-1, -1, -1, -1, -1, 0, 2, 0, 1, 1, 1, 0],
  /* binod     */ [-1, -1, -1, -1, 0, 0, 2, 1, 0, 0, 1, 0],
  /* mla       */ [0, -1, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0],
  /* madhav    */ [-1, -1, -1, -1, 0, 0, 1, 1, 1, 0, 0, 0],
  /* khushboo  */ [1, 1, 1, 2, 1, 1, 0, 0, 0, 0, 0, 0],
];

const clamp01 = (n: number): number => Math.min(1, Math.max(0, n));

/** Who is bound to whom by blood, marriage or daily work. Symmetric familiarity, 0..1. */
const FAMILIES: readonly (readonly VillagerId[])[] = [
  ['brij_bhushan', 'manju_devi', 'rinki'],
  ['vikas', 'khushboo'],
  ['bhushan', 'kranti_devi'],
];
const CIRCLES: readonly { ids: readonly VillagerId[]; value: number }[] = [
  { ids: ['abhishek', 'vikas', 'prahlad'], value: 0.88 },
  { ids: ['bhushan', 'kranti_devi', 'binod', 'madhav'], value: 0.8 },
  { ids: ['prahlad', 'brij_bhushan', 'manju_devi'], value: 0.9 },
  { ids: ['abhishek', 'rinki'], value: 0.75 },
  { ids: ['abhishek', 'brij_bhushan', 'manju_devi'], value: 0.7 },
  { ids: ['khushboo', 'abhishek', 'prahlad'], value: 0.7 },
  { ids: ['khushboo', 'brij_bhushan', 'manju_devi', 'rinki'], value: 0.7 },
  { ids: ['mla_chandrakishore', 'bhushan', 'kranti_devi'], value: 0.5 },
];

function familiarity(a: VillagerId, b: VillagerId): number {
  if (FAMILIES.some((f) => f.includes(a) && f.includes(b))) return a === 'vikas' || a === 'khushboo' || a === 'bhushan' || a === 'kranti_devi' ? 0.98 : 0.95;
  let best = 0.55;
  for (const c of CIRCLES) if (c.ids.includes(a) && c.ids.includes(b)) best = Math.max(best, c.value);
  // The MLA lives outside the village routine, so he knows almost nobody well.
  if ((a === 'mla_chandrakishore' || b === 'mla_chandrakishore') && best === 0.55) best = 0.3;
  if (a === 'madhav' || b === 'madhav') best = Math.max(best, 0.6);
  return best;
}

/** Opening opinions, "from-to", in the speaker's own words. Pairs without one get a fallback line. */
const SEED_OPINIONS: Readonly<Record<string, string>> = {
  'abhishek-vikas': 'My friend, my fixer, and the only person who laughs at the right moment.',
  'vikas-abhishek': 'Sachiv ji pretends he does not care. He cares about everything.',
  'abhishek-prahlad': 'He listens longer than anyone and says less than he knows.',
  'prahlad-abhishek': 'A good boy with one foot already on the bus.',
  'abhishek-rinki': 'She notices what I miss. I have started noticing her noticing.',
  'rinki-abhishek': 'He thinks before he speaks, which makes the wait worth it.',
  'abhishek-bhushan': 'Every complaint is a speech and every speech has an audience.',
  'bhushan-abhishek': 'The Sachiv. Hides behind rules and a clean shirt.',
  'abhishek-madhav': 'Always near the door when something is being said.',
  'madhav-abhishek': 'The one man in Phulera whose routine I cannot quite read.',
  'brij_bhushan-bhushan': 'Loud first, right later, and never both at once.',
  'bhushan-brij_bhushan': 'Has sat in the big chair so long he thinks it grew there.',
  'manju_devi-kranti_devi': 'Sharp, proud, and watching my chair.',
  'kranti_devi-manju_devi': 'She has the chair. She does not yet have the room.',
  'brij_bhushan-manju_devi': 'She has more spine than I am allowed to say in public.',
  'manju_devi-brij_bhushan': 'Always three steps ahead and one step too loud.',
  'rinki-brij_bhushan': 'Loves me loudly. I wish he would listen as loudly.',
  'rinki-manju_devi': 'Says no with one look. I am learning the look.',
  'prahlad-brij_bhushan': 'An old friend who has not yet learned to lose gracefully.',
  'prahlad-manju_devi': 'Better at this than she thinks.',
  'binod-bhushan': 'Finally, someone who says my name in a meeting.',
  'bhushan-binod': 'Useful, loud, and easy to send.',
  'khushboo-vikas': 'Carries everyone’s problems home and forgets to leave one at the door.',
  'vikas-khushboo': 'Home is wherever she has already lit the lamp.',
  'vikas-madhav': 'Smiles first, asks questions second. I count the questions.',
  'mla_chandrakishore-bhushan': 'Loud. Loud can be useful, if somebody aims it.',
  'kranti_devi-bhushan': 'Loud in public, unsure in private. I would not change him.',
  'bhushan-kranti_devi': 'The only one who says what I am afraid to hear.',
  'abhishek-brij_bhushan': 'Runs the Panchayat from the veranda and calls it helping.',
  'brij_bhushan-abhishek': 'Clever boy. Needs to learn that a file is not the whole village.',
  'abhishek-manju_devi': 'Signs slower than her husband would like, which is exactly right.',
  'manju_devi-abhishek': 'Polite, educated, and counting the days. I am trying not to mind.',
  'vikas-prahlad': 'Chacha says little. When he speaks, I put my phone down.',
  'prahlad-vikas': 'Talks too much and works harder than he lets anyone see.',
  'brij_bhushan-mla_chandrakishore': 'Comes for votes in a white car and leaves the road unfinished.',
  'mla_chandrakishore-brij_bhushan': 'Thinks a moustache and a veranda make a man a leader.',
  'binod-madhav': 'He writes things down. I just say them. Between us we know everything.',
  'madhav-binod': 'Says it first and checks never. Very useful.',
};

/** Fallback sentence for pairs without an authored opinion. */
function seedOpinion(affinity: number, fam: number): string {
  if (fam < 0.5) return 'A formal acquaintance. Polite, nothing more.';
  if (affinity >= 0.6) return 'Close. One of the people they would call first.';
  if (affinity >= 0.2) return 'Warm enough. They stop to talk.';
  if (affinity > -0.2) return 'Neutral. Known, not thought about much.';
  if (affinity > -0.6) return 'Cold. Keeps their distance.';
  return 'Hostile. Avoids them where possible.';
}

export function createInitialRelationships(ids: readonly VillagerId[] = COHORT): Relationship[] {
  const out: Relationship[] = [];
  for (const fromId of ids) {
    const row = COHORT.indexOf(fromId);
    for (const toId of ids) {
      if (fromId === toId) continue;
      const col = COHORT.indexOf(toId);
      const score = SCORE[row]?.[col] ?? 0;
      const affinity = score * 0.38;
      const fam = familiarity(fromId, toId);
      // Elders and the MLA are respected even by people who do not like them.
      const respectBonus = toId === 'prahlad' ? 0.12 : toId === 'mla_chandrakishore' ? 0.14 : 0;
      out.push({
        fromId,
        toId,
        affinity,
        trust: clamp01(0.5 + 0.13 * score),
        respect: clamp01(0.55 + 0.08 * score + respectBonus),
        familiarity: fam,
        opinion: SEED_OPINIONS[`${fromId}-${toId}`] ?? seedOpinion(affinity, fam),
        changedTick: 0,
      });
    }
  }
  return out;
}
