import type { Place, Point } from '../../../contracts/index.ts';
import { PLACES, ROAD_LINES, WORLD, getPlace } from '../../../data/places.ts';
import { createRng, type Rng } from '../../../lib/rng.ts';

/**
 * The static village: everything that never moves. It is painted once into an offscreen canvas.
 * Style follows the art direction notes: flat shapes, a dark ink outline, warm plaster and soil,
 * muted foliage and double-stroke roads. Everything is drawn with canvas paths, no image files.
 */

const INK = '#342b26';
const BUILD = '#674d3a';
const PAPER = '#f6e8cf';
const PLASTER = '#e8d7b8';
const TERRACOTTA = '#b96e4f';
const MUD = '#e6d3af';
const MUD_EDGE = '#b99d77';
const FOLIAGE = ['#66815d', '#78986a', '#58744f'];
const STEEL = '#547c91';

export interface LightSource {
  x: number;
  y: number;
  radius: number;
  /** Warm light colour. */
  color: string;
  /** Window lights are dim, lamps are bright. */
  strength: number;
}

export interface Scene {
  canvas: HTMLCanvasElement;
  lights: LightSource[];
  /** Where the flags fly. */
  flags: { x: number; y: number; w: number; color: string }[];
  /** Chimney and stove smoke sources. */
  smoke: Point[];
  /** Haat stall slots in the square. */
  stalls: Point[];
}

// ------------------------------------------------------------- helpers

function stroke(g: CanvasRenderingContext2D, fill: string | null, width = 2.4, color = BUILD): void {
  if (fill) {
    g.fillStyle = fill;
    g.fill();
  }
  g.lineWidth = width;
  g.strokeStyle = color;
  g.lineJoin = 'round';
  g.lineCap = 'round';
  g.stroke();
}

function rect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, fill: string | null, r = 0, width = 2.4, color = BUILD): void {
  g.beginPath();
  if (r > 0) g.roundRect(x, y, w, h, r);
  else g.rect(x, y, w, h);
  stroke(g, fill, width, color);
}

function poly(g: CanvasRenderingContext2D, points: readonly (readonly [number, number])[], fill: string | null, width = 2.4, color = BUILD): void {
  g.beginPath();
  points.forEach(([x, y], i) => (i === 0 ? g.moveTo(x, y) : g.lineTo(x, y)));
  g.closePath();
  stroke(g, fill, width, color);
}

function circle(g: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string | null, width = 2.2, color = BUILD): void {
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  stroke(g, fill, width, color);
}

function ellipse(g: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, fill: string, alpha = 1): void {
  g.save();
  g.globalAlpha = alpha;
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  g.fillStyle = fill;
  g.fill();
  g.restore();
}

function shadow(g: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number): void {
  ellipse(g, x, y, rx, ry, '#2a3a1c', 0.22);
}

function tree(g: CanvasRenderingContext2D, x: number, y: number, r: number, rng: Rng): void {
  shadow(g, x + r * 0.2, y + r * 0.2, r * 1.1, r * 0.4);
  g.beginPath();
  g.moveTo(x - 2.2, y + r * 0.2);
  g.lineTo(x - 3, y - r * 0.55);
  g.lineTo(x + 3, y - r * 0.55);
  g.lineTo(x + 2.2, y + r * 0.2);
  g.closePath();
  stroke(g, '#79583d', 1.8, INK);
  const col = FOLIAGE[Math.floor(rng.next() * FOLIAGE.length)] as string;
  const blobs: readonly (readonly [number, number, number])[] = [
    [-r * 0.5, -r * 0.7, r * 0.7],
    [r * 0.5, -r * 0.75, r * 0.65],
    [0, -r * 1.2, r * 0.8],
    [0, -r * 0.55, r * 0.75],
  ];
  for (const [dx, dy, br] of blobs) circle(g, x + dx, y + dy, br, col, 2, '#3f5a3a');
  circle(g, x - r * 0.2, y - r * 1.35, r * 0.3, 'rgba(255,255,255,0.12)', 0);
}

function distanceToSegment(p: Point, a: Point, b: Point): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len2 = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

function nearRoad(x: number, y: number, pad: number): boolean {
  return ROAD_LINES.some((line) => {
    for (let i = 0; i < line.length - 1; i += 1) {
      if (distanceToSegment({ x, y }, line[i] as Point, line[i + 1] as Point) < pad) return true;
    }
    return false;
  });
}

function nearBuilding(x: number, y: number, pad: number): boolean {
  return PLACES.some((p) => x > p.x - pad && x < p.x + p.w + pad && y > p.y - pad && y < p.y + p.h + pad + 24);
}

// --------------------------------------------------------------- ground

function paintGround(g: CanvasRenderingContext2D, rng: Rng): void {
  const base = g.createLinearGradient(0, 0, 0, WORLD.height);
  base.addColorStop(0, '#a3c670');
  base.addColorStop(0.55, '#97bf68');
  base.addColorStop(1, '#8cb862');
  g.fillStyle = base;
  g.fillRect(0, 0, WORLD.width, WORLD.height);
  for (let i = 0; i < 90; i += 1) {
    const x = rng.next() * WORLD.width;
    const y = rng.next() * WORLD.height;
    ellipse(g, x, y, 24 + rng.next() * 50, 12 + rng.next() * 26, rng.chance(0.5) ? '#b4d27c' : '#80ac58', 0.28);
  }
  g.lineCap = 'round';
  for (let i = 0; i < 620; i += 1) {
    const x = rng.next() * WORLD.width;
    const y = rng.next() * WORLD.height;
    g.strokeStyle = rng.chance(0.5) ? '#6f9b4a' : '#7ea857';
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(x - 2, y);
    g.lineTo(x - 1, y - 4);
    g.moveTo(x, y);
    g.lineTo(x, y - 5);
    g.moveTo(x + 2, y);
    g.lineTo(x + 1, y - 4);
    g.stroke();
  }
  const petals = ['#fff3d6', '#f6d86a', '#f1a3b0', '#ee8f6a'];
  for (let i = 0; i < 160; i += 1) {
    const x = rng.next() * WORLD.width;
    const y = rng.next() * WORLD.height;
    circle(g, x, y, 1.5 + rng.next(), petals[Math.floor(rng.next() * petals.length)] as string, 0.6, 'rgba(52,43,38,0.35)');
  }
}

function paintRoads(g: CanvasRenderingContext2D, rng: Rng): void {
  const plaza = getPlace('square') as Place;
  const cx = plaza.x + plaza.w / 2;
  const cy = plaza.y + plaza.h / 2;
  // Edge pass then fill pass, wide roads then stubs.
  for (const [edge, fill, edgeW, fillW] of [
    [MUD_EDGE, MUD, 24, 19],
    [MUD_EDGE, MUD, 15, 11],
  ] as const) {
    g.strokeStyle = edge;
    g.lineWidth = edgeW;
    g.lineCap = 'round';
    for (const line of ROAD_LINES) {
      const span = Math.hypot((line[0] as Point).x - (line[line.length - 1] as Point).x, (line[0] as Point).y - (line[line.length - 1] as Point).y);
      if ((edgeW > 20) !== span > 150) continue;
      g.beginPath();
      line.forEach((p, i) => (i === 0 ? g.moveTo(p.x, p.y) : g.lineTo(p.x, p.y)));
      g.stroke();
    }
    g.strokeStyle = fill;
    g.lineWidth = fillW;
    for (const line of ROAD_LINES) {
      const span = Math.hypot((line[0] as Point).x - (line[line.length - 1] as Point).x, (line[0] as Point).y - (line[line.length - 1] as Point).y);
      if ((edgeW > 20) !== span > 150) continue;
      g.beginPath();
      line.forEach((p, i) => (i === 0 ? g.moveTo(p.x, p.y) : g.lineTo(p.x, p.y)));
      g.stroke();
    }
  }
  // The plaza.
  g.beginPath();
  g.ellipse(cx, cy + 4, 92, 64, 0, 0, Math.PI * 2);
  stroke(g, MUD, 3, MUD_EDGE);
  g.beginPath();
  g.ellipse(cx, cy + 4, 78, 52, 0, 0, Math.PI * 2);
  g.fillStyle = 'rgba(255,255,255,0.12)';
  g.fill();
  // Pebbles.
  for (let i = 0; i < 160; i += 1) {
    const x = rng.next() * WORLD.width;
    const y = rng.next() * WORLD.height;
    if (!nearRoad(x, y, 7) && Math.hypot((x - cx) / 90, (y - cy) / 62) > 1) continue;
    circle(g, x, y, 0.9 + rng.next() * 0.8, '#c4ab85', 0);
  }
  // The metalled road to Kheripur, grey, at the east edge.
  g.beginPath();
  g.moveTo(895, 372);
  g.lineTo(WORLD.width + 6, 372);
  g.lineWidth = 24;
  g.strokeStyle = '#7e7770';
  g.stroke();
  g.lineWidth = 2;
  g.setLineDash([10, 9]);
  g.strokeStyle = '#efe6cf';
  g.stroke();
  g.setLineDash([]);
}

// ----------------------------------------------------------- buildings

interface HouseOptions {
  wall: string;
  roof: string;
  roofShade?: string;
  door?: string;
  windows?: number;
  lit?: LightSource[];
  roofLift?: number;
}

/** Oblique building: a roof on top of a front wall, like the village map in the art notes. */
function house(g: CanvasRenderingContext2D, p: Place, o: HouseOptions, lights: LightSource[]): void {
  const { x, y, w, h } = p;
  shadow(g, x + w / 2 + 6, y + h + 2, w * 0.58, 7);
  const wallTop = y + h * 0.4;
  rect(g, x, wallTop, w, h * 0.6, o.wall, 2);
  // Roof.
  const lift = o.roofLift ?? 1;
  poly(
    g,
    [
      [x - 5, wallTop + 2],
      [x + w * 0.16, y + h * (1 - lift) * 0.12],
      [x + w * 0.84, y + h * (1 - lift) * 0.12],
      [x + w + 5, wallTop + 2],
    ],
    o.roof,
  );
  g.strokeStyle = o.roofShade ?? 'rgba(52,43,38,0.35)';
  g.lineWidth = 1.4;
  for (let i = 1; i < 4; i += 1) {
    const ty = y + h * (1 - lift) * 0.12 + ((wallTop - y) * i) / 4;
    const inset = w * 0.16 * (1 - i / 4) - 5 * (i / 4);
    g.beginPath();
    g.moveTo(x + inset, ty);
    g.lineTo(x + w - inset, ty);
    g.stroke();
  }
  // Door and windows.
  rect(g, x + w / 2 - w * 0.09, y + h * 0.62, w * 0.18, h * 0.38, o.door ?? '#7a5636', 2, 2);
  const windows = o.windows ?? 2;
  for (let i = 0; i < windows; i += 1) {
    const wx = windows === 1 ? x + w * 0.2 : x + w * (0.1 + (0.62 * i) / Math.max(1, windows - 1));
    if (Math.abs(wx + w * 0.07 - (x + w / 2)) < w * 0.11) continue;
    rect(g, wx, y + h * 0.56, w * 0.14, h * 0.18, '#a9cdd1', 1.5, 1.8);
    lights.push({ x: wx + w * 0.07, y: y + h * 0.65, radius: 22, color: '#ffcf70', strength: 0.55 });
  }
}

function flagpole(g: CanvasRenderingContext2D, x: number, y: number, scene: Scene): void {
  g.beginPath();
  g.moveTo(x, y + 44);
  g.lineTo(x, y);
  stroke(g, null, 2.4, INK);
  circle(g, x, y - 1, 2, '#d9b64a', 1.4, INK);
  scene.flags.push({ x, y: y + 2, w: 22, color: '#f08a2e' });
}

function paintBhavan(g: CanvasRenderingContext2D, p: Place, scene: Scene): void {
  const { x, y, w, h } = p;
  house(g, p, { wall: '#f2d58f', roof: '#b24a34', door: '#5a625f', windows: 4, roofLift: 1 }, scene.lights);
  // Porch roof and signboard.
  poly(g, [[x + w * 0.3, y + h * 0.5], [x + w * 0.7, y + h * 0.5], [x + w * 0.78, y + h * 0.62], [x + w * 0.22, y + h * 0.62]], '#9c3f2c', 2);
  rect(g, x + w * 0.27, y + h * 0.42, w * 0.46, 11, '#f6e8cf', 3, 2);
  g.fillStyle = INK;
  for (let i = 0; i < 12; i += 1) g.fillRect(x + w * 0.3 + i * (w * 0.4) / 12, y + h * 0.42 + 4, 5, 2.4);
  // Steps and veranda.
  rect(g, x + w * 0.22, y + h - 3, w * 0.56, 7, '#c9b48a', 2, 1.8);
  rect(g, x + w * 0.2, y + h + 3, w * 0.6, 5, '#b9a47c', 2, 1.8);
  flagpole(g, x + w - 14, y - 22, scene);
  scene.lights.push({ x: x + w / 2, y: y + h + 4, radius: 46, color: '#ffd98a', strength: 0.5 });
}

function paintSchool(g: CanvasRenderingContext2D, p: Place, scene: Scene): void {
  const { x, y, w, h } = p;
  // The compound with a half-built wall.
  rect(g, x - 8, y - 6, w + 16, h + 18, 'rgba(226,205,160,0.55)', 8, 2, MUD_EDGE);
  house(g, { ...p, x: x + 8, w: w - 16 }, { wall: '#f1e0b2', roof: '#4a78b5', roofShade: 'rgba(30,50,90,0.4)', door: '#6a4a30', windows: 5 }, scene.lights);
  // Wall: finished on the left and back, three feet high; the right side is still bricks.
  const brick = (bx: number, by: number, bw: number, bh: number): void => {
    rect(g, bx, by, bw, bh, '#c27f5b', 1.5, 1.6, '#7a4d36');
    g.strokeStyle = 'rgba(52,43,38,0.4)';
    g.lineWidth = 1;
    for (let i = 8; i < Math.max(bw, bh); i += 9) {
      g.beginPath();
      if (bw > bh) {
        g.moveTo(bx + i, by);
        g.lineTo(bx + i, by + bh);
      } else {
        g.moveTo(bx, by + i);
        g.lineTo(bx + bw, by + i);
      }
      g.stroke();
    }
  };
  brick(x - 8, y - 6, w + 16, 7);
  brick(x - 8, y - 6, 7, h + 18);
  brick(x + w + 1, y - 6, 7, h * 0.45);
  // Pile of bricks and sand where the wall stops.
  for (let i = 0; i < 6; i += 1) rect(g, x + w + 12 + (i % 3) * 7, y + h * 0.7 + Math.floor(i / 3) * 5, 6, 4, '#b86f4d', 1, 1.2, '#7a4d36');
  ellipse(g, x + w + 20, y + h * 0.9, 12, 5, '#d9c08a');
  flagpole(g, x + 24, y - 20, scene);
  // Playground swing.
  g.beginPath();
  g.moveTo(x + w - 40, y + h + 2);
  g.lineTo(x + w - 34, y + h - 14);
  g.lineTo(x + w - 26, y + h + 2);
  stroke(g, null, 2, INK);
}

function paintWaterTank(g: CanvasRenderingContext2D, p: Place, scene: Scene): void {
  const x = p.x + 28;
  const y = p.y;
  shadow(g, x + 26, y + 90, 36, 8);
  // Legs.
  g.strokeStyle = INK;
  g.lineWidth = 3;
  for (const dx of [-14, 14]) {
    g.beginPath();
    g.moveTo(x + 26 + dx, y + 46);
    g.lineTo(x + 26 + dx * 1.3, y + 90);
    g.stroke();
  }
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(x + 14, y + 70);
  g.lineTo(x + 40, y + 62);
  g.moveTo(x + 40, y + 70);
  g.lineTo(x + 14, y + 62);
  g.stroke();
  // Tank.
  g.beginPath();
  g.ellipse(x + 26, y + 20, 22, 8, 0, 0, Math.PI * 2);
  stroke(g, '#79a8c4', 2.4, INK);
  rect(g, x + 4, y + 20, 44, 28, STEEL, 0, 2.4, INK);
  g.beginPath();
  g.ellipse(x + 26, y + 48, 22, 8, 0, 0, Math.PI);
  stroke(g, STEEL, 2.4, INK);
  g.beginPath();
  g.ellipse(x + 26, y + 20, 22, 8, 0, 0, Math.PI * 2);
  stroke(g, '#8dbad2', 2.4, INK);
  g.strokeStyle = 'rgba(255,255,255,0.35)';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(x + 12, y + 26);
  g.lineTo(x + 12, y + 44);
  g.stroke();
  circle(g, x + 26, y + 17, 3, '#d8d1bd', 1.6, INK);
  // Platform, hand pump and pots.
  rect(g, p.x + 70, p.y + 80, 48, 22, '#cdbf9d', 3, 2.2);
  rect(g, p.x + 88, p.y + 64, 6, 28, '#6a6f73', 1, 1.8, INK);
  g.beginPath();
  g.moveTo(p.x + 91, p.y + 66);
  g.lineTo(p.x + 106, p.y + 60);
  stroke(g, null, 3, INK);
  circle(g, p.x + 108, p.y + 60, 2.6, '#d9534a', 1.4, INK);
  const pots = [[p.x + 74, p.y + 98], [p.x + 82, p.y + 100], [p.x + 108, p.y + 98]] as const;
  for (const [px, py] of pots) {
    circle(g, px, py, 4.6, '#c26a45', 1.8, BUILD);
    rect(g, px - 2.5, py - 7, 5, 3, '#c26a45', 1, 1.4);
  }
  scene.lights.push({ x: p.x + 104, y: p.y + 94, radius: 34, color: '#ffd98a', strength: 0.45 });
}

function paintKirana(g: CanvasRenderingContext2D, p: Place, scene: Scene): void {
  house(g, p, { wall: '#efd9a6', roof: '#a85d45', windows: 1, door: '#7a5636' }, scene.lights);
  const { x, y, w, h } = p;
  // Striped awning and goods.
  for (let i = 0; i < 6; i += 1) {
    poly(g, [[x - 4 + (i * (w + 8)) / 6, y + h * 0.58], [x - 4 + ((i + 1) * (w + 8)) / 6, y + h * 0.58], [x - 6 + ((i + 1) * (w + 12)) / 6, y + h * 0.82], [x - 6 + (i * (w + 12)) / 6, y + h * 0.82]], i % 2 ? '#fff3d6' : '#e8892f', 1.6);
  }
  const goods = ['#d9534a', '#5da0a6', '#e2b23a', '#7aa06a'];
  for (let i = 0; i < 4; i += 1) rect(g, x + 8 + i * 15, y + h * 0.9, 9, 8, goods[i] as string, 1, 1.4);
}

function paintTapri(g: CanvasRenderingContext2D, p: Place, scene: Scene): void {
  const { x, y, w, h } = p;
  shadow(g, x + w / 2, y + h + 4, w * 0.6, 6);
  rect(g, x + 2, y + h * 0.35, w - 4, h * 0.65, '#d9c29a', 2);
  poly(g, [[x - 6, y + h * 0.4], [x + 6, y + 2], [x + w - 6, y + 2], [x + w + 6, y + h * 0.4]], '#8d5f3d', 2.4);
  // Red and white awning.
  for (let i = 0; i < 7; i += 1) {
    poly(g, [[x - 6 + (i * (w + 12)) / 7, y + h * 0.4], [x - 6 + ((i + 1) * (w + 12)) / 7, y + h * 0.4], [x - 9 + ((i + 1) * (w + 18)) / 7, y + h * 0.7], [x - 9 + (i * (w + 18)) / 7, y + h * 0.7]], i % 2 ? '#fff6e2' : '#c93a2d', 1.6);
  }
  rect(g, x + 8, y + h * 0.78, w - 16, 10, '#a67b4d', 2, 2);
  circle(g, x + w * 0.35, y + h * 0.74, 3.6, '#f6e8cf', 1.4, INK);
  circle(g, x + w * 0.6, y + h * 0.74, 3.6, '#f6e8cf', 1.4, INK);
  // Bench.
  rect(g, x + 4, y + h + 6, w - 8, 5, '#8d5f3d', 2, 1.8);
  scene.smoke.push({ x: x + w * 0.5, y: y + 4 });
  scene.lights.push({ x: x + w / 2, y: y + h * 0.6, radius: 40, color: '#ffc46a', strength: 0.7 });
}

function paintTailor(g: CanvasRenderingContext2D, p: Place, scene: Scene): void {
  house(g, p, { wall: '#d9e3d2', roof: '#9a6a8e', windows: 2, door: '#7a5636' }, scene.lights);
  const cloth = ['#d9534a', '#e2b23a', '#5da0a6', '#9a6a8e', '#7aa06a'];
  cloth.forEach((c, i) => {
    rect(g, p.x + 6 + i * 12, p.y + p.h * 0.72, 8, 17, c, 2, 1.4);
  });
}

function paintWorkshop(g: CanvasRenderingContext2D, p: Place, scene: Scene): void {
  const { x, y, w, h } = p;
  shadow(g, x + w / 2 + 4, y + h + 2, w * 0.6, 6);
  rect(g, x, y + h * 0.4, w, h * 0.6, '#c3c7c2', 2);
  poly(g, [[x - 5, y + h * 0.42], [x + 4, y + 2], [x + w - 4, y + 2], [x + w + 5, y + h * 0.42]], '#8f9a9c', 2.4);
  g.strokeStyle = 'rgba(52,43,38,0.4)';
  g.lineWidth = 1.4;
  for (let i = 1; i < 8; i += 1) {
    g.beginPath();
    g.moveTo(x + 2 + (i * (w - 4)) / 8, y + 4);
    g.lineTo(x - 3 + (i * (w + 6)) / 8, y + h * 0.4);
    g.stroke();
  }
  rect(g, x + w * 0.2, y + h * 0.55, w * 0.6, h * 0.45, '#5b6165', 1, 2);
  // Ceiling fan hanging in the doorway.
  circle(g, x + w * 0.5, y + h * 0.74, 7, null, 1.6, '#d9d3c0');
  g.strokeStyle = '#d9d3c0';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(x + w * 0.5 - 7, y + h * 0.74);
  g.lineTo(x + w * 0.5 + 7, y + h * 0.74);
  g.moveTo(x + w * 0.5, y + h * 0.74 - 7);
  g.lineTo(x + w * 0.5, y + h * 0.74 + 7);
  g.stroke();
  rect(g, x + 4, y + h * 0.46, w * 0.5, 7, '#f6e8cf', 2, 1.6);
  // Bicycle with a toolbox.
  circle(g, x + w - 6, y + h + 4, 5, null, 1.8, INK);
  circle(g, x + w + 8, y + h + 4, 5, null, 1.8, INK);
  g.beginPath();
  g.moveTo(x + w - 6, y + h + 4);
  g.lineTo(x + w, y + h - 4);
  g.lineTo(x + w + 8, y + h + 4);
  stroke(g, null, 1.6, INK);
  scene.lights.push({ x: x + w / 2, y: y + h * 0.75, radius: 30, color: '#ffd98a', strength: 0.5 });
}

function paintDairy(g: CanvasRenderingContext2D, p: Place, scene: Scene): void {
  const { x, y, w, h } = p;
  shadow(g, x + w / 2, y + h + 2, w * 0.55, 7);
  rect(g, x + 4, y + h * 0.35, w * 0.55, h * 0.65, '#e3d1ab', 2);
  poly(g, [[x - 2, y + h * 0.4], [x + 14, y + 2], [x + w * 0.6 - 4, y + 2], [x + w * 0.6 + 8, y + h * 0.4]], '#8f9a9c', 2.4);
  rect(g, x + 22, y + h * 0.58, w * 0.22, h * 0.42, '#6a4a30', 1, 2);
  // Fenced yard with two buffaloes.
  rect(g, x + w * 0.62, y + h * 0.3, w * 0.38, h * 0.7, 'rgba(180,150,95,0.45)', 3, 2);
  const buffalo = (bx: number, by: number, flip: number): void => {
    ellipse(g, bx, by + 7, 13, 3.5, '#2a3a1c', 0.25);
    g.beginPath();
    g.ellipse(bx, by, 11, 6.5, 0, 0, Math.PI * 2);
    stroke(g, '#4a4a4c', 1.8, INK);
    g.beginPath();
    g.ellipse(bx + flip * 11, by - 2, 4.6, 4, 0, 0, Math.PI * 2);
    stroke(g, '#5a5a5c', 1.8, INK);
    g.beginPath();
    g.moveTo(bx + flip * 10, by - 6);
    g.quadraticCurveTo(bx + flip * 15, by - 11, bx + flip * 17, by - 6);
    stroke(g, null, 1.6, '#d9d3c0');
    for (const lx of [-6, 5]) {
      g.beginPath();
      g.moveTo(bx + lx, by + 5);
      g.lineTo(bx + lx, by + 9);
      stroke(g, null, 2, INK);
    }
  };
  buffalo(x + w * 0.74, y + h * 0.58, 1);
  buffalo(x + w * 0.9, y + h * 0.82, -1);
  // Milk cans.
  for (let i = 0; i < 3; i += 1) {
    rect(g, x + 8 + i * 9, y + h + 1, 7, 10, '#cfd3d4', 2, 1.6, INK);
    rect(g, x + 9 + i * 9, y + h - 2, 5, 3, '#9aa0a2', 1, 1.2, INK);
  }
  ellipse(g, x + w * 0.5, y + h + 6, 14, 5, '#7a9a3f');
  scene.lights.push({ x: x + 34, y: y + h * 0.7, radius: 30, color: '#ffd98a', strength: 0.5 });
}

function paintBusStop(g: CanvasRenderingContext2D, p: Place, scene: Scene): void {
  const { x, y, w } = p;
  shadow(g, x + w / 2, y + 32, w * 0.5, 5);
  for (const dx of [6, w - 8]) {
    g.beginPath();
    g.moveTo(x + dx, y + 8);
    g.lineTo(x + dx, y + 32);
    stroke(g, null, 3, INK);
  }
  poly(g, [[x - 2, y + 10], [x + 8, y], [x + w - 8, y], [x + w + 2, y + 10]], '#7aa0b8', 2.4);
  rect(g, x + 10, y + 3, w - 20, 5, '#d9534a', 1, 1.4);
  rect(g, x + 8, y + 26, w - 16, 4, '#8d5f3d', 1, 1.8);
  // Milestone.
  g.beginPath();
  g.moveTo(x + w + 10, y + 36);
  g.lineTo(x + w + 10, y + 24);
  g.quadraticCurveTo(x + w + 15, y + 18, x + w + 20, y + 24);
  g.lineTo(x + w + 20, y + 36);
  g.closePath();
  stroke(g, '#e6dcc4', 1.8, INK);
  scene.lights.push({ x: x + w / 2, y: y + 12, radius: 36, color: '#ffe4a0', strength: 0.55 });
}

function paintHouseOf(g: CanvasRenderingContext2D, p: Place, scene: Scene): void {
  if (p.id === 'kamla-house') {
    house(g, p, { wall: '#efdcb7', roof: '#a85d45', windows: 3, door: '#6a4a30' }, scene.lights);
    // Tulsi pot and a veranda shade.
    circle(g, p.x - 8, p.y + p.h + 2, 4.8, '#c26a45', 1.8);
    circle(g, p.x - 8, p.y + p.h - 4, 4, '#5f8a4a', 1.6, '#3f5a3a');
    rect(g, p.x + 4, p.y + p.h - 2, p.w - 8, 5, '#c9b48a', 2, 1.6);
    // A cow in the shed.
    rect(g, p.x + p.w + 4, p.y + p.h * 0.45, 24, 24, '#d8bf94', 3, 2);
    ellipse(g, p.x + p.w + 16, p.y + p.h * 0.45 + 15, 8, 5, '#f2e6cf');
  } else if (p.id === 'harish-house') {
    house(g, p, { wall: '#ead9b3', roof: '#9a5a43', windows: 2, door: '#5d4630' }, scene.lights);
    rect(g, p.x - 6, p.y + p.h * 0.62, 7, 11, '#c93a2d', 1, 1.8, INK);
    rect(g, p.x - 5, p.y + p.h * 0.66, 5, 2, '#2a2a2a', 0, 0);
    rect(g, p.x + p.w - 14, p.y + p.h + 3, 11, 5, '#a67b4d', 1, 1.6);
  } else {
    // Bhola's house: two storeys, red gate, tractor.
    const { x, y, w, h } = p;
    house(g, p, { wall: '#e8cfa3', roof: '#b0452f', windows: 3, door: '#6a4a30', roofLift: 1 }, scene.lights);
    rect(g, x + 4, y + h * 0.4, w - 8, 5, 'rgba(120,90,60,0.35)', 0, 0);
    rect(g, x + w / 2 - 14, y - 8, 28, 4, '#b0452f', 1, 1.6);
    // Red gate and tractor yard.
    rect(g, x - 10, y + h + 4, 24, 4, '#c93a2d', 1, 1.8);
    rect(g, x + w - 4, y + h + 4, 28, 4, '#c93a2d', 1, 1.8);
    rect(g, x + w + 6, y + h - 12, 24, 10, '#c93a2d', 3, 2);
    rect(g, x + w + 10, y + h - 20, 11, 9, '#a53226', 2, 1.8);
    circle(g, x + w + 12, y + h - 1, 6.5, '#3a3430', 2, INK);
    circle(g, x + w + 27, y + h + 1, 4.2, '#3a3430', 2, INK);
  }
}

function paintFarm(g: CanvasRenderingContext2D, p: Place, rng: Rng): void {
  const plots = 3;
  const gap = 12;
  const pw = (p.w - gap * (plots + 1)) / plots;
  for (let i = 0; i < plots; i += 1) {
    const px = p.x + gap + i * (pw + gap);
    rect(g, px, p.y + 10, pw, p.h - 18, '#b98f5a', 6, 2.4, '#7a5a38');
    // Crop rows.
    for (let row = 0; row < 6; row += 1) {
      const ry = p.y + 24 + row * 16;
      g.strokeStyle = '#8f6a42';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(px + 6, ry);
      g.lineTo(px + pw - 6, ry);
      g.stroke();
      for (let k = 0; k < Math.floor(pw / 12); k += 1) {
        const cx = px + 10 + k * 12 + (row % 2) * 4;
        const lean = rng.next() * 2 - 1;
        g.strokeStyle = '#4f8a3f';
        g.lineWidth = 2.2;
        g.beginPath();
        g.moveTo(cx, ry);
        g.lineTo(cx + lean, ry - 7);
        g.moveTo(cx, ry);
        g.lineTo(cx - 3, ry - 5);
        g.moveTo(cx, ry);
        g.lineTo(cx + 3.5, ry - 5);
        g.stroke();
      }
    }
  }
  // Fence.
  g.strokeStyle = '#8d5f3d';
  g.lineWidth = 2;
  g.beginPath();
  g.rect(p.x + 2, p.y + 4, p.w - 4, p.h - 6);
  g.stroke();
  for (let x = p.x + 2; x <= p.x + p.w - 2; x += 22) {
    g.beginPath();
    g.moveTo(x, p.y + 1);
    g.lineTo(x, p.y + 9);
    stroke(g, null, 2.6, '#6b4a2b');
  }
  // Scarecrow in the first plot.
  const sx = p.x + gap + pw * 0.5;
  const sy = p.y + 50;
  g.beginPath();
  g.moveTo(sx, sy + 22);
  g.lineTo(sx, sy - 8);
  g.moveTo(sx - 12, sy);
  g.lineTo(sx + 12, sy);
  stroke(g, null, 2.6, '#6b4a2b');
  circle(g, sx, sy - 12, 5, '#e2c48a', 1.8, INK);
  poly(g, [[sx - 7, sy - 14], [sx + 7, sy - 14], [sx, sy - 24]], '#c26a45', 1.6);
  rect(g, sx - 5, sy - 6, 10, 12, '#5da0a6', 2, 1.6);
  // Pump house and the nursery tap.
  rect(g, p.x + p.w - 44, p.y + 14, 30, 20, '#d8c9a4', 2, 2);
  poly(g, [[p.x + p.w - 48, p.y + 16], [p.x + p.w - 29, p.y + 2], [p.x + p.w - 10, p.y + 16]], '#8f9a9c', 2);
}

function paintBanyan(g: CanvasRenderingContext2D, p: Place, rng: Rng, scene: Scene): void {
  const cx = p.x + p.w / 2;
  const cy = p.y + 38;
  shadow(g, cx + 6, cy + 24, 56, 14);
  // Chabutra, the round stone seat around the trunk.
  g.beginPath();
  g.ellipse(cx, cy + 24, 34, 15, 0, 0, Math.PI * 2);
  stroke(g, '#cbbd9d', 2.6, BUILD);
  g.beginPath();
  g.ellipse(cx, cy + 20, 34, 15, 0, 0, Math.PI * 2);
  stroke(g, '#ddd0b0', 2.6, BUILD);
  // Trunk and aerial roots.
  g.beginPath();
  g.moveTo(cx - 9, cy + 18);
  g.quadraticCurveTo(cx - 7, cy, cx - 11, cy - 14);
  g.lineTo(cx + 11, cy - 14);
  g.quadraticCurveTo(cx + 7, cy, cx + 9, cy + 18);
  g.closePath();
  stroke(g, '#79583d', 2.4, INK);
  for (const dx of [-26, -16, 18, 28]) {
    g.beginPath();
    g.moveTo(cx + dx, cy - 22);
    g.lineTo(cx + dx * 1.05, cy + 18);
    stroke(g, null, 1.6, '#79583d');
  }
  // Canopy.
  const blobs: readonly (readonly [number, number, number])[] = [
    [-30, -22, 24], [30, -22, 24], [0, -40, 28], [-14, -10, 24], [16, -10, 24], [-38, -4, 16], [38, -4, 16],
  ];
  for (const [dx, dy, r] of blobs) circle(g, cx + dx, cy + dy, r, '#6a8b5e', 2.4, '#3f5a3a');
  for (let i = 0; i < 16; i += 1) {
    const a = rng.next() * Math.PI * 2;
    const d = rng.next() * 32;
    circle(g, cx + Math.cos(a) * d, cy - 22 + Math.sin(a) * d * 0.7, 5 + rng.next() * 4, 'rgba(255,255,255,0.07)', 0);
  }
  // Bunting hint.
  scene.lights.push({ x: cx, y: cy + 22, radius: 70, color: '#ffd98a', strength: 0.25 });
}

// ------------------------------------------------------------- scene

export function buildScene(scale: number): Scene {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(WORLD.width * scale);
  canvas.height = Math.round(WORLD.height * scale);
  const g = canvas.getContext('2d');
  if (!g) throw new Error('Canvas 2D is not available');
  g.scale(scale, scale);
  const rng = createRng(20261114);
  const scene: Scene = { canvas, lights: [], flags: [], smoke: [], stalls: [] };

  paintGround(g, rng);
  paintRoads(g, rng);

  for (const p of PLACES) {
    switch (p.id) {
      case 'mahesh-farm':
        paintFarm(g, p, rng);
        break;
      default:
        break;
    }
  }

  // Trees go in open ground, behind the buildings and away from roads.
  const trees: { x: number; y: number; r: number }[] = [];
  let attempts = 0;
  while (trees.length < 54 && attempts < 6000) {
    attempts += 1;
    const x = 10 + rng.next() * (WORLD.width - 20);
    const y = 24 + rng.next() * (WORLD.height - 30);
    if (nearRoad(x, y, 24) || nearBuilding(x, y, 20)) continue;
    if (trees.some((t) => Math.hypot(t.x - x, t.y - y) < 30)) continue;
    trees.push({ x, y, r: 10 + rng.next() * 6 });
  }
  // Border trees to frame the map.
  for (let x = 6; x < WORLD.width; x += 34) {
    if (!nearBuilding(x, 10, 10)) trees.push({ x: x + rng.next() * 8, y: 18 + rng.next() * 10, r: 11 + rng.next() * 4 });
  }
  trees.sort((a, b) => a.y - b.y);
  const behind = trees.filter((t) => t.y < 220);
  const front = trees.filter((t) => t.y >= 220);
  for (const t of behind) tree(g, t.x, t.y, t.r, rng);

  for (const p of PLACES) {
    switch (p.kind) {
      case 'panchayat':
        paintBhavan(g, p, scene);
        break;
      case 'school':
        paintSchool(g, p, scene);
        break;
      case 'water-tank':
        paintWaterTank(g, p, scene);
        break;
      case 'shop':
        if (p.id === 'kirana') paintKirana(g, p, scene);
        else paintTailor(g, p, scene);
        break;
      case 'chai-tapri':
        paintTapri(g, p, scene);
        break;
      case 'workshop':
        paintWorkshop(g, p, scene);
        break;
      case 'dairy':
        paintDairy(g, p, scene);
        break;
      case 'bus-stop':
        paintBusStop(g, p, scene);
        break;
      case 'house':
        paintHouseOf(g, p, scene);
        break;
      case 'square':
        paintBanyan(g, p, rng, scene);
        break;
      default:
        break;
    }
  }
  for (const t of front) tree(g, t.x, t.y, t.r, rng);

  // Street lamps along the main lanes.
  for (const [lx, ly] of [[400, 238], [560, 238], [340, 378], [560, 378], [720, 378], [200, 238]] as const) {
    g.beginPath();
    g.moveTo(lx, ly);
    g.lineTo(lx, ly - 18);
    stroke(g, null, 2.4, INK);
    circle(g, lx, ly - 20, 3.2, '#ffe9a8', 1.6, INK);
    scene.lights.push({ x: lx, y: ly - 20, radius: 44, color: '#ffe2a0', strength: 0.6 });
  }

  // Haat stalls appear on Thursdays around the plaza.
  const plaza = getPlace('square') as Place;
  scene.stalls.push(
    { x: plaza.x + 8, y: plaza.y + 44 },
    { x: plaza.x + plaza.w - 40, y: plaza.y + 46 },
    { x: plaza.x + 30, y: plaza.y + plaza.h + 2 },
    { x: plaza.x + plaza.w - 70, y: plaza.y + plaza.h + 2 },
  );

  void PAPER;
  void PLASTER;
  void TERRACOTTA;
  return scene;
}
