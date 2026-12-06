import type { NeedKey, TraitKey } from '../../contracts/index.ts';
import { h, setChildren, type Component, type ViewContext } from '../../lib/dom.ts';
import { VILLAGERS } from '../../data/villagers.ts';
import { getPlace } from '../../data/places.ts';

const NEED_LABELS: Record<NeedKey, string> = {
  hunger: 'Fed',
  energy: 'Rested',
  social: 'Company',
  purpose: 'Purpose',
  comfort: 'Comfort',
};
const TRAIT_LABELS: Record<TraitKey, string> = {
  sarcasm: 'Sarcasm',
  gossip: 'Gossip',
  temper: 'Temper',
  generosity: 'Generosity',
  ambition: 'Ambition',
  honesty: 'Honesty',
};

const meter = (label: string, value: number): HTMLElement => {
  const fill = h('span', { class: 'meter__fill' });
  fill.style.width = `${Math.round(value * 100)}%`;
  return h('div', { class: 'meter' }, h('span', { class: 'meter__label' }, label), h('span', { class: 'meter__track' }, fill));
};

export function VillagerProfile(): Component {
  const el = h('section', { class: 'card profile' });
  let lastKey = '';

  return {
    el,
    update({ snapshot, ui }: ViewContext) {
      const profile = VILLAGERS.find((v) => v.id === ui.selectedVillagerId);
      const state = snapshot.villagers.find((v) => v.id === ui.selectedVillagerId);
      if (!profile || !state) {
        if (lastKey !== 'none') {
          lastKey = 'none';
          setChildren(el, [
            h('h2', { class: 'panel-title' }, 'Nobody selected'),
            h('p', { class: 'muted' }, 'Click a villager on the map, or pick one from the list, to see who they are and how they feel.'),
          ]);
        }
        return;
      }
      const place = state.placeId ? getPlace(state.placeId) : undefined;
      const key = [
        profile.id,
        state.activity,
        place?.id ?? '-',
        state.mood.toFixed(2),
        Math.round(state.money),
        ...Object.values(state.needs).map((n) => n.toFixed(2)),
      ].join('|');
      if (key === lastKey) return;
      lastKey = key;

      const needKeys = Object.keys(NEED_LABELS) as NeedKey[];
      const traitKeys = Object.keys(TRAIT_LABELS) as TraitKey[];
      setChildren(el, [
        h('h2', { class: 'profile__name' }, profile.name),
        h('p', { class: 'profile__role' }, `${profile.occupation.replace(/-/g, ' ')} · age ${profile.age}`),
        h('p', { class: 'profile__bio' }, profile.bio),
        h('blockquote', { class: 'profile__quote' }, `“${profile.catchphrase}”`),
        h('p', { class: 'profile__now' }, `Right now: ${state.activity}${place ? ` at ${place.name}` : ''} · ₹${Math.round(state.money)}`),
        h('h3', { class: 'section-title' }, 'Needs'),
        ...needKeys.map((k) => meter(NEED_LABELS[k], state.needs[k])),
        h('h3', { class: 'section-title' }, 'Personality'),
        ...traitKeys.map((k) => meter(TRAIT_LABELS[k], profile.personality[k])),
      ]);
    },
    destroy: () => el.remove(),
  };
}
