import type { VillagerState } from '../contracts/index.ts';

/** World units per tick. A tick is one game minute, so villagers stroll quickly to stay watchable. */
export const WALK_SPEED = 6.5;

/** Advance along the path. Returns true if the villager just arrived at the end of a trip. */
export function stepMovement(v: VillagerState): boolean {
  if (v.path.length === 0) return false;
  let budget = WALK_SPEED;
  while (budget > 0 && v.path.length > 0) {
    const next = v.path[0] as { x: number; y: number };
    const dx = next.x - v.position.x;
    const dy = next.y - v.position.y;
    const distance = Math.hypot(dx, dy);
    if (distance <= budget) {
      v.position = { x: next.x, y: next.y };
      v.path.shift();
      budget -= distance;
    } else {
      v.position = { x: v.position.x + (dx / distance) * budget, y: v.position.y + (dy / distance) * budget };
      if (Math.abs(dx) > 0.5) v.facing = dx > 0 ? 1 : -1;
      budget = 0;
    }
  }
  if (v.path.length === 0 && v.destinationId) {
    v.placeId = v.destinationId;
    v.destinationId = null;
    return true;
  }
  return false;
}
