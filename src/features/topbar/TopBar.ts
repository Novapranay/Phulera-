import type { SimSpeed } from '../../contracts/index.ts';
import { h, type Component, type ViewContext } from '../../lib/dom.ts';
import { formatClock, periodOf } from '../../simulation/index.ts';
import type { UiStore } from '../../store/uiStore.ts';

const SPEEDS: SimSpeed[] = [1, 2, 4];
const PERIOD_ICON = { night: '🌙', morning: '🌅', afternoon: '☀️', evening: '🌇' } as const;

export function TopBar(ui: UiStore): Component {
  const title = h('h1', { class: 'topbar__title' }, 'फुलेरा ', h('span', null, 'Phulera'));
  const clock = h('div', { class: 'topbar__clock' });
  const pause = h('button', { class: 'btn', type: 'button' });
  pause.addEventListener('click', () => ui.actions.togglePause());

  const speedButtons = SPEEDS.map((speed) => {
    const button = h('button', { class: 'btn btn--speed', type: 'button', 'aria-label': `Speed ${speed}x` }, `${speed}x`);
    button.addEventListener('click', () => ui.actions.setSpeed(speed));
    return { speed, button };
  });

  const el = h(
    'header',
    { class: 'topbar' },
    title,
    clock,
    h('div', { class: 'topbar__controls' }, pause, ...speedButtons.map((s) => s.button)),
  );

  return {
    el,
    update({ snapshot, ui: state }: ViewContext) {
      const day = `Day ${snapshot.day}`;
      const time = formatClock(snapshot.minuteOfDay);
      clock.textContent = `${PERIOD_ICON[periodOf(snapshot.minuteOfDay)]}  ${day} · ${time}`;
      pause.textContent = state.paused ? '▶ Resume' : '⏸ Pause';
      pause.setAttribute('aria-pressed', String(state.paused));
      for (const { speed, button } of speedButtons) {
        button.setAttribute('aria-pressed', String(state.speed === speed));
      }
    },
    destroy: () => el.remove(),
  };
}
