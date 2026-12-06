import type { VillagerId } from '../contracts/index.ts';

/** Money owed at the start. From docs/game-design/CHARACTER_RELATIONSHIP_MATRIX.md section 5. */
export interface Debt {
  debtorId: VillagerId;
  creditorId: VillagerId;
  amount: number;
}

export const DEBTS: readonly Debt[] = [
  { debtorId: 'bhola', creditorId: 'chhotelal', amount: 200000 },
  { debtorId: 'mahesh', creditorId: 'chhotelal', amount: 30000 },
  { debtorId: 'ramesh', creditorId: 'chhotelal', amount: 14000 },
  { debtorId: 'gopal', creditorId: 'chhotelal', amount: 8000 },
  { debtorId: 'meena', creditorId: 'chhotelal', amount: 3000 },
  { debtorId: 'raghav', creditorId: 'chhotelal', amount: 1500 },
  { debtorId: 'mahesh', creditorId: 'savitri', amount: 20000 },
];

/** Starting purses in rupees. Plausible for each job. */
export const STARTING_MONEY: Readonly<Record<VillagerId, number>> = {
  raghav: 2400, kamla: 5200, bhola: 900, ramesh: 650, mahesh: 300, sunita: 1800,
  chhotelal: 18000, gopal: 400, meena: 700, harish: 1500, pintu: 120, savitri: 4200,
};
