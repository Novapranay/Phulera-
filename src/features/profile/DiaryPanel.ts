import { dateLabel, WEEKDAY_NAMES } from '../../simulation/index.ts';
import { h, type Component, type ViewContext } from '../../lib/dom.ts';
import { FEELING_LABELS, MoodFaceCanvas } from '../portrait/portrait.ts';

/** The diary of the selected villager. Every entry is built from things that really happened to them. */
export function DiaryPanel(): Component {
  const list = h('div', { class: 'diary-list' });
  const el = h('div', { class: 'diary' }, h('p', { class: 'muted panel-note' }, 'Written at bedtime, from what they actually lived through. No two entries are alike, because no two days are.'), list);
  let lastKey = '';

  return {
    el,
    update({ snapshot, ui }: ViewContext) {
      const id = ui.selectedVillagerId;
      if (!id) return;
      const entries = snapshot.diaries[id] ?? [];
      const key = `${id}|${entries.length}|${entries[entries.length - 1]?.text.length ?? 0}`;
      if (key === lastKey) return;
      lastKey = key;
      if (entries.length === 0) {
        list.replaceChildren(h('div', { class: 'empty' }, h('strong', null, 'No entries yet.'), h('p', null, 'Diaries are written when a villager goes to bed. Let the day run.')));
        return;
      }
      const known = new Map(snapshot.recentEvents.map((e) => [e.id, e.summary]));
      list.replaceChildren(
        ...[...entries].reverse().map((entry) => {
          const weekday = WEEKDAY_NAMES[(((entry.day - 1) % 7) + 7) % 7];
          const sources = entry.sourceEventIds;
          const sourceList = h(
            'details',
            { class: 'diary__sources' },
            h('summary', null, sources.length === 0 ? 'A quiet day, nothing to cite' : `Written from ${sources.length} real event${sources.length === 1 ? '' : 's'}`),
            h('ul', null, ...sources.map((sid) => h('li', null, known.get(sid) ?? 'An earlier event, now out of the village’s short memory'))),
          );
          return h(
            'article',
            { class: 'diary__entry' },
            h('header', { class: 'diary__head' }, h('strong', null, `Day ${entry.day}`), h('span', { class: 'muted' }, `${weekday}, ${dateLabel(entry.day)}`), h('span', { class: 'diary__mood', title: FEELING_LABELS[entry.feeling] }, MoodFaceCanvas(entry.feeling, 22))),
            h('p', { class: 'diary__text' }, entry.text),
            sources.length > 0 || true ? sourceList : null,
          );
        }),
      );
    },
    destroy: () => el.remove(),
  };
}
