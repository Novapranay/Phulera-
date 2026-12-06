import type { VillagerId } from '../contracts/index.ts';

/** An opening rumour. See docs/game-design/GOSSIP_AND_RUMORS.md for the full story of each. */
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

export const RUMOR_SEEDS: readonly RumorSeed[] = [
  {
    code: 'R01',
    title: 'The pump money',
    subjectId: 'kamla',
    originId: 'gopal',
    ladder: [
      'The pump money was sanctioned, but no pump parts have been ordered.',
      'The Sarpanch held back the pump money.',
      'The Sarpanch is building her own wall with the pump money.',
      'Kamla Didi has swallowed the whole ₹60,000 for her house.',
    ],
    truth: [0.9, 0.5, 0.2, 0.05],
    heat: 0.95,
    valence: -0.6,
    holders: [
      { id: 'gopal', version: 0, belief: 1 },
      { id: 'mahesh', version: 1, belief: 0.8 },
      { id: 'bhola', version: 1, belief: 0.7 },
      { id: 'ramesh', version: 2, belief: 0.6 },
      { id: 'pintu', version: 2, belief: 0.7 },
    ],
  },
  {
    code: 'R02',
    title: 'The transfer',
    subjectId: 'raghav',
    originId: 'pintu',
    ladder: [
      'Sachiv ji has applied for a transfer.',
      'Sachiv ji is leaving before the audit.',
      'Sachiv ji has packed his bags and will vanish before the audit.',
    ],
    truth: [1, 0.6, 0.15],
    heat: 0.7,
    valence: -0.3,
    holders: [
      { id: 'pintu', version: 0, belief: 1 },
      { id: 'ramesh', version: 0, belief: 0.9 },
      { id: 'chhotelal', version: 0, belief: 0.8 },
      { id: 'bhola', version: 1, belief: 0.7 },
    ],
  },
  {
    code: 'R04',
    title: 'The tapri',
    subjectId: 'ramesh',
    originId: 'gopal',
    ladder: [
      'A surveyor was seen measuring the road near the tapri.',
      'The Panchayat wants the tapri moved.',
      'The Panchayat will bulldoze Ramesh’s tapri.',
    ],
    truth: [0.8, 0.5, 0.1],
    heat: 0.75,
    valence: -0.1,
    holders: [
      { id: 'gopal', version: 0, belief: 1 },
      { id: 'ramesh', version: 2, belief: 0.7 },
      { id: 'pintu', version: 2, belief: 0.7 },
    ],
  },
  {
    code: 'R05',
    title: 'Sunita Madam’s rishta',
    subjectId: 'sunita',
    originId: 'pintu',
    ladder: [
      'Sunita Madam’s mother keeps phoning about a rishta.',
      'Sunita Madam is going to Lucknow to get married.',
      'Sunita Madam is getting married and closing the school.',
    ],
    truth: [0.8, 0.3, 0.05],
    heat: 0.7,
    valence: -0.1,
    holders: [
      { id: 'pintu', version: 0, belief: 1 },
      { id: 'savitri', version: 1, belief: 0.5 },
      { id: 'ramesh', version: 1, belief: 0.6 },
      { id: 'kamla', version: 2, belief: 0.5 },
    ],
  },
  {
    code: 'R06',
    title: 'Harish Babu’s house',
    subjectId: 'harish',
    originId: 'chhotelal',
    ladder: [
      'Harish Babu’s son has been asking about land prices.',
      'Harish Babu’s son is selling the house.',
      'The old post office house is sold and Harish Babu is leaving.',
    ],
    truth: [0.8, 0.5, 0.1],
    heat: 0.55,
    valence: -0.1,
    holders: [
      { id: 'chhotelal', version: 0, belief: 1 },
      { id: 'ramesh', version: 1, belief: 0.6 },
      { id: 'bhola', version: 1, belief: 0.6 },
    ],
  },
  {
    code: 'R07',
    title: 'Gopal and Meena',
    subjectId: 'gopal',
    originId: 'ramesh',
    ladder: [
      'Gopal fixes Meena’s machines and never sends a bill.',
      'Gopal is always at Meena’s shop.',
      'Gopal and Meena are an item.',
    ],
    truth: [1, 0.7, 0.2],
    heat: 0.6,
    valence: 0,
    holders: [
      { id: 'ramesh', version: 1, belief: 0.7 },
      { id: 'pintu', version: 1, belief: 0.6 },
    ],
  },
  {
    code: 'R08',
    title: 'Sachiv ji and Sunita Madam',
    subjectId: 'sunita',
    originId: 'pintu',
    ladder: [
      'Sachiv ji and Sunita Madam sit together on the school veranda.',
      'Sachiv ji and Sunita Madam talk every evening.',
      'Sachiv ji and Sunita Madam are secretly courting.',
    ],
    truth: [1, 0.7, 0.15],
    heat: 0.65,
    valence: 0,
    holders: [
      { id: 'pintu', version: 0, belief: 1 },
      { id: 'ramesh', version: 1, belief: 0.7 },
      { id: 'kamla', version: 1, belief: 0.5 },
    ],
  },
  {
    code: 'R09',
    title: 'Savitri’s milk',
    subjectId: 'savitri',
    originId: 'chhotelal',
    ladder: [
      'One can of Savitri’s milk went sour during the power cut.',
      'Savitri’s milk has been going bad.',
      'Savitri’s milk is watered.',
    ],
    truth: [0.9, 0.4, 0.05],
    heat: 0.8,
    valence: -0.6,
    holders: [
      { id: 'chhotelal', version: 1, belief: 0.7 },
      { id: 'bhola', version: 1, belief: 0.6 },
    ],
  },
  {
    code: 'R10',
    title: 'Gopal’s licence',
    subjectId: 'gopal',
    originId: 'bhola',
    ladder: [
      'Gopal has no electrician’s licence.',
      'Gopal’s wiring is dangerous.',
      'Gopal is going to burn the village down.',
    ],
    truth: [1, 0.4, 0.05],
    heat: 0.6,
    valence: -0.5,
    holders: [
      { id: 'bhola', version: 1, belief: 0.7 },
      { id: 'chhotelal', version: 1, belief: 0.5 },
      { id: 'savitri', version: 2, belief: 0.4 },
    ],
  },
  {
    code: 'R11',
    title: 'The water thief',
    subjectId: 'mahesh',
    originId: 'ramesh',
    ladder: [
      'Mahesh’s nursery stays green while the tank is dry.',
      'Mahesh is taking the village’s water.',
      'Mahesh has tapped the main pipe and is stealing water.',
    ],
    truth: [0.9, 0.6, 0.5],
    heat: 0.8,
    valence: -0.5,
    holders: [
      { id: 'ramesh', version: 1, belief: 0.6 },
      { id: 'bhola', version: 1, belief: 0.7 },
      { id: 'raghav', version: 0, belief: 0.5 },
    ],
  },
  {
    code: 'R13',
    title: 'The old post office',
    subjectId: 'harish',
    originId: 'bhola',
    ladder: [
      'The old post office building may be needed for a new scheme.',
      'The Bhavan wants to pull down the old post office.',
      'The old post office will be sold and demolished.',
    ],
    truth: [0.6, 0.3, 0.1],
    heat: 0.5,
    valence: -0.2,
    holders: [
      { id: 'harish', version: 1, belief: 0.5 },
      { id: 'chhotelal', version: 0, belief: 0.5 },
      { id: 'pintu', version: 2, belief: 0.5 },
    ],
  },
  {
    code: 'R17',
    title: 'The no-confidence motion',
    subjectId: 'bhola',
    originId: 'chhotelal',
    ladder: [
      'Bhola has been counting ward members.',
      'Bhola will move a no-confidence motion against Kamla.',
      'Bhola has the votes to throw Kamla out.',
    ],
    truth: [0.9, 0.4, 0.1],
    heat: 0.85,
    valence: -0.3,
    holders: [
      { id: 'chhotelal', version: 1, belief: 0.7 },
      { id: 'kamla', version: 1, belief: 0.6 },
      { id: 'ramesh', version: 1, belief: 0.6 },
    ],
  },
  {
    code: 'R18',
    title: 'Pintu’s results',
    subjectId: 'pintu',
    originId: 'ramesh',
    ladder: [
      'Pintu has a supplementary exam to clear in Class 12.',
      'Pintu failed Class 12.',
      'Pintu failed Class 12 twice and is hiding it.',
    ],
    truth: [1, 0.4, 0.05],
    heat: 0.45,
    valence: -0.3,
    holders: [{ id: 'ramesh', version: 1, belief: 0.7 }],
  },
];
