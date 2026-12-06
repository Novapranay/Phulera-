import type { VillagerId, PlaceId } from '../contracts/index.ts';

/** What each villager already carries on Day 1: the open storylines, from each person's side. */
export interface SeedMemory {
  villagerId: VillagerId;
  /** Day relative to Day 1 (0 = the day before, -9 = nine days before Day 1). */
  day: number;
  kind: 'E' | 'W' | 'T' | 'R' | 'I' | 'M';
  subjectIds: readonly VillagerId[];
  sourceId?: VillagerId;
  placeId?: PlaceId;
  valence: number;
  salience: number;
  text: string;
}

export const SEED_MEMORIES: readonly SeedMemory[] = [
  { villagerId: 'abhishek', day: -2, kind: 'E', subjectIds: ['manju_devi'], placeId: 'panchayat-bhavan', valence: -0.5, salience: 0.9,
    text: 'I countersigned Manju Devi’s ₹35,000 withdrawal without reading the purpose line. I keep telling myself it was routine.' },
  { villagerId: 'abhishek', day: -60, kind: 'M', subjectIds: [], valence: -0.2, salience: 0.7,
    text: 'I promised myself one more serious attempt at the exam. Phulera does not need to know. Phulera will know anyway.' },
  { villagerId: 'manju_devi', day: -2, kind: 'E', subjectIds: ['abhishek'], placeId: 'panchayat-bhavan', valence: -0.6, salience: 0.95,
    text: 'I took ₹35,000 from the water fund for the school wall. I will put it back when the grant arrives.' },
  { villagerId: 'manju_devi', day: -2, kind: 'T', subjectIds: ['brij_bhushan'], sourceId: 'brij_bhushan', placeId: 'dubey-house', valence: 0.2, salience: 0.6,
    text: 'I told my husband everything. He said “ho jayega”. He always says “ho jayega”.' },
  { villagerId: 'brij_bhushan', day: -2, kind: 'T', subjectIds: ['manju_devi'], sourceId: 'manju_devi', placeId: 'dubey-house', valence: -0.3, salience: 0.85,
    text: 'Manju told me where the wall money came from. I told her not to worry. I have been worrying for both of us since.' },
  { villagerId: 'bhushan', day: 0, kind: 'E', subjectIds: ['manju_devi'], placeId: 'banrakas-house', valence: -0.2, salience: 0.75,
    text: 'I counted the ward members again last night. Five who listen to me. I need two more.' },
  { villagerId: 'bhushan', day: -12, kind: 'E', subjectIds: ['brij_bhushan'], placeId: 'chai-tapri', valence: -0.6, salience: 0.8,
    text: 'Pradhan Ji laughed at my question at the tapri, in front of everyone. I have not forgotten the sound of it.' },
  { villagerId: 'kranti_devi', day: -6, kind: 'E', subjectIds: ['bhushan'], placeId: 'banrakas-house', valence: 0.3, salience: 0.7,
    text: 'I asked about the nomination forms myself. Bhushan thinks it was his idea. Let him.' },
  { villagerId: 'binod', day: -1, kind: 'W', subjectIds: ['abhishek', 'rinki'], placeId: 'pani-chowk', valence: 0.1, salience: 0.7,
    text: 'I saw Sachiv ji and Rinki talking up on the water tank. I told Madhav. Then I told two more people, to be safe.' },
  { villagerId: 'vikas', day: -11, kind: 'W', subjectIds: ['manju_devi'], placeId: 'panchayat-bhavan', valence: -0.4, salience: 0.8,
    text: 'I saw the water-fund register while dusting the almirah. Money sanctioned, no pump parts ordered. I made a joke of it.' },
  { villagerId: 'vikas', day: -10, kind: 'M', subjectIds: ['khushboo'], placeId: 'vikas-house', valence: -0.4, salience: 0.8,
    text: 'I promised Khushboo I would fix the leaking tap at home. That was a while ago. Tomorrow, definitely.' },
  { villagerId: 'vikas', day: -40, kind: 'E', subjectIds: ['prahlad'], placeId: 'prahlad-house', valence: 0.3, salience: 0.6,
    text: 'Prahlad Chacha lent me ₹5,000 and refused to write it down. That makes it harder to forget, not easier.' },
  { villagerId: 'khushboo', day: -3, kind: 'E', subjectIds: ['vikas'], placeId: 'vikas-house', valence: -0.5, salience: 0.8,
    text: 'The tap has dripped all night again. Vikas fixes everyone’s problems at the Bhavan and none at home.' },
  { villagerId: 'prahlad', day: -4, kind: 'E', subjectIds: ['manju_devi'], placeId: 'school', valence: 0.3, salience: 0.6,
    text: 'The school wall is going up. I thanked Manju Devi. She looked away. I still wonder who paid for it.' },
  { villagerId: 'rinki', day: -1, kind: 'R', subjectIds: ['binod'], sourceId: 'khushboo', placeId: 'pani-chowk', valence: -0.4, salience: 0.75,
    text: 'Khushboo Bhabhi says Binod is telling people things about me. I will decide what is true about me, thank you.' },
  { villagerId: 'madhav', day: -5, kind: 'W', subjectIds: ['manju_devi'], placeId: 'kirana', valence: -0.1, salience: 0.8,
    text: 'Cement for the school wall, paid in cash by the Dubey household. I wrote it in my little book. Not that I am saying anything.' },
  { villagerId: 'mla_chandrakishore', day: -7, kind: 'E', subjectIds: ['bhushan'], placeId: 'mla-kothi', valence: 0.1, salience: 0.6,
    text: 'Bhushan came to the kothi with a garland and a complaint about the Dubeys. I kept the garland.' },
];
