import { h, setChildren, type Component, type ViewContext } from '../../lib/dom.ts';
import { formatClock, MINUTES_PER_DAY } from '../../simulation/index.ts';

export function MemoryTimeline(): Component {
  const list = h('ul', { class: 'timeline' });
  const el = h('section', { class: 'card' }, h('h3', { class: 'section-title' }, 'Memories'), list);
  let lastKey = '';

  return {
    el,
    update({ snapshot, ui }: ViewContext) {
      const id = ui.selectedVillagerId;
      const memories = id ? (snapshot.memories[id] ?? []) : [];
      const key = `${id ?? '-'}|${memories.length}`;
      if (key === lastKey) return;
      lastKey = key;
      if (memories.length === 0) {
        setChildren(list, [
          h('li', { class: 'muted' }, id ? 'Nothing memorable has happened to them yet.' : 'Select a villager to read their memories.'),
        ]);
        return;
      }
      setChildren(
        list,
        [...memories].reverse().map((m) =>
          h(
            'li',
            { class: 'timeline__item' },
            h('small', null, `Day ${Math.floor(m.tick / MINUTES_PER_DAY) + 1} · ${formatClock(m.tick % MINUTES_PER_DAY)}`),
            h('p', null, m.text),
          ),
        ),
      );
    },
    destroy: () => el.remove(),
  };
}
