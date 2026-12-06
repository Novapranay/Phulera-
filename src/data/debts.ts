import type { VillagerId } from '../contracts/index.ts';

/** Money owed at the start. Any creditor may bring it up when they meet the debtor. */
export interface Debt {
  debtorId: VillagerId;
  creditorId: VillagerId;
  amount: number;
}

export const DEBTS: readonly Debt[] = [
  { debtorId: 'vikas', creditorId: 'prahlad', amount: 5000 },
  { debtorId: 'binod', creditorId: 'bhushan', amount: 3000 },
  { debtorId: 'madhav', creditorId: 'bhushan', amount: 1200 },
];

/** Starting purses in rupees. Plausible for each person. */
export const STARTING_MONEY: Readonly<Record<VillagerId, number>> = {
  abhishek: 2400, brij_bhushan: 9000, manju_devi: 4200, vikas: 600, prahlad: 3500, rinki: 800,
  bhushan: 2600, kranti_devi: 1800, binod: 150, mla_chandrakishore: 40000, madhav: 500, khushboo: 900,
};
