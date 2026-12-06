import { h, type Component, type ViewContext } from '../../lib/dom.ts';
import { VILLAGERS } from '../../data/villagers.ts';
import type { UiStore } from '../../store/uiStore.ts';

/** The roll call: every villager, one click from their profile. */
export function LeftSidebar(ui: UiStore): Component {
  const rows = VILLAGERS.map((profile) => {
    const swatch = h('span', { class: 'roster__swatch' });
    swatch.style.background = profile.color;
    const button = h(
      'button',
      { class: 'roster__row', type: 'button' },
      swatch,
      h('span', { class: 'roster__text' }, h('strong', null, profile.name), h('small', null, profile.occupation.replace(/-/g, ' '))),
    );
    button.addEventListener('click', () => ui.actions.selectVillager(profile.id));
    return { id: profile.id, button };
  });

  const el = h(
    'aside',
    { class: 'sidebar sidebar--left' },
    h('h2', { class: 'panel-title' }, 'Villagers'),
    h('div', { class: 'roster' }, ...rows.map((r) => r.button)),
  );

  return {
    el,
    update({ ui: state }: ViewContext) {
      for (const row of rows) row.button.setAttribute('aria-pressed', String(state.selectedVillagerId === row.id));
    },
    destroy: () => el.remove(),
  };
}
