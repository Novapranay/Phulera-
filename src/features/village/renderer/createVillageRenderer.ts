import type { Place, VillagerId, VillageRenderer, WorldSnapshot } from '../../../contracts/index.ts';
import { PLACES, ROADS, WORLD } from '../../../data/places.ts';
import { VILLAGERS } from '../../../data/villagers.ts';
import { createRng } from '../../../lib/rng.ts';
import { daylight } from './daylight.ts';

export interface RendererSource {
  getSnapshot(): WorldSnapshot;
  getSelectedId(): VillagerId | null;
}

const COLORS = {
  grass: '#9cc46b',
  grassDark: '#86b056',
  road: '#d9bd8b',
  roadEdge: '#c4a572',
  wall: '#f0dcb4',
  wallShade: '#d9c08e',
  roofHouse: '#b5533a',
  roofBhavan: '#a2402c',
  field: '#c9a456',
  fieldRow: '#a98a3f',
  crop: '#6f9a3c',
  water: '#4aa3c7',
  tree: '#4f8a3f',
  treeDark: '#3d6e31',
  trunk: '#6b4a2b',
  ink: '#3a2a1c',
};

interface Tree {
  x: number;
  y: number;
  r: number;
}

/** Place trees deterministically in open ground, never on buildings or roads. */
function scatterTrees(count: number): Tree[] {
  const rng = createRng(20261114);
  const trees: Tree[] = [];
  const blocked = (x: number, y: number, pad: number): boolean =>
    PLACES.some((p) => x > p.x - pad && x < p.x + p.w + pad && y > p.y - pad && y < p.y + p.h + pad) ||
    ROADS.some((r) => x > r.x - pad && x < r.x + r.w + pad && y > r.y - pad && y < r.y + r.h + pad);
  let attempts = 0;
  while (trees.length < count && attempts < 4000) {
    attempts += 1;
    const x = 12 + rng.next() * (WORLD.width - 24);
    const y = 12 + rng.next() * (WORLD.height - 24);
    if (blocked(x, y, 18)) continue;
    trees.push({ x, y, r: 9 + rng.next() * 6 });
  }
  return trees.sort((a, b) => a.y - b.y);
}

export function createVillageRenderer(canvas: HTMLCanvasElement, source: RendererSource): VillageRenderer {
  const maybeCtx = canvas.getContext('2d');
  if (!maybeCtx) throw new Error('Canvas 2D is not available in this browser');
  const ctx: CanvasRenderingContext2D = maybeCtx;

  const trees = scatterTrees(46);
  const colorById = new Map(VILLAGERS.map((v) => [v.id, v.color]));
  const nameById = new Map(VILLAGERS.map((v) => [v.id, v.name]));

  // Screen mapping, recomputed on resize.
  let scale = 1;
  let offsetX = 0;
  let offsetY = 0;

  const resize = (): void => {
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
    scale = Math.min(rect.width / WORLD.width, rect.height / WORLD.height);
    offsetX = (rect.width - WORLD.width * scale) / 2;
    offsetY = (rect.height - WORLD.height * scale) / 2;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  // ---------------------------------------------------------------- drawing

  const rect = (x: number, y: number, w: number, h: number, fill: string): void => {
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w, h);
  };

  const label = (text: string, x: number, y: number): void => {
    ctx.font = '600 10px "Trebuchet MS", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(58,42,28,0.85)';
    ctx.fillText(text, x, y);
  };

  const drawGround = (): void => {
    rect(0, 0, WORLD.width, WORLD.height, COLORS.grass);
    ctx.fillStyle = COLORS.grassDark;
    for (let y = 0; y < WORLD.height; y += 40) {
      for (let x = (y / 40) % 2 === 0 ? 0 : 20; x < WORLD.width; x += 40) ctx.fillRect(x, y, 14, 3);
    }
    for (const road of ROADS) {
      rect(road.x - 2, road.y - 2, road.w + 4, road.h + 4, COLORS.roadEdge);
      rect(road.x, road.y, road.w, road.h, COLORS.road);
    }
  };

  const drawHouse = (p: Place): void => {
    rect(p.x, p.y + 14, p.w, p.h - 14, COLORS.wall);
    rect(p.x, p.y + p.h - 6, p.w, 6, COLORS.wallShade);
    ctx.fillStyle = COLORS.roofHouse;
    ctx.beginPath();
    ctx.moveTo(p.x - 4, p.y + 16);
    ctx.lineTo(p.x + p.w / 2, p.y - 2);
    ctx.lineTo(p.x + p.w + 4, p.y + 16);
    ctx.closePath();
    ctx.fill();
    rect(p.x + p.w / 2 - 5, p.y + p.h - 18, 10, 18, '#7a5230');
    rect(p.x + 8, p.y + 22, 9, 9, '#f6e7a8');
  };

  const drawPanchayat = (p: Place): void => {
    rect(p.x, p.y + 22, p.w, p.h - 22, '#ecc866');
    rect(p.x - 6, p.y + 12, p.w + 12, 14, COLORS.roofBhavan);
    rect(p.x + 8, p.y + 30, p.w - 16, 22, '#f5dd8f');
    ctx.font = '700 11px "Nirmala UI", "Mangal", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = COLORS.ink;
    ctx.fillText('ग्राम पंचायत फुलेरा', p.x + p.w / 2, p.y + 45);
    rect(p.x + p.w / 2 - 12, p.y + p.h - 34, 24, 34, '#7a5230');
    rect(p.x + 14, p.y + 62, 26, 22, '#f6e7a8');
    rect(p.x + p.w - 40, p.y + 62, 26, 22, '#f6e7a8');
    // Flag
    rect(p.x + p.w / 2 - 1, p.y - 14, 2, 28, '#5a4630');
    rect(p.x + p.w / 2 + 1, p.y - 14, 14, 8, '#e8872d');
  };

  const drawChaiTapri = (p: Place): void => {
    rect(p.x + 6, p.y + 18, p.w - 12, p.h - 18, '#a77a4a');
    ctx.fillStyle = '#d9533a';
    ctx.beginPath();
    ctx.moveTo(p.x - 4, p.y + 22);
    ctx.lineTo(p.x + 6, p.y + 2);
    ctx.lineTo(p.x + p.w - 6, p.y + 2);
    ctx.lineTo(p.x + p.w + 4, p.y + 22);
    ctx.closePath();
    ctx.fill();
    rect(p.x + 14, p.y + 28, 12, 8, '#f3ead2');
    rect(p.x + p.w + 2, p.y + 30, 18, 4, '#8a6238'); // bench
  };

  const drawShop = (p: Place): void => {
    rect(p.x, p.y + 14, p.w, p.h - 14, '#e6cf9c');
    rect(p.x - 3, p.y + 6, p.w + 6, 12, '#4d7c8a');
    rect(p.x + 10, p.y + 26, p.w - 20, 16, '#8a6238');
    for (let i = 0; i < 4; i += 1) rect(p.x + 14 + i * 14, p.y + 28, 8, 8, ['#d9533a', '#e0a12b', '#6f9a3c', '#6d4c8f'][i] ?? '#d9533a');
  };

  const drawWaterTank = (p: Place): void => {
    rect(p.x + 8, p.y + 34, 4, p.h - 34, '#8a8a8a');
    rect(p.x + p.w - 12, p.y + 34, 4, p.h - 34, '#8a8a8a');
    ctx.fillStyle = COLORS.water;
    ctx.beginPath();
    ctx.ellipse(p.x + p.w / 2, p.y + 20, 26, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.ellipse(p.x + p.w / 2 - 8, p.y + 12, 8, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  };

  const drawSchool = (p: Place): void => {
    rect(p.x, p.y + 20, p.w, p.h - 20, '#f2d6a0');
    rect(p.x - 6, p.y + 10, p.w + 12, 12, '#3f7d8c');
    for (let i = 0; i < 4; i += 1) rect(p.x + 14 + i * 38, p.y + 36, 18, 18, '#f6e7a8');
    rect(p.x + p.w / 2 - 9, p.y + p.h - 26, 18, 26, '#7a5230');
    rect(p.x + p.w - 10, p.y - 10, 2, 24, '#5a4630');
    rect(p.x + p.w - 8, p.y - 10, 12, 4, '#2e8b3d');
    rect(p.x + p.w - 8, p.y - 6, 12, 4, '#f3f3f3');
    rect(p.x + p.w - 8, p.y - 2, 12, 4, '#e8872d');
  };

  const drawSquare = (p: Place): void => {
    ctx.fillStyle = '#e4cfa0';
    ctx.beginPath();
    ctx.ellipse(p.x + p.w / 2, p.y + p.h / 2, p.w / 2, p.h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = COLORS.roadEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
    // Banyan tree in the middle
    drawTree(p.x + p.w / 2, p.y + p.h / 2, 18);
    rect(p.x + 22, p.y + p.h / 2 + 22, 24, 5, '#8a6238');
    rect(p.x + p.w - 46, p.y + p.h / 2 + 22, 24, 5, '#8a6238');
  };

  const drawField = (p: Place): void => {
    rect(p.x, p.y, p.w, p.h, COLORS.field);
    for (let y = p.y + 8; y < p.y + p.h - 4; y += 12) {
      rect(p.x + 6, y, p.w - 12, 4, COLORS.fieldRow);
      for (let x = p.x + 12; x < p.x + p.w - 12; x += 16) rect(x, y - 3, 3, 4, COLORS.crop);
    }
  };

  function drawTree(x: number, y: number, r: number): void {
    rect(x - 2, y, 4, r * 0.7, COLORS.trunk);
    ctx.fillStyle = COLORS.treeDark;
    ctx.beginPath();
    ctx.arc(x + 2, y - 2, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = COLORS.tree;
    ctx.beginPath();
    ctx.arc(x - 1, y - 4, r * 0.9, 0, Math.PI * 2);
    ctx.fill();
  }

  const drawPlace = (p: Place): void => {
    switch (p.kind) {
      case 'house':
        return drawHouse(p);
      case 'panchayat':
        return drawPanchayat(p);
      case 'chai-tapri':
        return drawChaiTapri(p);
      case 'shop':
        return drawShop(p);
      case 'water-tank':
        return drawWaterTank(p);
      case 'school':
        return drawSchool(p);
      case 'square':
        return drawSquare(p);
      case 'field':
        return drawField(p);
    }
  };

  const drawVillager = (id: VillagerId, x: number, y: number, index: number, selected: boolean, now: number): void => {
    const bob = Math.sin(now / 420 + index * 1.7) * 1.2;
    const py = y + bob;
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath();
    ctx.ellipse(x, y + 7, 6, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = '#fff6d6';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(x, y + 7, 10, 4.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = colorById.get(id) ?? '#888';
    ctx.beginPath();
    ctx.roundRect(x - 5, py - 6, 10, 13, 4);
    ctx.fill();
    ctx.fillStyle = '#e2b48a';
    ctx.beginPath();
    ctx.arc(x, py - 9, 4.2, 0, Math.PI * 2);
    ctx.fill();
    if (selected) {
      const name = nameById.get(id) ?? id;
      ctx.font = '700 11px "Trebuchet MS", system-ui, sans-serif';
      ctx.textAlign = 'center';
      const w = ctx.measureText(name).width + 12;
      ctx.fillStyle = 'rgba(58,42,28,0.88)';
      ctx.beginPath();
      ctx.roundRect(x - w / 2, py - 32, w, 16, 6);
      ctx.fill();
      ctx.fillStyle = '#fff6d6';
      ctx.fillText(name, x, py - 20);
    }
  };

  const drawLighting = (snapshot: WorldSnapshot): void => {
    const { darkness, warmth } = daylight(snapshot.minuteOfDay);
    if (warmth > 0) rect(0, 0, WORLD.width, WORLD.height, `rgba(255,150,60,${(warmth * 0.16).toFixed(3)})`);
    if (darkness > 0) rect(0, 0, WORLD.width, WORLD.height, `rgba(18,24,70,${darkness.toFixed(3)})`);
    if (darkness > 0.25) {
      // Windows glow at night
      for (const p of PLACES) {
        if (p.kind === 'house') rect(p.x + 8, p.y + 22, 9, 9, 'rgba(255,214,120,0.95)');
      }
    }
  };

  // ------------------------------------------------------------------- API

  const render = (): void => {
    const snapshot = source.getSnapshot();
    const selected = source.getSelectedId();
    const rectPx = canvas.getBoundingClientRect();
    ctx.clearRect(0, 0, rectPx.width, rectPx.height);
    rect(0, 0, rectPx.width, rectPx.height, '#6f9150');

    ctx.save();
    ctx.translate(offsetX, offsetY);
    ctx.scale(scale, scale);
    ctx.beginPath();
    ctx.rect(0, 0, WORLD.width, WORLD.height);
    ctx.clip();

    drawGround();
    for (const p of PLACES) if (p.kind === 'field' || p.kind === 'square') drawPlace(p);
    for (const p of PLACES) if (p.kind !== 'field' && p.kind !== 'square') drawPlace(p);
    for (const t of trees) drawTree(t.x, t.y, t.r);
    for (const p of PLACES) {
      if (p.kind === 'panchayat' || p.kind === 'chai-tapri' || p.kind === 'school' || p.kind === 'water-tank' || p.kind === 'shop') {
        label(p.name, p.x + p.w / 2, p.y + p.h + 22);
      }
    }

    const now = performance.now();
    const ordered = snapshot.villagers
      .map((v, index) => ({ v, index }))
      .sort((a, b) => a.v.position.y - b.v.position.y);
    for (const { v, index } of ordered) {
      drawVillager(v.id, v.position.x, v.position.y, index, v.id === selected, now);
    }

    drawLighting(snapshot);
    ctx.restore();
  };

  const hitTest = (clientX: number, clientY: number): VillagerId | null => {
    const bounds = canvas.getBoundingClientRect();
    const wx = (clientX - bounds.left - offsetX) / scale;
    const wy = (clientY - bounds.top - offsetY) / scale;
    let best: VillagerId | null = null;
    let bestDistance = 14; // world units
    for (const v of source.getSnapshot().villagers) {
      const d = Math.hypot(v.position.x - wx, v.position.y - 3 - wy);
      if (d < bestDistance) {
        bestDistance = d;
        best = v.id;
      }
    }
    return best;
  };

  resize();
  return { resize, render, hitTest, destroy: () => undefined };
}
