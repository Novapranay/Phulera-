import { h, type Component, type ViewContext } from '../../lib/dom.ts';

/** Three read-outs for how the village is doing: Progress, Trust, Harmony. */
export function PulseMeters(): Component {
  const defs = [
    { key: 'progress', label: 'Progress', hint: 'Open problems getting fixed' },
    { key: 'trust', label: 'Trust', hint: 'How much people trust each other' },
    { key: 'harmony', label: 'Harmony', hint: 'Fewer fights, more tea' },
  ] as const;
  const fills = defs.map(() => h('i', { class: 'meter__fill' }));
  const values = defs.map(() => h('span', { class: 'meter__value' }));
  const el = h(
    'div',
    { class: 'pulse' },
    ...defs.map((d, i) =>
      h('div', { class: 'meter', title: d.hint }, h('span', { class: 'meter__label' }, d.label), h('span', { class: 'meter__bar' }, fills[i]), values[i]),
    ),
  );
  return {
    el,
    update({ snapshot }: ViewContext) {
      defs.forEach((d, i) => {
        const v = snapshot.pulse[d.key];
        (fills[i] as HTMLElement).style.width = `${Math.round(v * 100)}%`;
        (values[i] as HTMLElement).textContent = `${Math.round(v * 100)}%`;
      });
    },
    destroy: () => el.remove(),
  };
}
