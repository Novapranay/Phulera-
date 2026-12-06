/**
 * Tiny inline icon set, built with the DOM. No image files, no icon library.
 * Every icon is a 24x24 outline that takes its colour from the text colour.
 */
export type IconName =
  | 'sun' | 'moon' | 'cloud' | 'rain' | 'hot' | 'gear' | 'pause' | 'play' | 'close' | 'plus' | 'minus'
  | 'expand' | 'chevron' | 'bell' | 'chat' | 'gavel' | 'sparkles' | 'filter' | 'people' | 'megaphone'
  | 'leaf' | 'home' | 'calendar' | 'check' | 'info' | 'cup' | 'coin' | 'water' | 'book' | 'heart';

interface Shape {
  d: string;
  fill?: boolean;
}

const SHAPES: Record<IconName, readonly Shape[]> = {
  sun: [
    { d: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', fill: true },
    { d: 'M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1' },
  ],
  moon: [{ d: 'M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z', fill: true }],
  cloud: [{ d: 'M7 19a4 4 0 0 1-.6-8 5.6 5.6 0 0 1 10.8-1.2A4.6 4.6 0 0 1 17 19z', fill: true }],
  rain: [
    { d: 'M7 15a4 4 0 0 1-.6-8 5.6 5.6 0 0 1 10.8-1.2A4.6 4.6 0 0 1 17 15z', fill: true },
    { d: 'M8 18l-1 3M12 18l-1 3M16 18l-1 3' },
  ],
  hot: [
    { d: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', fill: true },
    { d: 'M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1' },
  ],
  gear: [
    {
      d: 'M12 2l1.6 2.7 3.1-.6.9 3 2.9 1.3-.7 3.1 2.2 2.2-2.2 2.2.7 3.1-2.9 1.3-.9 3-3.1-.6L12 22l-1.6-2.7-3.1.6-.9-3-2.9-1.3.7-3.1L1.9 12l2.2-2.2-.7-3.1 2.9-1.3.9-3 3.1.6zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
      fill: true,
    },
  ],
  pause: [{ d: 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z', fill: true }],
  play: [{ d: 'M8 5l11 7-11 7z', fill: true }],
  close: [{ d: 'M6 6l12 12M18 6L6 18' }],
  plus: [{ d: 'M12 5v14M5 12h14' }],
  minus: [{ d: 'M5 12h14' }],
  expand: [{ d: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5' }],
  chevron: [{ d: 'M9 5l7 7-7 7' }],
  bell: [{ d: 'M6 16v-5a6 6 0 1 1 12 0v5l2 2H4zM10 20.5a2 2 0 0 0 4 0', fill: true }],
  chat: [{ d: 'M4 5h16v11H10l-5 4v-4H4z', fill: true }],
  gavel: [{ d: 'M13 4.5l6.5 6.5-3 3L10 7.5zM10 9L3.5 15.5l3 3L13 12M4 21h10' }],
  sparkles: [
    { d: 'M11 3l2 5.5 5.5 2-5.5 2L11 18l-2-5.5L3.5 10.5 9 8.5zM19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z', fill: true },
  ],
  filter: [{ d: 'M4 5h16l-6 8v6l-4-2v-4z' }],
  people: [
    { d: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20a6 6 0 0 1 12 0zM17 10.5a2.5 2.5 0 1 0 0-5M16.5 14A5.5 5.5 0 0 1 21 20h-3', fill: true },
  ],
  megaphone: [{ d: 'M3 10v4h3l8 4V6L6 10zM17 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12', fill: true }],
  leaf: [{ d: 'M5 19C5 10 11 5 20 4c0 9-5 15-14 15zM5 19l8-8', fill: true }],
  home: [{ d: 'M3 11l9-8 9 8v9h-6v-6H9v6H3z', fill: true }],
  calendar: [{ d: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4' }],
  check: [{ d: 'M5 12.5l4.5 4.5L19 7.5' }],
  info: [{ d: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v5M12 7.6h.01' }],
  cup: [{ d: 'M5 8h11v6a5 5 0 0 1-5 5H10a5 5 0 0 1-5-5zM16 9h2a2.5 2.5 0 0 1 0 5h-2M8 3v2M12 3v2' }],
  coin: [{ d: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9.5 9.5h4a1.5 1.5 0 0 1 0 3h-3a1.5 1.5 0 0 0 0 3h4' }],
  water: [{ d: 'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z', fill: true }],
  book: [{ d: 'M4 5c3-1 6-1 8 1 2-2 5-2 8-1v13c-3-1-6-1-8 1-2-2-5-2-8-1z' }],
  heart: [{ d: 'M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z', fill: true }],
};

const NS = 'http://www.w3.org/2000/svg';

export function icon(name: IconName, size = 20): SVGSVGElement {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', `icon icon--${name}`);
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('fill', 'none');
  for (const shape of SHAPES[name]) {
    const path = document.createElementNS(NS, 'path');
    path.setAttribute('d', shape.d);
    path.setAttribute('fill-rule', 'evenodd');
    if (shape.fill) path.setAttribute('fill', 'currentColor');
    svg.append(path);
  }
  return svg;
}
