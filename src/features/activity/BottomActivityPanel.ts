import type { SimEvent, SimEventKind } from '../../contracts/index.ts';
import { h, type Component, type ViewContext } from '../../lib/dom.ts';
import { icon, type IconName } from '../../lib/icons.ts';
import { formatClock } from '../../simulation/index.ts';
import type { ActivityTab, UiStore } from '../../store/uiStore.ts';
import { PulseMeters } from '../profile/PulseMeters.ts';
import { CALENDAR_VIEW, formatCalendarEntry } from './calendarView.ts';

const TABS: readonly { id: ActivityTab; label: string; icon: IconName }[] = [
  { id: 'events', label: 'Village Events', icon: 'bell' },
  { id: 'gossip', label: 'Gossip Feed', icon: 'chat' },
  { id: 'panchayat', label: 'Panchayat', icon: 'gavel' },
  { id: 'highlights', label: 'Highlights', icon: 'sparkles' },
];

const KIND_ICON: Record<SimEventKind, IconName> = {
  'day-started': 'sun',
  weather: 'rain',
  moved: 'home',
  work: 'gavel',
  meal: 'cup',
  conversation: 'chat',
  trade: 'coin',
  argument: 'megaphone',
  reconciliation: 'heart',
  'rumor-shared': 'sparkles',
  'panchayat-incident': 'gavel',
  issue: 'water',
};

function eventRow(event: SimEvent): HTMLElement {
  const minute = ((event.tick % 1440) + 1440) % 1440;
  const day = Math.floor(event.tick / 1440) + 1;
  return h(
    'li',
    { class: `feed__item feed__item--${event.kind}${event.importance >= 0.6 ? ' feed__item--big' : ''}` },
    h('span', { class: 'feed__time' }, formatClock(minute), h('small', null, `Day ${day}`)),
    h('span', { class: 'feed__icon' }, icon(KIND_ICON[event.kind], 20)),
    h('span', { class: 'feed__text' }, event.summary),
  );
}

/** Village events, gossip, the Panchayat and highlights, plus the card for the loudest open problem. */
export function BottomActivityPanel(ui: UiStore): Component {
  const tabButtons = TABS.map((tab) => {
    const button = h('button', { class: 'tab tab--feed', type: 'button', role: 'tab' }, icon(tab.icon, 20), tab.label);
    button.addEventListener('click', () => ui.actions.setActivityTab(tab.id));
    return { id: tab.id, button };
  });
  const tabs = h('nav', { class: 'tabs tabs--feed', role: 'tablist' }, ...tabButtons.map((t) => t.button));

  const feed = h('ul', { class: 'feed' });
  const pulse = PulseMeters();
  const panchayat = h('div', { class: 'panchayat' }, h('h3', { class: 'section-title' }, 'How the village is doing'), pulse.el, h('h3', { class: 'section-title' }, 'Coming up'), h('ul', { class: 'upcoming' }), h('h3', { class: 'section-title' }, 'Open problems'), h('ul', { class: 'issues' }));
  const upcoming = panchayat.querySelector('.upcoming') as HTMLElement;
  const issueList = panchayat.querySelector('.issues') as HTMLElement;
  const body = h('div', { class: 'activity__body' }, feed, panchayat);

  const issueTitle = h('strong', { class: 'issue__title' });
  const issueText = h('p', { class: 'issue__text' });
  const issueBar = h('i', { class: 'issue__fill' });
  const issueNext = h('button', { class: 'issue__next', type: 'button', 'aria-label': 'Next problem', title: 'Next problem' }, icon('chevron', 18));
  issueNext.addEventListener('click', () => ui.actions.cycleIssue());
  const issueCard = h(
    'aside',
    { class: 'issue' },
    h('span', { class: 'issue__icon' }, icon('megaphone', 26)),
    h('div', { class: 'issue__body' }, h('p', { class: 'issue__label' }, 'Ongoing Issue'), issueTitle, issueText, h('span', { class: 'issue__bar', title: 'Progress towards a fix' }, issueBar)),
    issueNext,
  );

  const el = h('section', { class: 'activity panel' }, h('div', { class: 'activity__main' }, tabs, body), issueCard);

  let lastFeedKey = '';
  let lastPanchayatKey = '';
  let lastIssueKey = '';

  return {
    el,
    update(ctx: ViewContext) {
      const { snapshot, ui: state } = ctx;
      for (const { id, button } of tabButtons) {
        button.classList.toggle('tab--active', state.activityTab === id);
        button.setAttribute('aria-selected', String(state.activityTab === id));
      }
      const isPanchayat = state.activityTab === 'panchayat';
      feed.hidden = isPanchayat;
      panchayat.hidden = !isPanchayat;

      if (isPanchayat) {
        pulse.update(ctx);
        const key = `${snapshot.day}|${Math.floor(snapshot.minuteOfDay / 30)}|${snapshot.issues.map((i) => `${i.resolved}${Math.round(i.progress * 20)}`).join('')}`;
        if (key !== lastPanchayatKey) {
          lastPanchayatKey = key;
          upcoming.replaceChildren(
            ...CALENDAR_VIEW(snapshot)
              .slice(0, 4)
              .map((entry) => h('li', null, h('strong', null, formatCalendarEntry(entry, snapshot)), h('span', null, entry.title))),
          );
          issueList.replaceChildren(
            ...snapshot.issues.map((i) =>
              h('li', { class: i.resolved ? 'issue-row issue-row--done' : 'issue-row' }, h('strong', null, i.title), h('span', null, i.resolved ? 'Resolved. ' + i.text : i.text)),
            ),
          );
        }
      } else {
        const events = snapshot.recentEvents.filter((e) => {
          if (state.activityTab === 'gossip') return e.kind === 'rumor-shared';
          if (state.activityTab === 'highlights') return e.importance >= 0.6;
          return e.importance >= 0.1;
        });
        const latest = events[events.length - 1];
        const key = `${state.activityTab}|${events.length}|${latest?.id ?? ''}`;
        if (key !== lastFeedKey) {
          lastFeedKey = key;
          const shown = events.slice(-60).reverse();
          if (shown.length === 0) {
            const text =
              state.activityTab === 'gossip'
                ? 'No gossip yet. Give Ramesh a few minutes.'
                : state.activityTab === 'highlights'
                  ? 'Quiet morning. Give the villagers a few minutes to cause trouble.'
                  : 'The village is just waking up.';
            feed.replaceChildren(h('li', { class: 'feed__empty' }, text));
          } else {
            feed.replaceChildren(...shown.map(eventRow));
          }
        }
      }

      // The loudest open problem. The chevron cycles through the others.
      const open = snapshot.issues.filter((i) => !i.resolved).sort((a, b) => b.severity - a.severity);
      const issue = open.length > 0 ? open[state.issueIndex % open.length] : undefined;
      const issueKey = `${issue?.id ?? 'none'}|${issue?.text ?? ''}|${Math.round((issue?.progress ?? 0) * 50)}|${open.length}`;
      if (issueKey !== lastIssueKey) {
        lastIssueKey = issueKey;
        if (issue) {
          issueTitle.textContent = issue.title;
          issueText.textContent = issue.text;
          issueBar.style.width = `${Math.max(4, Math.round(issue.progress * 100))}%`;
        } else {
          issueTitle.textContent = 'All quiet';
          issueText.textContent = 'Every open problem has been dealt with. Enjoy it. It will not last.';
          issueBar.style.width = '100%';
        }
        issueNext.hidden = open.length < 2;
      }
    },
    destroy: () => {
      pulse.destroy();
      el.remove();
    },
  };
}
