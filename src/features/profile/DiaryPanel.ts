import { h, setChildren, type Component, type ViewContext } from '../../lib/dom.ts';

/** The selected villager's diary, newest day first. Every entry comes from real events. */
export function DiaryPanel(): Component {
  const list = h('ul', { class: 'diary' });
  const el = h('section', { class: 'card diary-card' }, h('h3', { class: 'section-title' }, 'Diary'), list);
  let lastKey = '';

  return {
    el,
    update({ snapshot, ui }: ViewContext) {
      const id = ui.selectedVillagerId;
      const entries = id ? (snapshot.diaries[id] ?? []) : [];
      const key = `${id ?? '-'}|${entries.length}`;
      if (key === lastKey) return;
      lastKey = key;
      if (entries.length === 0) {
        setChildren(list, [
          h('li', { class: 'muted' }, id ? 'Empty so far. They write at night, about what actually happened.' : 'Select a villager to read their diary.'),
        ]);
        return;
      }
      setChildren(
        list,
        [...entries].reverse().map((entry) => h('li', { class: 'diary__entry' }, h('small', null, `Day ${entry.day}`), h('p', null, entry.text))),
      );
    },
    destroy: () => el.remove(),
  };
}
