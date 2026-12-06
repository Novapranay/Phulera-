import type { VillagerId } from '../contracts/index.ts';

/**
 * An opening rumour. Each ladder starts close to the truth and gets worse as Phulera retells it.
 * The cast is the Panchayat-inspired twelve in src/data/villagers.ts; wording is our own.
 */
export interface RumorSeed {
  code: string;
  title: string;
  subjectId: VillagerId;
  originId: VillagerId;
  /** Wording at each stage. Index 0 is closest to what really happened. */
  ladder: readonly string[];
  /** Truthfulness of each stage, 0..1. */
  truth: readonly number[];
  /** How juicy it is, 0..1. Drives how often people repeat it. */
  heat: number;
  /** How the subject is judged if this is believed: -1 damning .. 1 flattering. */
  valence: number;
  /** Who holds it on Day 1, and which wording they hold. */
  holders: readonly { id: VillagerId; version: number; belief: number }[];
}

/** The water-fund rumour. Its spread drives how much of the secret is out. */
export const WATER_FUND_RUMOR = 'R01';

export const RUMOR_SEEDS: readonly RumorSeed[] = [
  {
    code: WATER_FUND_RUMOR,
    title: 'The pump money',
    subjectId: 'manju_devi',
    originId: 'vikas',
    ladder: [
      'The hand-pump money was sanctioned, but no parts have been ordered.',
      'The Pradhan held back the hand-pump money.',
      'The Pradhan’s family built the school wall with the pump money.',
      'Manju Devi has swallowed the whole ₹60,000 for her own house.',
    ],
    truth: [0.9, 0.5, 0.6, 0.05],
    heat: 0.95,
    valence: -0.6,
    holders: [
      { id: 'vikas', version: 0, belief: 1 },
      { id: 'madhav', version: 1, belief: 0.8 },
      { id: 'bhushan', version: 1, belief: 0.8 },
      { id: 'binod', version: 3, belief: 0.7 },
      { id: 'kranti_devi', version: 2, belief: 0.6 },
    ],
  },
  {
    code: 'R02',
    title: 'Sachiv ji’s exam',
    subjectId: 'abhishek',
    originId: 'binod',
    ladder: [
      'Sachiv ji is studying for a big exam at night.',
      'Sachiv ji has applied to leave Phulera.',
      'Sachiv ji has packed his bags and will vanish before the audit.',
    ],
    truth: [1, 0.5, 0.1],
    heat: 0.7,
    valence: -0.3,
    holders: [
      { id: 'binod', version: 0, belief: 1 },
      { id: 'madhav', version: 1, belief: 0.7 },
      { id: 'vikas', version: 0, belief: 0.9 },
      { id: 'bhushan', version: 2, belief: 0.6 },
    ],
  },
  {
    code: 'R03',
    title: 'Banrakas counts votes',
    subjectId: 'bhushan',
    originId: 'madhav',
    ladder: [
      'Bhushan has been counting ward members.',
      'Bhushan will move a no-confidence motion against the Pradhan.',
      'Bhushan has the votes to throw Manju Devi out.',
    ],
    truth: [1, 0.4, 0.1],
    heat: 0.8,
    valence: -0.2,
    holders: [
      { id: 'madhav', version: 0, belief: 1 },
      { id: 'binod', version: 2, belief: 0.9 },
      { id: 'brij_bhushan', version: 1, belief: 0.6 },
      { id: 'prahlad', version: 0, belief: 0.6 },
    ],
  },
  {
    code: 'R04',
    title: 'Rinki’s rishta',
    subjectId: 'rinki',
    originId: 'binod',
    ladder: [
      'A relative keeps phoning the Dubeys about a rishta for Rinki.',
      'Rinki is going to Lucknow to be married.',
      'Rinki is getting married and leaving Phulera for good.',
    ],
    truth: [0.8, 0.2, 0.05],
    heat: 0.7,
    valence: -0.1,
    holders: [
      { id: 'binod', version: 0, belief: 1 },
      { id: 'khushboo', version: 1, belief: 0.5 },
      { id: 'madhav', version: 1, belief: 0.6 },
      { id: 'kranti_devi', version: 2, belief: 0.5 },
    ],
  },
  {
    code: 'R05',
    title: 'Vidhayak ji’s visit',
    subjectId: 'mla_chandrakishore',
    originId: 'madhav',
    ladder: [
      'Vidhayak ji is coming to the Bhavan on Monday about the road.',
      'Vidhayak ji is coming to replace the Pradhan.',
      'Vidhayak ji has already chosen Bhushan as the next Pradhan.',
    ],
    truth: [0.9, 0.2, 0.1],
    heat: 0.75,
    valence: -0.2,
    holders: [
      { id: 'madhav', version: 0, belief: 1 },
      { id: 'bhushan', version: 2, belief: 0.8 },
      { id: 'kranti_devi', version: 1, belief: 0.6 },
      { id: 'brij_bhushan', version: 1, belief: 0.5 },
    ],
  },
  {
    code: 'R06',
    title: 'Vikas lives at the Bhavan',
    subjectId: 'vikas',
    originId: 'madhav',
    ladder: [
      'Vikas carries Sachiv ji’s tiffin before he eats his own.',
      'Vikas is at the Bhavan even on Sundays.',
      'Vikas has moved into the Bhavan and Khushboo has stopped waiting.',
    ],
    truth: [0.8, 0.5, 0.05],
    heat: 0.55,
    valence: -0.1,
    holders: [
      { id: 'madhav', version: 1, belief: 0.7 },
      { id: 'binod', version: 1, belief: 0.7 },
      { id: 'khushboo', version: 0, belief: 0.6 },
    ],
  },
  {
    code: 'R07',
    title: 'Sachiv ji and Rinki',
    subjectId: 'abhishek',
    originId: 'binod',
    ladder: [
      'Sachiv ji and Rinki were seen talking on the water tank.',
      'Sachiv ji and Rinki meet on the tank every evening.',
      'Sachiv ji and Rinki are secretly courting.',
    ],
    truth: [1, 0.5, 0.2],
    heat: 0.8,
    valence: -0.1,
    holders: [
      { id: 'binod', version: 0, belief: 1 },
      { id: 'madhav', version: 1, belief: 0.7 },
      { id: 'kranti_devi', version: 1, belief: 0.5 },
    ],
  },
  {
    code: 'R08',
    title: 'Kranti Devi’s nomination',
    subjectId: 'kranti_devi',
    originId: 'madhav',
    ladder: [
      'Kranti Devi asked how the Pradhan nomination forms work.',
      'Kranti Devi will contest the next Pradhan election.',
      'Kranti Devi will beat Manju Devi by five hundred votes.',
    ],
    truth: [1, 0.6, 0.1],
    heat: 0.7,
    valence: 0.1,
    holders: [
      { id: 'madhav', version: 0, belief: 1 },
      { id: 'binod', version: 2, belief: 0.9 },
      { id: 'manju_devi', version: 1, belief: 0.6 },
    ],
  },
  {
    code: 'R09',
    title: 'The Dubeys’ tanker',
    subjectId: 'brij_bhushan',
    originId: 'bhushan',
    ladder: [
      'A water tanker stopped outside the Dubey house last week.',
      'The Dubeys get water while the rest of Phulera queues.',
      'Pradhan Ji is diverting the village water to his own house.',
    ],
    truth: [0.9, 0.3, 0.05],
    heat: 0.8,
    valence: -0.5,
    holders: [
      { id: 'bhushan', version: 1, belief: 0.8 },
      { id: 'kranti_devi', version: 1, belief: 0.7 },
      { id: 'binod', version: 2, belief: 0.8 },
    ],
  },
];
