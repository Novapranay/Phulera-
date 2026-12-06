import type { Feeling, VillagerState } from '../../contracts/index.ts';
import { VILLAGERS } from '../../data/villagers.ts';
import { h, type Component, type ViewContext } from '../../lib/dom.ts';
import { icon } from '../../lib/icons.ts';
import type { RosterFilter, UiStore } from '../../store/uiStore.ts';
import { FEELING_COLORS, FEELING_LABELS, MoodFaceCanvas, PortraitCanvas, drawMoodFace } from '../portrait/portrait.ts';

const FILTERS: readonly { id: RosterFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'working', label: 'Working' },
  { id: 'talking', label: 'Talking' },
  { id: 'walking', label: 'Walking' },
  { id: 'resting', label: 'Resting' },
];

function matches(filter: RosterFilter, v: VillagerState): boolean {
  switch (filter) {
    case 'all':
      return true;
    case 'working':
      return v.activity === 'working';
    case 'talking':
      return v.activity === 'chatting' || v.activity === 'gossiping' || v.activity === 'arguing';
    case 'walking':
      return v.activity === 'walking';
    case 'resting':
      return v.activity === 'sleeping' || v.activity === 'idle' || v.activity === 'eating';
  }
}

interface Row {
  id: string;
  el: HTMLElement;
  face: HTMLCanvasElement;
  bar: HTMLElement;
  sub: HTMLElement;
  feeling: Feeling | null;
}

/** The roster of all twelve villagers, with their mood at a glance. */
export function LeftSidebar(ui: UiStore): Component {
  const select = h('select', { class: 'filter', 'aria-label': 'Filter villagers' }) as HTMLSelectElement;
  for (const f of FILTERS) select.append(h('option', { value: f.id }, f.label));
  select.addEventListener('change', () => ui.actions.setRosterFilter(select.value as RosterFilter));

  const count = h('span', { class: 'roster__count' });
  const header = h(
    'div',
    { class: 'roster__head' },
    h('h2', { class: 'roster__title' }, icon('people', 24), 'Villagers ', count),
    h('label', { class: 'filter-wrap' }, icon('filter', 14), select),
  );

  const rows: Row[] = VILLAGERS.map((profile) => {
    const portrait = PortraitCanvas(profile.look, 46, 'content');
    const face = MoodFaceCanvas('content', 30);
    const bar = h('i', { class: 'mood-bar__fill' });
    const sub = h('span', { class: 'row__role' }, profile.role);
    const el = h(
      'button',
      { class: 'row', type: 'button', 'data-id': profile.id, title: profile.bio },
      portrait,
      h('span', { class: 'row__text' }, h('strong', { class: 'row__name' }, profile.name), sub, h('span', { class: 'mood-bar' }, bar)),
      face,
    );
    el.addEventListener('click', () => ui.actions.selectVillager(ui.getState().selectedVillagerId === profile.id ? null : profile.id));
    return { id: profile.id, el, face, bar, sub, feeling: null };
  });
  const list = h('div', { class: 'roster__list' }, ...rows.map((r) => r.el));
  const empty = h('p', { class: 'muted roster__empty', hidden: '' }, 'Nobody is doing that right now.');
  const el = h('aside', { class: 'sidebar sidebar--left panel' }, header, list, empty);

  return {
    el,
    update({ snapshot, ui: state }: ViewContext) {
      let shown = 0;
      for (const row of rows) {
        const v = snapshot.villagers.find((x) => x.id === row.id);
        if (!v) continue;
        const visible = matches(state.rosterFilter, v);
        row.el.hidden = !visible;
        if (visible) shown += 1;
        row.el.classList.toggle('row--selected', state.selectedVillagerId === row.id);
        if (row.feeling !== v.feeling) {
          row.feeling = v.feeling;
          drawMoodFace(row.face, v.feeling, 30);
          row.face.title = FEELING_LABELS[v.feeling];
        }
        row.bar.style.width = `${Math.round(v.mood * 100)}%`;
        row.bar.style.background = FEELING_COLORS[v.feeling];
        const talking = v.talkingWith ? ` · with ${VILLAGERS.find((p) => p.id === v.talkingWith)?.name.split(' ')[0] ?? ''}` : '';
        row.el.setAttribute('aria-label', `${VILLAGERS.find((p) => p.id === row.id)?.name ?? ''}, ${FEELING_LABELS[v.feeling]}${talking}`);
      }
      count.textContent = `(${VILLAGERS.length})`;
      empty.hidden = shown !== 0;
      if (select.value !== state.rosterFilter) select.value = state.rosterFilter;
    },
    destroy: () => el.remove(),
  };
}
