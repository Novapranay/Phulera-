import { h, type Component, type ViewContext } from '../../lib/dom.ts';
import { DiaryPanel } from './DiaryPanel.ts';
import { MemoryTimeline } from './MemoryTimeline.ts';
import { RelationshipPanel } from './RelationshipPanel.ts';
import { VillagerProfile } from './VillagerProfile.ts';

export function RightSidebar(): Component {
  const children: Component[] = [VillagerProfile(), RelationshipPanel(), DiaryPanel(), MemoryTimeline()];
  const el = h('aside', { class: 'sidebar sidebar--right' }, ...children.map((c) => c.el));

  return {
    el,
    update: (ctx: ViewContext) => children.forEach((c) => c.update(ctx)),
    destroy: () => {
      children.forEach((c) => c.destroy());
      el.remove();
    },
  };
}
