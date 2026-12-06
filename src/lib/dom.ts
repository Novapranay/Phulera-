import type { WorldSnapshot } from '../contracts/index.ts';
import type { UiState } from '../store/uiStore.ts';

/** What every panel receives when the app refreshes the view. */
export interface ViewContext {
  snapshot: WorldSnapshot;
  ui: UiState;
}

/** A piece of UI. Parents create children, call update(), and destroy() them. */
export interface Component {
  readonly el: HTMLElement;
  update(ctx: ViewContext): void;
  destroy(): void;
}

type Child = Node | string | null | undefined | false;

/** Small DOM builder. Text children are always set as text, never as HTML. */
export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Record<string, string> | null = null,
  ...children: Child[]
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  if (attrs) {
    for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, value);
  }
  for (const child of children) {
    if (child === null || child === undefined || child === false) continue;
    el.append(typeof child === 'string' ? document.createTextNode(child) : child);
  }
  return el;
}

/** Replace all children of an element. */
export function setChildren(el: HTMLElement, children: Child[]): void {
  el.replaceChildren(
    ...children
      .filter((c): c is Node | string => c !== null && c !== undefined && c !== false)
      .map((c) => (typeof c === 'string' ? document.createTextNode(c) : c)),
  );
}
