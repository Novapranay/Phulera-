import type { VillagerId, PlaceId } from '../contracts/index.ts';

/** What each villager already carries on Day 1. Authored from docs/game-design/INITIAL_WORLD_STATE.md. */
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
  { villagerId: 'raghav', day: -2, kind: 'E', subjectIds: ['kamla'], placeId: 'panchayat-bhavan', valence: -0.5, salience: 0.9,
    text: 'I co-signed Kamla Madam’s ₹35,000 withdrawal without reading the purpose line. I keep telling myself it was routine.' },
  { villagerId: 'raghav', day: -60, kind: 'M', subjectIds: [], valence: -0.2, salience: 0.7,
    text: 'I applied for a transfer. Only my sister knows. The village will find out the way villages do.' },
  { villagerId: 'kamla', day: -2, kind: 'E', subjectIds: ['raghav'], placeId: 'panchayat-bhavan', valence: -0.6, salience: 0.95,
    text: 'I took ₹35,000 from the water fund for the school wall. I will put it back when the grant arrives.' },
  { villagerId: 'kamla', day: -2, kind: 'T', subjectIds: ['meena'], sourceId: 'meena', placeId: 'kamla-house', valence: 0.4, salience: 0.6,
    text: 'I told Meena everything. She listened and did not make it a speech.' },
  { villagerId: 'bhola', day: 0, kind: 'E', subjectIds: [], placeId: 'bhola-house', valence: -0.3, salience: 0.7,
    text: 'I counted the ward members again last night. Five who listen to me. I need two more.' },
  { villagerId: 'bhola', day: -3, kind: 'E', subjectIds: ['chhotelal'], placeId: 'kirana', valence: -0.5, salience: 0.8,
    text: 'Chhotelal’s interest came due again. I paid half and told him to be patient. He wrote it down.' },
  { villagerId: 'ramesh', day: -1, kind: 'R', subjectIds: ['kamla', 'pintu'], sourceId: 'pintu', placeId: 'chai-tapri', valence: -0.2, salience: 0.7,
    text: 'Pintu told me something about the Sarpanch’s wall. I told four people. I should have told two.' },
  { villagerId: 'mahesh', day: -9, kind: 'T', subjectIds: ['gopal'], sourceId: 'gopal', placeId: 'pani-chowk', valence: -0.6, salience: 0.85,
    text: 'Gopal told me at the pump that the money came but not the parts. My tank has been dry for weeks.' },
  { villagerId: 'mahesh', day: -30, kind: 'E', subjectIds: ['gopal'], placeId: 'mahesh-farm', valence: -0.3, salience: 0.6,
    text: 'The tap on my nursery pipe is still there. Nobody has noticed. I notice it every day.' },
  { villagerId: 'sunita', day: -4, kind: 'E', subjectIds: ['kamla'], placeId: 'school', valence: 0.2, salience: 0.6,
    text: 'The school wall is going up. I thanked Kamla ji. I do still wonder who paid for it.' },
  { villagerId: 'chhotelal', day: -5, kind: 'E', subjectIds: ['kamla'], placeId: 'kirana', valence: -0.2, salience: 0.8,
    text: 'I sold cement and steel for the school wall and was paid in cash by the Sarpanch herself. I did not ask where it came from.' },
  { villagerId: 'gopal', day: -11, kind: 'W', subjectIds: ['kamla'], placeId: 'panchayat-bhavan', valence: -0.4, salience: 0.8,
    text: 'I saw the water-fund papers at the Bhavan while fixing a light. Money sanctioned, no parts ordered. I made a joke of it.' },
  { villagerId: 'gopal', day: -10, kind: 'M', subjectIds: ['savitri'], placeId: 'dairy', valence: -0.5, salience: 0.85,
    text: 'I promised Savitri Madam I would fix her cooler. That was a while ago. Tomorrow, definitely.' },
  { villagerId: 'meena', day: -2, kind: 'E', subjectIds: ['kamla'], placeId: 'tailor-shop', valence: -0.3, salience: 0.85,
    text: 'A registered letter came from Suresh two days ago. It is still on my table, unopened.' },
  { villagerId: 'harish', day: -9, kind: 'I', subjectIds: ['bhola', 'kamla'], placeId: 'harish-house', valence: -0.2, salience: 0.8,
    text: 'I keep the receipts from nine years ago. Shiv Prasad ordered, Bhola signed. I have never shown anyone.' },
  { villagerId: 'pintu', day: -2, kind: 'W', subjectIds: ['kamla', 'raghav'], placeId: 'panchayat-bhavan', valence: -0.1, salience: 0.7,
    text: 'I overheard Kamla ji and Sachiv ji talking about a wall. I told Ramesh Mama it was the Sarpanch’s own wall.' },
  { villagerId: 'savitri', day: -3, kind: 'E', subjectIds: ['gopal'], placeId: 'dairy', valence: -0.6, salience: 0.85,
    text: 'The cooler died three nights ago. Eighty litres gone. Gopal said tomorrow.' },
  { villagerId: 'savitri', day: -40, kind: 'E', subjectIds: ['mahesh'], placeId: 'dairy', valence: 0.4, salience: 0.5,
    text: 'I lent Mahesh ₹20,000 and wrote nothing down. A man who hides his hunger deserves some quiet.' },
];
