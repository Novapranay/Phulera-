import type { SimEvent } from '../../contracts/index.ts';
import { h, setChildren, type Component, type ViewContext } from '../../lib/dom.ts';
import { formatClock, MINUTES_PER_DAY } from '../../simulation/index.ts';
import type { ActivityTab, UiStore } from '../../store/uiStore.ts';

interface TabDef {
  id: ActivityTab;
  label: string;
  empty: string;
  select: (events: readonly SimEvent[]) => SimEvent[];
}

const TABS: TabDef[] = [
  {
    id: 'events',
    label: 'Village events',
    empty: 'Quiet morning. Give the villagers a few minutes to cause trouble.',
    select: (events) => events.filter((e) => e.kind !== 'rumor-shared' && e.kind !== 'panchayat-incident'),
  },
  {
    id: 'gossip',
    label: 'Gossip feed',
    empty: 'No rumors yet. Someone just has to see something first.',
    select: (events) => events.filter((e) => e.kind === 'rumor-shared'),
  },
  {
    id: 'panchayat',
    label: 'Panchayat',
    empty: 'No complaints filed. This will not last.',
    select: (events) => events.filter((e) => e.kind === 'panchayat-incident'),
  },
];

/** Three feeds sharing one panel: VillageEvents, GossipFeed and PanchayatEvents. */
export function BottomActivityPanel(ui: UiStore): Component {
  const tabButtons = TABS.map((tab) => {
    const button = h('button', { class: 'tab', type: 'button', role: 'tab' }, tab.label);
    button.addEventListener('click', () => ui.actions.setActivityTab(tab.id));
    return { tab, button };
  });
  const list = h('ul', { class: 'feed' });
  const el = h('section', { class: 'activity' }, h('div', { class: 'tabs', role: 'tablist' }, ...tabButtons.map((t) => t.button)), list);
  let lastKey = '';

  return {
    el,
    update({ snapshot, ui: state }: ViewContext) {
      for (const { tab, button } of tabButtons) button.setAttribute('aria-selected', String(tab.id === state.activityTab));
      const active = TABS.find((t) => t.id === state.activityTab) ?? TABS[0]!;
      const events = active.select(snapshot.recentEvents).slice(-40).reverse();
      const key = `${active.id}|${events[0]?.id ?? '-'}|${events.length}`;
      if (key === lastKey) return;
      lastKey = key;
      if (events.length === 0) {
        setChildren(list, [h('li', { class: 'muted' }, active.empty)]);
        return;
      }
      setChildren(
        list,
        events.map((e) =>
          h(
            'li',
            { class: 'feed__item' },
            h('small', null, `Day ${Math.floor(e.tick / MINUTES_PER_DAY) + 1} · ${formatClock(e.tick % MINUTES_PER_DAY)}`),
            h('span', null, e.summary),
          ),
        ),
      );
    },
    destroy: () => el.remove(),
  };
}
