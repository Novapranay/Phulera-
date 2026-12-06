import { createSimulation } from '../simulation/index.ts';
import { clearSave, loadSimulation, saveSimulation } from '../lib/persistence.ts';
import { createUiStore } from '../store/uiStore.ts';
import { GameLayout } from './GameLayout.ts';

const AUTOSAVE_MS = 5000;
/** The panels refresh a few times a second. The canvas runs on its own frame loop. */
const VIEW_REFRESH_MS = 250;

/** Wires the engine, the UI store and the layout together. */
export function mountApp(root: HTMLElement): () => void {
  const engine = createSimulation({ seed: 20261114 });
  const saved = loadSimulation(localStorage);
  if (saved) {
    try {
      engine.restore(saved);
    } catch {
      // A bad save should never stop the village from starting.
    }
  }

  const saveOnExit = (): void => saveSimulation(localStorage, engine);
  const ui = createUiStore();
  const layout = GameLayout(engine, ui, {
    restart: () => {
      // Wipe the save and reload so the whole village starts again from Day 1.
      window.removeEventListener('beforeunload', saveOnExit);
      clearSave(localStorage);
      window.location.reload();
    },
  });
  root.replaceChildren(layout.el);

  const refresh = (): void => layout.update({ snapshot: engine.getSnapshot(), ui: ui.getState() });
  const syncEngine = (): void => {
    const state = ui.getState();
    engine.setPaused(state.paused || state.introOpen);
    engine.setSpeed(state.speed);
  };

  const unsubscribe = ui.subscribe(() => {
    syncEngine();
    refresh();
  });
  syncEngine();
  refresh();

  const viewTimer = window.setInterval(refresh, VIEW_REFRESH_MS);
  const saveTimer = window.setInterval(() => saveSimulation(localStorage, engine), AUTOSAVE_MS);
  window.addEventListener('beforeunload', saveOnExit);

  return () => {
    window.clearInterval(viewTimer);
    window.clearInterval(saveTimer);
    window.removeEventListener('beforeunload', saveOnExit);
    unsubscribe();
    layout.destroy();
  };
}
