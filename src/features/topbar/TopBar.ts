import type { SimSpeed, WeatherKind } from '../../contracts/index.ts';
import { h, type Component, type ViewContext } from '../../lib/dom.ts';
import { icon, type IconName } from '../../lib/icons.ts';
import { WEATHER_NAMES, dateLabel, formatClock, periodOf, seasonLabel, WEEKDAY_NAMES } from '../../simulation/index.ts';
import type { UiStore } from '../../store/uiStore.ts';

const SPEEDS: readonly SimSpeed[] = [1, 2, 4];

const WEATHER_ICONS: Record<WeatherKind, IconName> = {
  clear: 'sun',
  hot: 'hot',
  cloudy: 'cloud',
  'light-rain': 'rain',
  rain: 'rain',
};

export interface TopBarActions {
  restart(): void;
}

/** Yellow road-sign brand board, clock, weather, and the play controls. */
export function TopBar(ui: UiStore, actions: TopBarActions): Component {
  const brand = h(
    'div',
    { class: 'brand' },
    h('h1', { class: 'brand__name' }, 'Phulera'),
    h('p', { class: 'brand__tag' }, 'ग्राम पंचायत', icon('leaf', 12), 'A Living Village'),
  );

  const clockIcon = h('span', { class: 'clock-card__icon' });
  const clockTime = h('strong', { class: 'clock-card__time' });
  const clockSub = h('span', { class: 'clock-card__sub' });
  const clock = h('div', { class: 'clock-card', role: 'timer' }, clockIcon, h('div', null, clockTime, clockSub));

  const weatherIcon = h('span', { class: 'weather-card__icon' });
  const weatherName = h('strong', { class: 'weather-card__name' });
  const weatherTemp = h('span', { class: 'weather-card__temp' });
  const weather = h('div', { class: 'weather-card' }, weatherIcon, h('div', null, weatherName, weatherTemp));

  const pauseButton = h('button', { class: 'ctl ctl--pause', type: 'button', 'aria-label': 'Pause' });
  pauseButton.addEventListener('click', () => ui.actions.togglePause());

  const speedButtons = SPEEDS.map((speed) => {
    const button = h('button', { class: 'ctl-speed', type: 'button', 'aria-label': `Speed ${speed}x` }, `${speed}x`);
    button.addEventListener('click', () => ui.actions.setSpeed(speed));
    return { speed, button };
  });
  const speedGroup = h('div', { class: 'ctl-group', role: 'group', 'aria-label': 'Speed' }, ...speedButtons.map((s) => s.button));

  // Settings: restart and replay the intro. Restart asks twice so it is never an accident.
  const restartButton = h('button', { class: 'menu__item menu__item--danger', type: 'button' }, 'Restart the village');
  const introButton = h('button', { class: 'menu__item', type: 'button' }, 'Replay the intro');
  const menu = h('div', { class: 'menu', hidden: '' }, introButton, restartButton);
  const gear = h('button', { class: 'ctl ctl--gear', type: 'button', 'aria-label': 'Settings', 'aria-haspopup': 'true' }, icon('gear', 26));
  const settings = h('div', { class: 'settings' }, gear, menu);
  let armed = false;
  const disarm = (): void => {
    armed = false;
    restartButton.textContent = 'Restart the village';
  };
  gear.addEventListener('click', (event) => {
    event.stopPropagation();
    menu.toggleAttribute('hidden');
    disarm();
  });
  introButton.addEventListener('click', () => {
    menu.setAttribute('hidden', '');
    ui.actions.showIntro();
  });
  restartButton.addEventListener('click', () => {
    if (!armed) {
      armed = true;
      restartButton.textContent = 'Click again to erase this village';
      return;
    }
    menu.setAttribute('hidden', '');
    disarm();
    actions.restart();
  });
  menu.addEventListener('click', (event) => event.stopPropagation());
  const closeMenu = (): void => {
    menu.setAttribute('hidden', '');
    disarm();
  };
  document.addEventListener('click', closeMenu);

  const el = h('header', { class: 'topbar' }, brand, h('div', { class: 'topbar__center' }, clock, weather), h('div', { class: 'topbar__controls' }, pauseButton, speedGroup, settings));

  let lastPeriod = '';
  let lastWeather = '';
  let lastPaused: boolean | null = null;

  return {
    el,
    update({ snapshot, ui: state }: ViewContext) {
      const period = periodOf(snapshot.minuteOfDay);
      const night = period === 'night';
      if (period !== lastPeriod) {
        lastPeriod = period;
        clockIcon.replaceChildren(icon(night ? 'moon' : 'sun', 30));
        clockIcon.dataset.night = String(night);
      }
      clockTime.textContent = `Day ${snapshot.day}, ${formatClock(snapshot.minuteOfDay)}`;
      clockSub.replaceChildren(
        icon('leaf', 13),
        `${WEEKDAY_NAMES[snapshot.weekday]} ${dateLabel(snapshot.day)} · ${seasonLabel(snapshot.day)}`,
      );

      const key = `${snapshot.weather.kind}`;
      if (key !== lastWeather) {
        lastWeather = key;
        weatherIcon.replaceChildren(icon(WEATHER_ICONS[snapshot.weather.kind], 32));
        weatherIcon.dataset.kind = snapshot.weather.kind;
      }
      weatherName.textContent = WEATHER_NAMES[snapshot.weather.kind];
      weatherTemp.textContent = `${snapshot.weather.tempC}°C`;

      const paused = state.paused || state.introOpen;
      if (paused !== lastPaused) {
        lastPaused = paused;
        pauseButton.replaceChildren(icon(paused ? 'play' : 'pause', 26));
        pauseButton.setAttribute('aria-label', paused ? 'Play' : 'Pause');
        pauseButton.setAttribute('aria-pressed', String(paused));
      }
      for (const { speed, button } of speedButtons) button.setAttribute('aria-pressed', String(state.speed === speed));
    },
    destroy: () => {
      document.removeEventListener('click', closeMenu);
      el.remove();
    },
  };
}
