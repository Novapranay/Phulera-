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
        'Twelve villagers. A Pradhan with a secret, and a Pradhan-pati who says “ho jayega”. A Sachiv studying for his way out. Banrakas counting votes. A water tank that has been dry for nineteen days.',
      ),
      h('p', { class: 'intro__text' }, 'Nobody is scripted. They work, drink chai, fall out, make up and pass on rumours that change with every telling. Click anyone to see how they feel about the rest, and read the diary they wrote from what really happened.'),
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
