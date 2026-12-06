import type { VillagerId, VillageRenderer, WorldSnapshot } from '../../../contracts/index.ts';
import { PLACES, WORLD } from '../../../data/places.ts';
import { VILLAGERS } from '../../../data/villagers.ts';
import { multiplyColor, daylight } from './daylight.ts';
import { drawBubble, drawPerson, drawTag } from './figure.ts';
import { buildScene, type Scene } from './scene.ts';

export interface RendererSource {
  getSnapshot(): WorldSnapshot;
  getSelectedId(): VillagerId | null;
  getHoverId(): VillagerId | null;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 3;
/** World units a person stands tall, roughly. */
const PERSON_SCALE = 1.25;
const STATIC_RESOLUTION = 2.6;

/** Short label shown over each place. */
const LABELS: Record<string, { text: string; dx: number; dy: number }> = {
  'panchayat-bhavan': { text: 'Panchayat Bhavan', dx: 0, dy: 132 },
  'dubey-house': { text: 'Pradhan Ji’s House', dx: 0, dy: 70 },
  school: { text: 'Primary School', dx: 0, dy: 124 },
  'pani-chowk': { text: 'Water Tank', dx: -14, dy: 114 },
  'prahlad-house': { text: 'Prahlad’s House', dx: 0, dy: 70 },
  square: { text: 'Village Square', dx: 0, dy: 112 },
  kirana: { text: 'Kirana Store', dx: 0, dy: 68 },
  'chai-tapri': { text: 'Chai Tapri', dx: 0, dy: 66 },
  'vikas-house': { text: 'Vikas’s House', dx: 0, dy: 64 },
  'binod-house': { text: 'Binod’s House', dx: 0, dy: 64 },
  'bus-stop': { text: 'Bus Stop', dx: 0, dy: 54 },
  'mla-kothi': { text: 'Vidhayak’s Kothi', dx: 0, dy: 72 },
  'banrakas-house': { text: 'Banrakas’s House', dx: 0, dy: 84 },
  'madhav-house': { text: 'Madhav’s House', dx: 0, dy: 70 },
  'village-fields': { text: 'Village Fields', dx: 0, dy: 140 },
};

const PROFILE_BY_ID = new Map(VILLAGERS.map((v, i) => [v.id, { profile: v, index: i }]));

interface Shown {
  x: number;
  y: number;
}

export function createVillageRenderer(canvas: HTMLCanvasElement, source: RendererSource): VillageRenderer {
  const maybeCtx = canvas.getContext('2d');
  if (!maybeCtx) throw new Error('Canvas 2D is not available in this browser');
  const g: CanvasRenderingContext2D = maybeCtx;

  let width = 1;
  let height = 1;
  let dpr = 1;
  let zoom = 1;
  let cx = WORLD.width / 2;
  let cy = WORLD.height / 2;
  let scene: Scene | null = null;
  let lastRender = performance.now();
  const shown = new Map<VillagerId, Shown>();
  const clock0 = performance.now();

  const baseScale = (): number => Math.min(width / WORLD.width, height / WORLD.height);
  const scale = (): number => baseScale() * zoom;

  function clampCamera(): void {
    const s = scale();
    const halfW = width / (2 * s);
    const halfH = height / (2 * s);
    cx = WORLD.width <= halfW * 2 ? WORLD.width / 2 : Math.min(WORLD.width - halfW, Math.max(halfW, cx));
    cy = WORLD.height <= halfH * 2 ? WORLD.height / 2 : Math.min(WORLD.height - halfH, Math.max(halfH, cy));
  }

  const toScreenX = (wx: number): number => width / 2 + (wx - cx) * scale();
  const toScreenY = (wy: number): number => height / 2 + (wy - cy) * scale();

  function toWorld(clientX: number, clientY: number): { x: number; y: number } {
    const rect = canvas.getBoundingClientRect();
    const s = scale();
    return { x: cx + (clientX - rect.left - width / 2) / s, y: cy + (clientY - rect.top - height / 2) / s };
  }

  function resize(): void {
    const rect = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    clampCamera();
  }

  function render(): void {
    const now = performance.now();
    const dt = Math.min(0.1, (now - lastRender) / 1000);
    lastRender = now;
    const t = (now - clock0) / 1000;
    const snapshot = source.getSnapshot();
    scene ??= buildScene(STATIC_RESOLUTION);

    // Smooth the simulation's whole-minute steps.
    const follow = 1 - Math.pow(0.0008, dt);
    for (const v of snapshot.villagers) {
      const s = shown.get(v.id);
      if (!s || Math.hypot(s.x - v.position.x, s.y - v.position.y) > 90) shown.set(v.id, { x: v.position.x, y: v.position.y });
      else {
        s.x += (v.position.x - s.x) * follow;
        s.y += (v.position.y - s.y) * follow;
      }
    }

    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = '#8fb862';
    g.fillRect(0, 0, width, height);
    const s = scale();
    g.save();
    g.translate(width / 2 - cx * s, height / 2 - cy * s);
    g.scale(s, s);
    g.imageSmoothingQuality = 'high';
    g.drawImage(scene.canvas, 0, 0, WORLD.width, WORLD.height);

    drawAnimatedScenery(snapshot, scene, t);

    // Villagers back to front.
    const selectedId = source.getSelectedId();
    const order = [...snapshot.villagers].sort((a, b) => (shown.get(a.id)?.y ?? a.position.y) - (shown.get(b.id)?.y ?? b.position.y));
    for (const v of order) {
      const entry = PROFILE_BY_ID.get(v.id);
      const p = shown.get(v.id);
      if (!entry || !p) continue;
      if (v.activity === 'sleeping') continue;
      drawPerson(g, entry.profile.look, p.x, p.y, {
        facing: v.facing,
        phase: t + entry.index * 1.7,
        moving: v.activity === 'walking' || v.path.length > 0,
        scale: PERSON_SCALE,
        busy: v.activity === 'working',
      });
    }
    g.restore();

    // Evening: multiply the scene by a night colour, then add warm lights on top.
    const light = daylight(snapshot.minuteOfDay);
    const wet = snapshot.weather.kind === 'rain' ? 0.18 : snapshot.weather.kind === 'light-rain' ? 0.1 : snapshot.weather.kind === 'cloudy' ? 0.06 : 0;
    g.save();
    g.globalCompositeOperation = 'multiply';
    g.fillStyle = multiplyColor(snapshot.minuteOfDay);
    g.fillRect(0, 0, width, height);
    if (wet > 0) {
      g.fillStyle = `rgba(${Math.round(255 - wet * 260)},${Math.round(255 - wet * 200)},${Math.round(255 - wet * 120)},1)`;
      g.fillRect(0, 0, width, height);
    }
    g.restore();
    if (light.darkness > 0.12) drawLights(light.darkness, scene, t);
    drawSleepers(snapshot, t);
    drawWeather(snapshot, t);

    // UI drawn in screen space so text stays crisp.
    drawLabels();
    const hoverId = source.getHoverId();
    for (const v of snapshot.villagers) {
      const p = shown.get(v.id);
      if (!p || v.activity === 'sleeping') continue;
      const sx = toScreenX(p.x);
      const sy = toScreenY(p.y);
      const unit = Math.min(1.5, Math.max(0.9, s * 1.02));
      if (v.id === selectedId) drawSelection(sx, sy, unit, t);
      if (v.bubble && v.bubble !== 'sleep') drawBubble(g, { kind: v.bubble, t }, sx, sy - 40 * PERSON_SCALE * s * 0.9 - 2, 12 * unit);
    }
    for (const id of [hoverId, selectedId]) {
      if (!id) continue;
      const p = shown.get(id);
      const entry = PROFILE_BY_ID.get(id);
      const v = snapshot.villagers.find((x) => x.id === id);
      if (!p || !entry || !v) continue;
      const sx = toScreenX(p.x);
      const sy = toScreenY(p.y);
      const headY = sy - 38 * PERSON_SCALE * s * 0.9;
      const tagY = v.bubble && v.bubble !== 'sleep' ? headY - 44 * Math.min(1.3, s) : headY - 16;
      drawTag(g, entry.profile.name.split(' ')[0] as string, sx, tagY, 12.5, id === selectedId ? '#e8a12b' : '#8a6a43');
    }
  }

  function drawAnimatedScenery(snapshot: WorldSnapshot, sc: Scene, t: number): void {
    // Flags.
    for (const f of sc.flags) {
      const stripes = ['#f08a2e', '#fffaf0', '#2f8f4a'];
      for (let i = 0; i < 3; i += 1) {
        g.beginPath();
        const y0 = f.y + i * 4;
        g.moveTo(f.x, y0);
        for (let k = 0; k <= 6; k += 1) {
          const x = f.x + (k / 6) * f.w;
          g.lineTo(x, y0 + Math.sin(t * 5 + k * 0.9) * 1.8 * (k / 6));
        }
        for (let k = 6; k >= 0; k -= 1) {
          const x = f.x + (k / 6) * f.w;
          g.lineTo(x, y0 + 4 + Math.sin(t * 5 + k * 0.9) * 1.8 * (k / 6));
        }
        g.closePath();
        g.fillStyle = stripes[i] as string;
        g.fill();
      }
      g.lineWidth = 1.2;
      g.strokeStyle = '#342b26';
      g.strokeRect(f.x, f.y, 1, 12);
    }
    // Steam over the tea.
    for (const sm of sc.smoke) {
      for (let i = 0; i < 3; i += 1) {
        const phase = (t * 0.6 + i / 3) % 1;
        g.beginPath();
        g.arc(sm.x + Math.sin(phase * 6 + i) * 3, sm.y - phase * 22, 2 + phase * 3, 0, Math.PI * 2);
        g.fillStyle = `rgba(255,255,255,${0.5 * (1 - phase)})`;
        g.fill();
      }
    }
    // Thursday haat.
    const haat = snapshot.weekday === 3 && snapshot.minuteOfDay >= 420 && snapshot.minuteOfDay < 840;
    if (haat) {
      const colors = ['#d9534a', '#e2b23a', '#5da0a6', '#9a6a8e'];
      sc.stalls.forEach((st, i) => {
        g.beginPath();
        g.rect(st.x, st.y + 10, 32, 14);
        g.fillStyle = '#d8c29a';
        g.fill();
        g.lineWidth = 2;
        g.strokeStyle = '#674d3a';
        g.stroke();
        for (let k = 0; k < 4; k += 1) {
          g.beginPath();
          g.moveTo(st.x - 2 + k * 9, st.y);
          g.lineTo(st.x + 7 + k * 9, st.y);
          g.lineTo(st.x + 9 + k * 9, st.y + 11);
          g.lineTo(st.x + k * 9, st.y + 11);
          g.closePath();
          g.fillStyle = k % 2 ? '#fff6e2' : (colors[i % colors.length] as string);
          g.fill();
          g.lineWidth = 1.4;
          g.stroke();
        }
        for (let k = 0; k < 5; k += 1) {
          g.beginPath();
          g.arc(st.x + 5 + k * 6, st.y + 18, 2.4, 0, Math.PI * 2);
          g.fillStyle = ['#e8892f', '#7aa06a', '#d9534a', '#e2b23a', '#b9a0d0'][k] as string;
          g.fill();
        }
      });
    }
  }

  function drawLights(darkness: number, sc: Scene, t: number): void {
    g.save();
    g.globalCompositeOperation = 'lighter';
    const s = scale();
    for (const l of sc.lights) {
      const flicker = 1 + Math.sin(t * 7 + l.x) * 0.04;
      const r = l.radius * s * flicker;
      const x = toScreenX(l.x);
      const y = toScreenY(l.y);
      const grad = g.createRadialGradient(x, y, 0, x, y, r);
      const a = Math.min(0.5, darkness * l.strength * 0.7);
      grad.addColorStop(0, withAlpha(l.color, a));
      grad.addColorStop(1, withAlpha(l.color, 0));
      g.fillStyle = grad;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    g.restore();
  }

  /** Sleeping villagers are indoors: show a small "Zz" over their door. */
  function drawSleepers(snapshot: WorldSnapshot, t: number): void {
    const s = scale();
    const selectedId = source.getSelectedId();
    for (const v of snapshot.villagers) {
      if (v.activity !== 'sleeping' || v.placeId === null) continue;
      const place = PLACES.find((p) => p.id === v.placeId);
      if (!place) continue;
      const sx = toScreenX(place.entry.x + ((PROFILE_BY_ID.get(v.id)?.index ?? 0) % 3) * 9 - 9);
      const sy = toScreenY(place.entry.y - 12) + Math.sin(t * 2 + (PROFILE_BY_ID.get(v.id)?.index ?? 0)) * 2;
      g.save();
      g.font = `800 ${Math.round(11 * Math.min(1.5, Math.max(0.9, s)))}px system-ui, sans-serif`;
      g.textAlign = 'center';
      g.fillStyle = v.id === selectedId ? '#ffd86a' : 'rgba(210,222,255,0.9)';
      g.strokeStyle = 'rgba(30,38,90,0.8)';
      g.lineWidth = 3;
      g.strokeText('Zz', sx, sy);
      g.fillText('Zz', sx, sy);
      g.restore();
    }
  }

  function drawWeather(snapshot: WorldSnapshot, t: number): void {
    const kind = snapshot.weather.kind;
    if (kind === 'cloudy' || kind === 'rain' || kind === 'light-rain') {
      for (let i = 0; i < 3; i += 1) {
        const x = ((t * 8 + i * width * 0.45) % (width * 1.4)) - width * 0.2;
        const y = height * (0.22 + i * 0.28);
        g.beginPath();
        g.ellipse(x, y, width * 0.16, height * 0.08, 0, 0, Math.PI * 2);
        g.fillStyle = 'rgba(40,52,70,0.07)';
        g.fill();
      }
    }
    if (kind === 'rain' || kind === 'light-rain') {
      const count = kind === 'rain' ? 190 : 80;
      g.save();
      g.strokeStyle = 'rgba(200,225,255,0.55)';
      g.lineWidth = 1.2;
      g.beginPath();
      for (let i = 0; i < count; i += 1) {
        const seed = i * 97.13;
        const fall = (t * (kind === 'rain' ? 1.9 : 1.4) + (seed % 1)) % 1;
        const x = ((seed * 7.1) % 1.1) * width - 20 + fall * 30;
        const y = fall * (height + 40) - 20;
        g.moveTo(x, y);
        g.lineTo(x - 5, y + 13);
      }
      g.stroke();
      g.restore();
    }
  }

  function drawLabels(): void {
    const s = scale();
    const size = Math.round(11.5 * Math.min(1.35, Math.max(0.9, s * 0.98)));
    for (const p of PLACES) {
      const spec = LABELS[p.id];
      if (!spec) continue;
      drawLabelPill(spec.text, toScreenX(p.x + p.w / 2 + spec.dx), toScreenY(p.y + spec.dy), size);
    }
  }

  function drawLabelPill(text: string, x: number, y: number, size: number): void {
    g.save();
    g.font = `700 ${size}px "Trebuchet MS", system-ui, sans-serif`;
    const w = g.measureText(text).width + size * 1.5;
    const h = size * 1.75;
    g.beginPath();
    g.roundRect(x - w / 2, y - h / 2, w, h, h * 0.45);
    g.fillStyle = 'rgba(255,248,228,0.94)';
    g.fill();
    g.lineWidth = 1.6;
    g.strokeStyle = '#674d3a';
    g.stroke();
    g.fillStyle = '#3a2a1c';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(text, x, y + 0.5);
    g.restore();
  }

  function drawSelection(x: number, y: number, unit: number, t: number): void {
    g.save();
    g.lineWidth = 3 * unit;
    g.strokeStyle = '#e8a12b';
    g.fillStyle = 'rgba(255,214,110,0.28)';
    const pulse = 1 + Math.sin(t * 4) * 0.06;
    g.beginPath();
    g.ellipse(x, y + 1, 15 * unit * pulse, 6.5 * unit * pulse, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.restore();
  }

  function hitTest(clientX: number, clientY: number): VillagerId | null {
    const snapshot = source.getSnapshot();
    const w = toWorld(clientX, clientY);
    let best: VillagerId | null = null;
    let bestDistance = 20;
    for (const v of snapshot.villagers) {
      const place = v.activity === 'sleeping' && v.placeId ? PLACES.find((p) => p.id === v.placeId) : null;
      const p = place ? { x: place.entry.x, y: place.entry.y - 12 } : shown.get(v.id) ?? v.position;
      const dx = w.x - p.x;
      const dy = w.y - (p.y - 14);
      const d = Math.hypot(dx, dy * 0.8);
      if (d < bestDistance) {
        bestDistance = d;
        best = v.id;
      }
    }
    return best;
  }

  function zoomBy(factor: number, clientX?: number, clientY?: number): void {
    const before = clientX !== undefined && clientY !== undefined ? toWorld(clientX, clientY) : { x: cx, y: cy };
    zoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom * factor));
    if (clientX !== undefined && clientY !== undefined) {
      const rect = canvas.getBoundingClientRect();
      const s = scale();
      cx = before.x - (clientX - rect.left - width / 2) / s;
      cy = before.y - (clientY - rect.top - height / 2) / s;
    }
    clampCamera();
  }

  return {
    resize,
    render,
    hitTest,
    zoomBy,
    panBy(dxPx, dyPx) {
      const s = scale();
      cx -= dxPx / s;
      cy -= dyPx / s;
      clampCamera();
    },
    resetView() {
      zoom = 1;
      cx = WORLD.width / 2;
      cy = WORLD.height / 2;
      clampCamera();
    },
    destroy() {
      scene = null;
      shown.clear();
    },
  };
}

/** "#ffcf70" and an alpha to an rgba() string. */
function withAlpha(hex: string, alpha: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
}
