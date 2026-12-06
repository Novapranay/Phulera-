import { h, setChildren, type Component, type ViewContext } from '../../lib/dom.ts';
import { VILLAGERS } from '../../data/villagers.ts';

const nameOf = new Map(VILLAGERS.map((v) => [v.id, v.name]));

function feeling(affinity: number): string {
  if (affinity <= -0.5) return 'despises';
  if (affinity <= -0.15) return 'dislikes';
  if (affinity < 0.15) return 'is neutral about';
  if (affinity < 0.5) return 'likes';
  return 'adores';
}

/** How the selected villager feels about everyone else, strongest feelings first. */
export function RelationshipPanel(): Component {
  const list = h('ul', { class: 'relations' });
  const el = h('section', { class: 'card' }, h('h3', { class: 'section-title' }, 'How they feel about others'), list);
  let lastKey = '';

  return {
    el,
    update({ snapshot, ui }: ViewContext) {
      const id = ui.selectedVillagerId;
      if (!id) {
        if (lastKey !== 'none') {
          lastKey = 'none';
          setChildren(list, [h('li', { class: 'muted' }, 'Select a villager to see their feelings.')]);
        }
        return;
      }
      const mine = snapshot.relationships
        .filter((r) => r.fromId === id)
        .sort((a, b) => Math.abs(b.affinity) - Math.abs(a.affinity));
      const key = id + '|' + mine.map((r) => r.affinity.toFixed(2) + r.opinion).join(',');
      if (key === lastKey) return;
      lastKey = key;
      setChildren(
        list,
        mine.map((r) => {
          const bar = h('span', { class: 'affinity__fill' });
          const pct = Math.round(((r.affinity + 1) / 2) * 100);
          bar.style.width = `${pct}%`;
          bar.dataset['tone'] = r.affinity < -0.15 ? 'bad' : r.affinity > 0.15 ? 'good' : 'neutral';
          return h(
            'li',
            { class: 'relation' },
            h('div', { class: 'relation__head' }, h('strong', null, nameOf.get(r.toId) ?? r.toId), h('small', null, feeling(r.affinity))),
            h('span', { class: 'affinity' }, bar),
            r.opinion ? h('p', { class: 'relation__opinion' }, r.opinion) : null,
          );
        }),
      );
    },
    destroy: () => el.remove(),
  };
}
