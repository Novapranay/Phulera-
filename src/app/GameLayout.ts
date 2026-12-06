import type { SimulationEngine } from '../contracts/index.ts';
import { BottomActivityPanel } from '../features/activity/BottomActivityPanel.ts';
import { IntroOverlay } from '../features/overlays/IntroOverlay.ts';
import { RightSidebar } from '../features/profile/RightSidebar.ts';
import { LeftSidebar } from '../features/sidebar/LeftSidebar.ts';
import { TopBar, type TopBarActions } from '../features/topbar/TopBar.ts';
import { VillageViewport } from '../features/village/VillageViewport.ts';
import { h, type Component, type ViewContext } from '../lib/dom.ts';
import type { UiStore } from '../store/uiStore.ts';

/** Arranges the main panels. It coordinates its children and owns no logic of its own. */
export function GameLayout(engine: SimulationEngine, ui: UiStore, actions: TopBarActions): Component {
  const children: Component[] = [
    TopBar(ui, actions),
    LeftSidebar(ui),
    VillageViewport(engine, ui),
    RightSidebar(ui),
    BottomActivityPanel(ui),
    IntroOverlay(ui),
  ];
  const el = h('main', { class: 'game' }, ...children.map((c) => c.el));

  return {
    el,
    update: (ctx: ViewContext) => children.forEach((c) => c.update(ctx)),
    destroy: () => {
      children.forEach((c) => c.destroy());
      el.remove();
    },
  };
}
