import type { Activity, Feeling, ScheduleBlock, VillagerProfile as Profile, VillagerState } from '../../contracts/index.ts';
import { getPlace } from '../../data/places.ts';
import { VILLAGERS } from '../../data/villagers.ts';
import { h, type Component, type ViewContext } from '../../lib/dom.ts';
import { icon, type IconName } from '../../lib/icons.ts';
import { formatClock, planFor } from '../../simulation/index.ts';
import type { ProfileTab, UiStore } from '../../store/uiStore.ts';
import { FEELING_COLORS, FEELING_LABELS, FEELING_REASONS, MoodFaceCanvas, drawMoodFace, drawPortrait } from '../portrait/portrait.ts';
import { DiaryPanel } from './DiaryPanel.ts';
import { MemoryTimeline } from './MemoryTimeline.ts';
import { RelationshipPanel } from './RelationshipPanel.ts';

const TABS: readonly { id: ProfileTab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'relationships', label: 'Relationships' },
  { id: 'diary', label: 'Diary' },
  { id: 'memories', label: 'Memories' },
];

const ACTIVITY_ICONS: Record<Activity, IconName> = {
  idle: 'leaf',
  sleeping: 'moon',
  walking: 'home',
  working: 'gavel',
  eating: 'cup',
  chatting: 'chat',
  arguing: 'megaphone',
  gossiping: 'sparkles',
};

function phase(minute: number): string {
  if (minute < 12 * 60) return 'Morning';
  if (minute < 17 * 60) return 'Afternoon';
  if (minute < 21 * 60) return 'Evening';
  return 'Night';
}

function needColor(value: number): string {
  if (value > 0.6) return '#6fae45';
  if (value > 0.4) return '#e2b23a';
  if (value > 0.25) return '#e98a3a';
  return '#d9534a';
}

/** Merge neighbouring blocks that share a label, then show the five around "now". */
function planWindow(blocks: ScheduleBlock[], minute: number): ScheduleBlock[] {
  const merged: ScheduleBlock[] = [];
  for (const b of blocks) {
    const last = merged[merged.length - 1];
    if (last && last.label === b.label && last.placeId === b.placeId) merged[merged.length - 1] = { ...last, to: b.to };
    else merged.push(b);
  }
  const meaningful = merged.filter((b) => b.to - b.from >= 40);
  const current = meaningful.findIndex((b) => minute >= b.from && minute < b.to);
  const pivot = current >= 0 ? current : Math.max(0, meaningful.findIndex((b) => b.from > minute) - 1);
  const start = Math.max(0, Math.min(pivot - 1, meaningful.length - 5));
  return meaningful.slice(start, start + 5);
}

function Overview(): { el: HTMLElement; update(profile: Profile, v: VillagerState, ctx: ViewContext): void } {
  const moodFace = MoodFaceCanvas('content', 34);
  const moodLabel = h('strong', { class: 'chip__label' });
  const moodInfo = h('span', { class: 'chip__info' }, icon('info', 14));
  const moodChip = h('div', { class: 'chip chip--mood' }, moodFace, moodLabel, moodInfo);

  const needDefs = [
    { key: 'hunger', label: 'Hunger', icon: 'cup' as IconName },
    { key: 'energy', label: 'Energy', icon: 'sparkles' as IconName },
    { key: 'social', label: 'Social', icon: 'chat' as IconName },
    { key: 'happiness', label: 'Happiness', icon: 'heart' as IconName },
  ] as const;
  const needFills = needDefs.map(() => h('i', { class: 'need__fill' }));
  const needValues = needDefs.map(() => h('span', { class: 'need__value' }));
  const needsRows = needDefs.map((d, i) =>
    h('div', { class: 'need' }, icon(d.icon, 16), h('span', { class: 'need__label' }, d.label), h('span', { class: 'need__bar' }, needFills[i]), needValues[i]),
  );

  const activityIcon = h('span', { class: 'doing__icon' });
  const activityText = h('p', { class: 'doing__text' });
  const activityPlace = h('p', { class: 'muted' });

  const plan = h('ul', { class: 'plan' });
  const goal = h('p', { class: 'mind__text' });
  const worry = h('p', { class: 'mind__text' });
  const purse = h('p', { class: 'muted' });
  const quote = h('p', { class: 'quote' });
  const bio = h('p', { class: 'bio' });

  const el = h(
    'div',
    { class: 'overview' },
    h('div', { class: 'overview__top' },
      h('section', { class: 'card card--mood' }, h('h3', { class: 'card__title' }, 'Current Mood'), moodChip),
      h('section', { class: 'card card--needs' }, h('h3', { class: 'card__title' }, 'Needs'), ...needsRows),
    ),
    h('section', { class: 'card card--activity' }, h('h3', { class: 'card__title' }, 'Current Activity'), h('div', { class: 'doing' }, activityIcon, h('div', null, activityText, activityPlace))),
    h('section', { class: 'card' }, h('h3', { class: 'card__title' }, 'Today’s Plan'), plan),
    h('section', { class: 'card card--mind' }, h('h3', { class: 'card__title' }, 'On their mind'),
      h('div', { class: 'mind' }, h('strong', null, 'Wants'), goal),
      h('div', { class: 'mind' }, h('strong', null, 'Worries'), worry),
      purse,
    ),
    h('section', { class: 'card card--bio' }, bio, quote),
  );

  let lastFeeling: Feeling | null = null;
  let lastKey = '';
  return {
    el,
    update(profile, v, { snapshot }) {
      if (v.feeling !== lastFeeling) {
        lastFeeling = v.feeling;
        drawMoodFace(moodFace, v.feeling, 34);
        moodLabel.textContent = FEELING_LABELS[v.feeling];
        (moodChip as HTMLElement).style.setProperty('--chip', FEELING_COLORS[v.feeling]);
      }
      moodInfo.title = `${FEELING_REASONS[v.feeling]}${v.worry > 0.5 ? ' Worry is running high.' : ''}`;

      const values = [v.needs.hunger, v.needs.energy, v.needs.social, v.mood];
      values.forEach((value, i) => {
        const pct = Math.round(value * 100);
        (needFills[i] as HTMLElement).style.width = `${pct}%`;
        (needFills[i] as HTMLElement).style.background = needColor(value);
        (needValues[i] as HTMLElement).textContent = `${pct}%`;
      });

      activityIcon.replaceChildren(icon(ACTIVITY_ICONS[v.activity], 24));
      activityText.textContent = v.doing;
      const place = v.placeId ? getPlace(v.placeId) : v.destinationId ? getPlace(v.destinationId) : undefined;
      activityPlace.textContent = v.activity === 'walking' ? 'On the road' : place ? place.name : '';

      goal.textContent = profile.goal;
      worry.textContent = profile.worry;
      purse.textContent = `Carrying ₹${v.money.toLocaleString('en-IN')}`;
      quote.textContent = `“${profile.catchphrase}”`;
      bio.textContent = profile.bio;

      const blocks = planWindow(planFor(profile, snapshot.weekday), snapshot.minuteOfDay);
      const key = `${profile.id}|${blocks.map((b) => `${b.from}${b.label}${snapshot.minuteOfDay >= b.to ? 'd' : snapshot.minuteOfDay >= b.from ? 'c' : 'p'}`).join(',')}`;
      if (key !== lastKey) {
        lastKey = key;
        plan.replaceChildren(
          ...blocks.map((b) => {
            const done = snapshot.minuteOfDay >= b.to;
            const current = !done && snapshot.minuteOfDay >= b.from;
            const mark = h('span', { class: `plan__mark${done ? ' plan__mark--done' : current ? ' plan__mark--now' : ''}` }, done ? icon('check', 13) : null);
            return h(
              'li',
              { class: `plan__item${current ? ' plan__item--now' : ''}${done ? ' plan__item--done' : ''}` },
              mark,
              h('span', { class: 'plan__text' }, h('b', null, `${phase(b.from)}: `), b.label, current ? h('em', null, ' (in progress)') : null),
              h('span', { class: 'plan__time' }, formatClock(b.from)),
            );
          }),
        );
      }
    },
  };
}

/** Header, tabs and the four tab bodies for the selected villager. */
export function VillagerProfile(ui: UiStore): Component {
  const portrait = document.createElement('canvas');
  portrait.className = 'profile__portrait';
  const name = h('h2', { class: 'profile__name' });
  const role = h('p', { class: 'profile__role' });
  const age = h('span', { class: 'chip chip--plain' });
  const home = h('span', { class: 'chip chip--plain' });
  const close = h('button', { class: 'close-btn', type: 'button', 'aria-label': 'Close profile' }, icon('close', 20));
  close.addEventListener('click', () => ui.actions.selectVillager(null));

  const header = h('header', { class: 'profile__head' }, portrait, h('div', { class: 'profile__id' }, name, role, h('div', { class: 'profile__chips' }, age, home)), close);

  const tabButtons = TABS.map((tab) => {
    const button = h('button', { class: 'tab', type: 'button', role: 'tab' }, tab.label);
    button.addEventListener('click', () => ui.actions.setProfileTab(tab.id));
    return { id: tab.id, button };
  });
  const tabs = h('nav', { class: 'tabs', role: 'tablist' }, ...tabButtons.map((t) => t.button));

  const overview = Overview();
  const relationships = RelationshipPanel(ui);
  const diary = DiaryPanel();
  const memories = MemoryTimeline();
  const bodies: Record<ProfileTab, HTMLElement> = {
    overview: overview.el,
    relationships: relationships.el,
    diary: diary.el,
    memories: memories.el,
  };
  const body = h('div', { class: 'profile__body' }, overview.el, relationships.el, diary.el, memories.el);
  const el = h('section', { class: 'profile' }, header, tabs, body);

  let lastId = '';
  let lastFeeling: Feeling | null = null;
  return {
    el,
    update(ctx: ViewContext) {
      const id = ctx.ui.selectedVillagerId;
      const profile = VILLAGERS.find((v) => v.id === id);
      const v = ctx.snapshot.villagers.find((x) => x.id === id);
      if (!profile || !v) return;
      if (profile.id !== lastId || v.feeling !== lastFeeling) {
        lastId = profile.id;
        lastFeeling = v.feeling;
        drawPortrait(portrait, profile.look, 92, v.feeling);
      }
      name.textContent = profile.name;
      role.textContent = profile.role;
      age.textContent = `Age ${profile.age}`;
      home.textContent = getPlace(profile.homeId)?.name ?? '';

      for (const { id: tabId, button } of tabButtons) {
        const active = ctx.ui.profileTab === tabId;
        button.classList.toggle('tab--active', active);
        button.setAttribute('aria-selected', String(active));
      }
      for (const key of Object.keys(bodies) as ProfileTab[]) (bodies[key] as HTMLElement).hidden = key !== ctx.ui.profileTab;

      switch (ctx.ui.profileTab) {
        case 'overview':
          overview.update(profile, v, ctx);
          break;
        case 'relationships':
          relationships.update(ctx);
          break;
        case 'diary':
          diary.update(ctx);
          break;
        case 'memories':
          memories.update(ctx);
          break;
      }
    },
    destroy: () => {
      relationships.destroy();
      diary.destroy();
      memories.destroy();
      el.remove();
    },
  };
}
