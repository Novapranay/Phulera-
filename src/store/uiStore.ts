import type { SimSpeed, VillagerId } from '../contracts/index.ts';
import { createStore, type Store } from '../lib/store.ts';

export type ActivityTab = 'events' | 'gossip' | 'panchayat';

/** Shared UI state only. Simulation data lives in the engine, never here. */
export interface UiState {
  selectedVillagerId: VillagerId | null;
  /** The user's pause choice. The intro also holds the village paused. */
  paused: boolean;
  speed: SimSpeed;
  introOpen: boolean;
  activityTab: ActivityTab;
}

export const initialUiState: UiState = {
  selectedVillagerId: null,
  paused: false,
  speed: 1,
  introOpen: true,
  activityTab: 'events',
};

export interface UiActions {
  selectVillager(id: VillagerId | null): void;
  togglePause(): void;
  setSpeed(speed: SimSpeed): void;
  setActivityTab(tab: ActivityTab): void;
  dismissIntro(): void;
}

export interface UiStore extends Store<UiState> {
  actions: UiActions;
}

export function createUiStore(): UiStore {
  const store = createStore<UiState>({ ...initialUiState });
  const actions: UiActions = {
    selectVillager: (id) => store.setState({ selectedVillagerId: id }),
    togglePause: () => store.setState({ paused: !store.getState().paused }),
    setSpeed: (speed) => store.setState({ speed }),
    setActivityTab: (activityTab) => store.setState({ activityTab }),
    dismissIntro: () => store.setState({ introOpen: false }),
  };
  return { ...store, actions };
}
