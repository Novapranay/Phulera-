export interface Daylight {
  /** 0 = full daylight, 1 = deepest night. */
  darkness: number;
  /** 0..1 golden-hour warmth, strongest at dawn and dusk. */
  warmth: number;
}

const NIGHT_DARKNESS = 1;

const smooth = (edge0: number, edge1: number, x: number): number => {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
};

/**
 * Day and night curve. Dawn 5:00 to 7:00, dusk 17:30 to 20:00.
 * Pure function of the clock so it is easy to test.
 */
export function daylight(minuteOfDay: number): Daylight {
  const hour = minuteOfDay / 60;
  const dawn = smooth(5, 7, hour);
  const dusk = smooth(17.5, 20, hour);
  const darkness = NIGHT_DARKNESS * (1 - dawn + dusk);
  const warmth = Math.max(bump(hour, 6, 1.2), bump(hour, 18.5, 1.4));
  return { darkness: Math.min(NIGHT_DARKNESS, Math.max(0, darkness)), warmth };
}

function bump(x: number, center: number, width: number): number {
  const d = Math.abs(x - center) / width;
  return d >= 1 ? 0 : 1 - d * d;
}

const mix = (a: number, b: number, t: number): number => Math.round(a + (b - a) * t);

/** The colour the whole scene is multiplied by. White at noon, deep blue at night, amber at dawn and dusk. */
export function multiplyColor(minuteOfDay: number): string {
  const { darkness, warmth } = daylight(minuteOfDay);
  let r = mix(255, 72, darkness);
  let g = mix(255, 88, darkness);
  let b = mix(255, 150, darkness);
  r = mix(r, 255, warmth * 0.55);
  g = mix(g, 196, warmth * 0.55);
  b = mix(b, 150, warmth * 0.55);
  return `rgb(${r},${g},${b})`;
}
