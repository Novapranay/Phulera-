import type { SimulationEngine, VillageRenderer } from '../../contracts/index.ts';
import { h, type Component } from '../../lib/dom.ts';
import { icon } from '../../lib/icons.ts';
import type { UiStore } from '../../store/uiStore.ts';
import { createVillageRenderer } from './renderer/createVillageRenderer.ts';

/**
 * Owns the canvas, the renderer and the requestAnimationFrame loop.
 * The loop never touches UI state except to read the selected and hovered villager.
 */
export function VillageViewport(engine: SimulationEngine, ui: UiStore): Component {
  const canvas = h('canvas', { class: 'village-canvas', 'aria-label': 'Top-down view of Phulera village' });
  const overlay = h('div', { class: 'interaction-overlay' });

  const renderer: VillageRenderer = createVillageRenderer(canvas, {
    getSnapshot: () => engine.getSnapshot(),
    getSelectedId: () => ui.getState().selectedVillagerId,
    getHoverId: () => ui.getState().hoverVillagerId,
  });

  const zoomButton = (name: 'plus' | 'minus' | 'expand', label: string, onClick: () => void): HTMLButtonElement => {
    const button = h('button', { class: 'map-btn', type: 'button', 'aria-label': label, title: label }, icon(name, 20));
    button.addEventListener('click', onClick);
    return button;
  };
  const controls = h(
    'div',
    { class: 'map-controls' },
    h('div', { class: 'map-controls__zoom' }, zoomButton('plus', 'Zoom in', () => renderer.zoomBy(1.3)), zoomButton('minus', 'Zoom out', () => renderer.zoomBy(1 / 1.3))),
    zoomButton('expand', 'Show the whole village', () => renderer.resetView()),
  );
  const hint = h('p', { class: 'map-hint' }, 'Click a villager. Drag to pan. Scroll to zoom.');
  const el = h('section', { class: 'village-viewport' }, canvas, overlay, controls, hint);

  // Pointer: a click selects, a drag pans.
  let dragging = false;
  let moved = 0;
  let lastX = 0;
  let lastY = 0;
  overlay.addEventListener('pointerdown', (event) => {
    dragging = true;
    moved = 0;
    lastX = event.clientX;
    lastY = event.clientY;
    overlay.setPointerCapture(event.pointerId);
  });
  overlay.addEventListener('pointermove', (event) => {
    if (dragging) {
      const dx = event.clientX - lastX;
      const dy = event.clientY - lastY;
      moved += Math.abs(dx) + Math.abs(dy);
      lastX = event.clientX;
      lastY = event.clientY;
      if (moved > 4) {
        renderer.panBy(dx, dy);
        overlay.style.cursor = 'grabbing';
      }
      return;
    }
    const hit = renderer.hitTest(event.clientX, event.clientY);
    ui.actions.hoverVillager(hit);
    overlay.style.cursor = hit ? 'pointer' : 'grab';
  });
  overlay.addEventListener('pointerup', (event) => {
    if (dragging && moved <= 4) ui.actions.selectVillager(renderer.hitTest(event.clientX, event.clientY));
    dragging = false;
    overlay.style.cursor = 'grab';
  });
  overlay.addEventListener('pointerleave', () => {
    dragging = false;
    ui.actions.hoverVillager(null);
  });
  overlay.addEventListener(
    'wheel',
    (event) => {
      event.preventDefault();
      renderer.zoomBy(event.deltaY < 0 ? 1.12 : 1 / 1.12, event.clientX, event.clientY);
    },
    { passive: false },
  );

  const observer = new ResizeObserver(() => renderer.resize());
  observer.observe(el);
  renderer.resize();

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
