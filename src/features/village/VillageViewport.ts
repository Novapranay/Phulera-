import type { SimulationEngine, VillageRenderer } from '../../contracts/index.ts';
import { h, type Component } from '../../lib/dom.ts';
import type { UiStore } from '../../store/uiStore.ts';
import { createVillageRenderer } from './renderer/createVillageRenderer.ts';

/**
 * Owns the canvas, the renderer and the requestAnimationFrame loop.
 * The loop never touches UI state except to read the selected villager.
 */
export function VillageViewport(engine: SimulationEngine, ui: UiStore): Component {
  const canvas = h('canvas', { class: 'village-canvas', 'aria-label': 'Top-down view of Phulera village' });
  const overlay = h('div', { class: 'interaction-overlay' });
  const el = h('section', { class: 'village-viewport' }, canvas, overlay);

  const renderer: VillageRenderer = createVillageRenderer(canvas, {
    getSnapshot: () => engine.getSnapshot(),
    getSelectedId: () => ui.getState().selectedVillagerId,
  });

  // InteractionOverlay: turns clicks into villager selection.
  overlay.addEventListener('click', (event) => {
    ui.actions.selectVillager(renderer.hitTest(event.clientX, event.clientY));
  });
  overlay.addEventListener('mousemove', (event) => {
    overlay.style.cursor = renderer.hitTest(event.clientX, event.clientY) ? 'pointer' : 'default';
  });

  const observer = new ResizeObserver(() => renderer.resize());
  observer.observe(el);

  let frame = 0;
  let last = performance.now();
  const loop = (now: number): void => {
    engine.advance(now - last);
    last = now;
    renderer.render();
    frame = requestAnimationFrame(loop);
  };
  frame = requestAnimationFrame(loop);

  return {
    el,
    update: () => undefined, // The canvas draws itself every frame.
    destroy: () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      renderer.destroy();
    },
  };
}
