import type { SimSpeed, VillagerId } from '../contracts/index.ts';
import { createStore, type Store } from '../lib/store.ts';

export type ActivityTab = 'events' | 'gossip' | 'panchayat' | 'highlights';
export type ProfileTab = 'overview' | 'relationships' | 'diary' | 'memories';
export type RosterFilter = 'all' | 'working' | 'talking' | 'resting' | 'walking';

/** Shared UI state only. Simulation data lives in the engine, never here. */
export interface UiState {
  selectedVillagerId: VillagerId | null;
  hoverVillagerId: VillagerId | null;
  /** The user's pause choice. The intro also holds the village paused. */
  paused: boolean;
  speed: SimSpeed;
  introOpen: boolean;
  activityTab: ActivityTab;
  profileTab: ProfileTab;
  rosterFilter: RosterFilter;
  /** Which open issue the "Ongoing Issue" card is showing. */
  issueIndex: number;
}

export const initialUiState: UiState = {
  selectedVillagerId: null,
  hoverVillagerId: null,
  paused: false,
  speed: 1,
  introOpen: true,
  activityTab: 'events',
  profileTab: 'overview',
  rosterFilter: 'all',
  issueIndex: 0,
};

export interface UiActions {
  selectVillager(id: VillagerId | null): void;
  hoverVillager(id: VillagerId | null): void;
  togglePause(): void;
  setSpeed(speed: SimSpeed): void;
  setActivityTab(tab: ActivityTab): void;
  setProfileTab(tab: ProfileTab): void;
  setRosterFilter(filter: RosterFilter): void;
  cycleIssue(): void;
  dismissIntro(): void;
  showIntro(): void;
}

export interface UiStore extends Store<UiState> {
  actions: UiActions;
}

export function createUiStore(): UiStore {
  const store = createStore<UiState>({ ...initialUiState });
  const actions: UiActions = {
    selectVillager: (id) => store.setState({ selectedVillagerId: id }),
    hoverVillager: (id) => {
      if (store.getState().hoverVillagerId !== id) store.setState({ hoverVillagerId: id });
    },
    togglePause: () => store.setState({ paused: !store.getState().paused }),
    setSpeed: (speed) => store.setState({ speed }),
    setActivityTab: (activityTab) => store.setState({ activityTab }),
    setProfileTab: (profileTab) => store.setState({ profileTab }),
    setRosterFilter: (rosterFilter) => store.setState({ rosterFilter }),
    cycleIssue: () => store.setState({ issueIndex: store.getState().issueIndex + 1 }),
    dismissIntro: () => store.setState({ introOpen: false }),
    showIntro: () => store.setState({ introOpen: true }),
  };
  return { ...store, actions };
}
