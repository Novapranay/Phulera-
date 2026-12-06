import type { Relationship } from '../../contracts/index.ts';
import { VILLAGERS } from '../../data/villagers.ts';
import { h, type Component, type ViewContext } from '../../lib/dom.ts';
import { bandOf } from '../../simulation/index.ts';
import type { UiStore } from '../../store/uiStore.ts';
import { PortraitCanvas } from '../portrait/portrait.ts';

const BAND_CLASS: Record<string, string> = {
  Hostile: 'band--hostile',
  Cold: 'band--cold',
  Neutral: 'band--neutral',
  Warm: 'band--warm',
  Close: 'band--close',
};

function miniBar(label: string, value: number): HTMLElement {
  return h(
    'span',
    { class: 'mini', title: `${label}: ${Math.round(value * 100)}%` },
    h('span', { class: 'mini__label' }, label),
    h('span', { class: 'mini__bar' }, h('i', { class: 'mini__fill', style: `width:${Math.round(value * 100)}%` })),
  );
}

/** How the selected villager feels about each of the other eleven, with a reason. */
export function RelationshipPanel(ui: UiStore): Component {
  const intro = h('p', { class: 'muted panel-note' }, 'Each line is how they feel about someone, in their own words. It changes when something happens between them.');
  const list = h('ul', { class: 'rel-list' });
  const el = h('div', { class: 'relationships' }, intro, list);
  let lastKey = '';

  return {
    el,
    update({ snapshot, ui: state }: ViewContext) {
      const id = state.selectedVillagerId;
      if (!id) return;
      const mine = snapshot.relationships.filter((r) => r.fromId === id);
      const key = `${id}|${mine.map((r) => `${r.changedTick}${Math.round(r.affinity * 100)}`).join(',')}`;
      if (key === lastKey) return;
      lastKey = key;
      const sorted = [...mine].sort((a, b) => b.affinity - a.affinity);
      list.replaceChildren(
        ...sorted.map((r: Relationship) => {
          const other = VILLAGERS.find((v) => v.id === r.toId);
          if (!other) return h('li');
          const band = bandOf(r.affinity);
          const row = h(
            'li',
            { class: 'rel' },
            h(
              'button',
              { class: 'rel__btn', type: 'button', title: `Open ${other.name}` },
              PortraitCanvas(other.look, 40, 'content'),
              h(
                'span',
                { class: 'rel__text' },
                h('span', { class: 'rel__top' }, h('strong', null, other.name), h('span', { class: `band ${BAND_CLASS[band]}` }, band)),
                h('span', { class: 'rel__opinion' }, `“${r.opinion}”`),
                h('span', { class: 'rel__meters' }, miniBar('Trust', r.trust), miniBar('Respect', r.respect), miniBar('Knows', r.familiarity)),
              ),
            ),
          );
          row.querySelector('button')?.addEventListener('click', () => ui.actions.selectVillager(other.id));
          return row;
        }),
      );
    },
    destroy: () => el.remove(),
  };
}
