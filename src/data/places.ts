import type { Place, PlaceKind, Point } from '../contracts/index.ts';

/** World size in world units. The renderer scales this to fit the screen. */
export const WORLD = { width: 960, height: 600 } as const;

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

function place(
  id: string,
  kind: PlaceKind,
  name: string,
  rect: Rect,
  entry: Point,
  spots: readonly Point[],
): Place {
  return { id, kind, name, ...rect, entry, spots };
}

const at = (x: number, y: number): Point => ({ x, y });

/**
 * The fifteen places of Phulera, laid out as in docs/game-design/WORLD_BIBLE.md.
 * Every villager lives in one of them. Abhishek lodges in the annex of the Panchayat Bhavan.
 */
export const PLACES: readonly Place[] = [
  place('panchayat-bhavan', 'panchayat', 'Panchayat Bhavan', { x: 390, y: 90, w: 180, h: 110 }, at(480, 206), [
    at(440, 214), at(520, 214), at(480, 222), at(412, 222), at(548, 222),
  ]),
  place('dubey-house', 'house', 'Dubey House', { x: 600, y: 95, w: 70, h: 55 }, at(635, 156), [
    at(618, 164), at(652, 164), at(635, 172),
  ]),
  place('school', 'school', 'Primary School', { x: 700, y: 100, w: 170, h: 100 }, at(785, 206), [
    at(750, 214), at(820, 214), at(785, 222), at(850, 222),
  ]),
  place('pani-chowk', 'water-tank', 'Water Tank', { x: 200, y: 125, w: 120, h: 100 }, at(260, 232), [
    at(238, 228), at(284, 228), at(260, 218), at(300, 224),
  ]),
  place('prahlad-house', 'house', 'Prahlad’s House', { x: 80, y: 150, w: 70, h: 55 }, at(115, 211), [
    at(100, 218), at(130, 218), at(115, 224),
  ]),
  place('square', 'square', 'Village Square', { x: 400, y: 250, w: 160, h: 120 }, at(480, 310), [
    at(450, 300), at(510, 300), at(440, 330), at(520, 332), at(480, 350), at(480, 276), at(430, 280), at(530, 280),
  ]),
  place('kirana', 'shop', 'Kirana Store', { x: 300, y: 265, w: 80, h: 55 }, at(340, 326), [
    at(325, 334), at(357, 334), at(340, 342),
  ]),
  place('chai-tapri', 'chai-tapri', 'Chai Tapri', { x: 610, y: 270, w: 70, h: 50 }, at(645, 326), [
    at(625, 334), at(668, 334), at(645, 344), at(600, 336), at(690, 340),
  ]),
  place('vikas-house', 'house', 'Vikas’s House', { x: 190, y: 300, w: 70, h: 50 }, at(225, 356), [
    at(210, 362), at(242, 362), at(225, 366),
  ]),
  place('binod-house', 'house', 'Binod’s House', { x: 70, y: 300, w: 80, h: 50 }, at(110, 356), [
    at(92, 362), at(128, 362), at(110, 368),
  ]),
  place('bus-stop', 'bus-stop', 'Bus Stop', { x: 860, y: 330, w: 70, h: 40 }, at(895, 376), [
    at(880, 378), at(912, 378), at(896, 384),
  ]),
  place('mla-kothi', 'house', 'MLA’s Kothi', { x: 800, y: 385, w: 70, h: 55 }, at(835, 374), [
    at(820, 380), at(852, 380), at(836, 390),
  ]),
  place('banrakas-house', 'house', 'Banrakas’s House', { x: 100, y: 430, w: 130, h: 70 }, at(165, 426), [
    at(140, 420), at(190, 420), at(165, 414), at(210, 420),
  ]),
  place('madhav-house', 'house', 'Madhav’s House', { x: 240, y: 432, w: 70, h: 55 }, at(275, 426), [
    at(260, 422), at(290, 422), at(275, 418),
  ]),
  place('village-fields', 'field', 'Village Fields', { x: 330, y: 450, w: 330, h: 130 }, at(480, 444), [
    at(420, 456), at(540, 456), at(480, 464), at(380, 470), at(600, 470),
  ]),
];

/** Dirt road polylines. Purely visual, but they match the walking graph below. */
export const ROAD_LINES: readonly (readonly Point[])[] = [
  [at(115, 232), at(785, 232)],
  [at(110, 372), at(895, 372)],
  [at(480, 206), at(480, 444)],
  [at(340, 326), at(340, 372)],
  [at(225, 356), at(225, 372)],
  [at(165, 372), at(165, 426)],
  [at(275, 372), at(275, 426)],
  [at(645, 326), at(645, 372)],
  [at(635, 156), at(635, 232)],
  [at(785, 206), at(785, 232)],
  [at(115, 211), at(115, 232)],
  [at(835, 374), at(835, 372)],
];

// ---------------------------------------------------------- walking graph

interface GraphNode {
  id: string;
  p: Point;
}

const NODES: readonly GraphNode[] = [
  { id: 'n-hr', p: at(115, 232) },
  { id: 'n-pc', p: at(260, 232) },
  { id: 'n-main', p: at(480, 232) },
  { id: 'n-ka', p: at(635, 232) },
  { id: 'n-sc', p: at(785, 232) },
  { id: 'sq', p: at(480, 310) },
  { id: 's-main', p: at(480, 372) },
  { id: 'w-work', p: at(110, 372) },
  { id: 'w-bank', p: at(165, 372) },
  { id: 'w-tail', p: at(225, 372) },
  { id: 'w-mad', p: at(275, 372) },
  { id: 'w-kir', p: at(340, 372) },
  { id: 'e-tapri', p: at(645, 372) },
  { id: 'e-kothi', p: at(835, 372) },
  { id: 'e-bus', p: at(895, 372) },
  { id: 'farm', p: at(480, 444) },
];

/** Place id to the graph node where its entry road meets the lanes. */
const PLACE_NODE: Record<string, string> = {
  'panchayat-bhavan': 'n-main',
  'dubey-house': 'n-ka',
  school: 'n-sc',
  'pani-chowk': 'n-pc',
  'prahlad-house': 'n-hr',
  square: 'sq',
  kirana: 'w-kir',
  'chai-tapri': 'e-tapri',
  'vikas-house': 'w-tail',
  'binod-house': 'w-work',
  'madhav-house': 'w-mad',
  'bus-stop': 'e-bus',
  'mla-kothi': 'e-kothi',
  'banrakas-house': 'w-bank',
  'village-fields': 'farm',
};

const EDGES: readonly (readonly [string, string])[] = [
  ['n-hr', 'n-pc'], ['n-pc', 'n-main'], ['n-main', 'n-ka'], ['n-ka', 'n-sc'],
  ['n-main', 'sq'], ['sq', 's-main'], ['s-main', 'farm'],
  ['w-work', 'w-bank'], ['w-bank', 'w-tail'], ['w-tail', 'w-mad'], ['w-mad', 'w-kir'], ['w-kir', 's-main'],
  ['s-main', 'e-tapri'], ['e-tapri', 'e-kothi'], ['e-kothi', 'e-bus'],
];

const nodeById = new Map(NODES.map((n) => [n.id, n]));
const adjacency = new Map<string, string[]>();
for (const [a, b] of EDGES) {
  adjacency.set(a, [...(adjacency.get(a) ?? []), b]);
  adjacency.set(b, [...(adjacency.get(b) ?? []), a]);
}

const dist = (a: Point, b: Point): number => Math.hypot(a.x - b.x, a.y - b.y);

/** Shortest road path between two graph nodes (Dijkstra on a tiny graph). */
function nodeRoute(from: string, to: string): string[] {
  const best = new Map<string, number>([[from, 0]]);
  const prev = new Map<string, string>();
  const open = new Set<string>([from]);
  while (open.size > 0) {
    let current = '';
    let currentCost = Infinity;
    for (const id of open) {
      const cost = best.get(id) ?? Infinity;
      if (cost < currentCost) {
        current = id;
        currentCost = cost;
      }
    }
    open.delete(current);
    if (current === to) break;
    const here = nodeById.get(current);
    if (!here) continue;
    for (const next of adjacency.get(current) ?? []) {
      const there = nodeById.get(next);
      if (!there) continue;
      const cost = currentCost + dist(here.p, there.p);
      if (cost < (best.get(next) ?? Infinity)) {
        best.set(next, cost);
        prev.set(next, current);
        open.add(next);
      }
    }
  }
  const route = [to];
  while (route[0] !== from) {
    const before = prev.get(route[0] as string);
    if (!before) return [from, to];
    route.unshift(before);
  }
  return route;
}

export function getPlace(id: string): Place | undefined {
  return PLACES.find((p) => p.id === id);
}

export function requirePlace(id: string): Place {
  const found = getPlace(id);
  if (!found) throw new Error(`Unknown place ${id}`);
  return found;
}

/** A standing spot at a place, picked by a stable index so people do not stack. */
export function placeSpot(place: Place, index: number): Point {
  const spot = place.spots[((index % place.spots.length) + place.spots.length) % place.spots.length];
  return spot ?? place.entry;
}

/**
 * Waypoints from a position to a spot at a place, following the roads.
 * The first waypoint is the nearest road node, the last is the spot.
 */
export function routeTo(from: Point, fromPlaceId: string | null, toPlaceId: string, spot: Point): Point[] {
  const dest = requirePlace(toPlaceId);
  const destNode = PLACE_NODE[toPlaceId] as string;
  let startNode: string;
  const waypoints: Point[] = [];
  if (fromPlaceId && PLACE_NODE[fromPlaceId]) {
    startNode = PLACE_NODE[fromPlaceId];
    if (fromPlaceId !== toPlaceId) waypoints.push(requirePlace(fromPlaceId).entry);
  } else {
    // Between places: join the road at the closest node.
    startNode = NODES.reduce((a, b) => (dist(a.p, from) <= dist(b.p, from) ? a : b)).id;
  }
  if (fromPlaceId === toPlaceId) return [spot];
  for (const id of nodeRoute(startNode, destNode)) waypoints.push((nodeById.get(id) as GraphNode).p);
  waypoints.push(dest.entry, spot);
  return waypoints;
}
