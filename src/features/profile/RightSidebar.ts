import { VILLAGERS } from '../../data/villagers.ts';
import { h, type Component, type ViewContext } from '../../lib/dom.ts';
import { icon } from '../../lib/icons.ts';
import { CALENDAR_VIEW, formatCalendarEntry } from '../activity/calendarView.ts';
import type { UiStore } from '../../store/uiStore.ts';
import { VillagerProfile } from './VillagerProfile.ts';
import { PulseMeters } from './PulseMeters.ts';

/** Right column. Shows the selected villager, or a village overview when nobody is picked. */
export function RightSidebar(ui: UiStore): Component {
  const profile = VillagerProfile(ui);
  const pulse = PulseMeters();
  const upcoming = h('ul', { class: 'upcoming' });
  const empty = h(
    'div',
    { class: 'profile-empty' },
    h('div', { class: 'profile-empty__art' }, icon('people', 44)),
    h('h2', { class: 'panel-title' }, 'Pick a villager'),
    h('p', { class: 'muted' }, 'Click anyone on the map or in the list. See how they feel about the other eleven, read their diary, and find out what they actually remember.'),
    h('h3', { class: 'section-title' }, 'How the village is doing'),
    pulse.el,
    h('h3', { class: 'section-title' }, 'Coming up'),
    upcoming,
  );
  const el = h('aside', { class: 'sidebar sidebar--right panel' }, empty, profile.el);

  let lastDay = -1;
  return {
    el,
    update(ctx: ViewContext) {
      const id = ctx.ui.selectedVillagerId;
      const known = id !== null && VILLAGERS.some((v) => v.id === id);
      profile.el.hidden = !known;
      empty.hidden = known;
      if (known) profile.update(ctx);
      else {
        pulse.update(ctx);
        const key = ctx.snapshot.day * 2000 + Math.floor(ctx.snapshot.minuteOfDay / 30);
        if (key !== lastDay) {
          lastDay = key;
          const items = CALENDAR_VIEW(ctx.snapshot).slice(0, 4);
          upcoming.replaceChildren(...items.map((entry) => h('li', null, h('strong', null, formatCalendarEntry(entry, ctx.snapshot)), h('span', null, entry.title))));
        }
      }
    },
    destroy: () => {
      profile.destroy();
      el.remove();
    },
  };
}
