import type { Place, Point } from '../contracts/index.ts';

/** World size in world units. The renderer scales this to fit the screen. */
export const WORLD = { width: 960, height: 600 } as const;

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

const house = (n: number, x: number, y: number): Place => ({
  id: `home-${String(n).padStart(2, '0')}`,
  kind: 'house',
  name: `House ${n}`,
  x,
  y,
  w: 56,
  h: 44,
});

/**
 * Every place villagers can be. Eleven houses: the Pradhan and his wife share home-01.
 */
export const PLACES: readonly Place[] = [
  { id: 'panchayat', kind: 'panchayat', name: 'Gram Panchayat Bhavan', x: 390, y: 90, w: 180, h: 110 },
  { id: 'square', kind: 'square', name: 'Village Square', x: 400, y: 250, w: 160, h: 120 },
  { id: 'chai-tapri', kind: 'chai-tapri', name: 'Chai Tapri', x: 610, y: 270, w: 70, h: 50 },
  { id: 'kirana', kind: 'shop', name: 'Murari Kirana Store', x: 300, y: 265, w: 80, h: 55 },
  { id: 'water-tank', kind: 'water-tank', name: 'Water Tank', x: 240, y: 130, w: 60, h: 80 },
  { id: 'school', kind: 'school', name: 'Primary School', x: 700, y: 100, w: 170, h: 100 },
  { id: 'field-west', kind: 'field', name: 'West Fields', x: 40, y: 455, w: 280, h: 125 },
  { id: 'field-mid', kind: 'field', name: 'Middle Fields', x: 340, y: 455, w: 280, h: 125 },
  { id: 'field-east', kind: 'field', name: 'East Fields', x: 640, y: 455, w: 280, h: 125 },
  // West cluster
  house(1, 60, 90),
  house(2, 140, 90),
  house(3, 60, 170),
  house(4, 140, 170),
  house(5, 60, 250),
  house(6, 140, 250),
  // East cluster
  house(7, 730, 225),
  house(8, 810, 225),
  house(9, 730, 290),
  house(10, 810, 290),
  house(11, 730, 355),
];

/** Dirt roads. Purely visual, but villagers will path along them. */
export const ROADS: readonly Rect[] = [
  { x: 468, y: 200, w: 24, h: 232 },
  { x: 0, y: 410, w: 960, h: 22 },
  { x: 30, y: 335, w: 370, h: 16 },
  { x: 560, y: 335, w: 370, h: 16 },
];

export function getPlace(id: string): Place | undefined {
  return PLACES.find((place) => place.id === id);
}

/** Where a villager stands when "at" a place: just in front of it. */
export function placeEntry(place: Place): Point {
  return { x: place.x + place.w / 2, y: place.y + place.h + 8 };
}
