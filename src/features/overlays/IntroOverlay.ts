import { h, type Component, type ViewContext } from '../../lib/dom.ts';
import type { UiStore } from '../../store/uiStore.ts';

/**
 * The title screen. The village stays paused behind it until the player enters.
 */
export function IntroOverlay(ui: UiStore): Component {
  const enter = h('button', { class: 'btn btn--primary', type: 'button' }, 'Enter Phulera');
  enter.addEventListener('click', () => ui.actions.dismissIntro());

  const el = h(
    'div',
    { class: 'intro', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Welcome to Phulera' },
    h(
      'div',
      { class: 'intro__card' },
      h('p', { class: 'intro__eyebrow' }, 'ग्राम पंचायत'),
      h('h1', { class: 'intro__title' }, 'फुलेरा'),
      h('p', { class: 'intro__subtitle' }, 'Phulera · A Gram Panchayat Simulator'),
      h(
        'p',
        { class: 'intro__text' },
        'Twelve villagers. One Pradhan with big plans. One Sachiv with a transfer application. Zero working water tank schedules.',
      ),
      h('p', { class: 'intro__text' }, 'Nobody is scripted. Watch them meet, trade, quarrel and spread rumors. Click anyone to read their diary.'),
      enter,
      h('p', { class: 'intro__hint' }, 'Any resemblance to your own village is purely a coincidence.'),
    ),
  );

  return {
    el,
    update({ ui: state }: ViewContext) {
      el.hidden = !state.introOpen;
    },
    destroy: () => el.remove(),
  };
}
