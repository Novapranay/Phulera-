import type { Memory, MemoryKind } from '../../contracts/index.ts';
import { formatClock } from '../../simulation/index.ts';
import { h, type Component, type ViewContext } from '../../lib/dom.ts';
import { nameLookup } from '../activity/names.ts';

const KIND_LABEL: Record<MemoryKind, string> = {
  E: 'Lived it',
  W: 'Saw it',
  T: 'Was told',
  R: 'Heard a rumour',
  I: 'Worked it out',
  M: 'A promise',
};

function dayLabel(m: Memory): string {
  return m.day <= 0 ? `Before Day 1 (${m.day === 0 ? 'yesterday' : `${-m.day + 1} days earlier`})` : `Day ${m.day}, ${formatClock(((m.tick % 1440) + 1440) % 1440)}`;
}

/** What the selected villager remembers, newest first, and where each memory came from. */
export function MemoryTimeline(): Component {
  const list = h('ul', { class: 'memory-list' });
  const el = h('div', { class: 'memories' }, h('p', { class: 'muted panel-note' }, 'Memories are personal. Two people at the same event keep different things.'), list);
  let lastKey = '';

  return {
    el,
    update({ snapshot, ui }: ViewContext) {
      const id = ui.selectedVillagerId;
      if (!id) return;
      const memories = snapshot.memories[id] ?? [];
      const key = `${id}|${memories.length}|${memories[memories.length - 1]?.id ?? ''}`;
      if (key === lastKey) return;
      lastKey = key;
      const names = nameLookup();
      const recent = [...memories].sort((a, b) => b.tick - a.tick).slice(0, 60);
      list.replaceChildren(
        ...recent.map((m) =>
          h(
            'li',
            { class: `memory memory--${m.valence > 0.15 ? 'good' : m.valence < -0.15 ? 'bad' : 'flat'}` },
            h('div', { class: 'memory__meta' }, h('span', { class: 'chip chip--kind' }, KIND_LABEL[m.kind]), h('span', { class: 'muted' }, dayLabel(m)), m.sourceId ? h('span', { class: 'muted' }, `from ${names(m.sourceId)}`) : null),
            h('p', { class: 'memory__text' }, m.text),
          ),
        ),
      );
    },
    destroy: () => el.remove(),
  };
}
