import type { Look } from '../../../contracts/index.ts';

const INK = '#342b26';

export interface FigureOptions {
  facing: -1 | 1;
  /** Animation clock in seconds, offset per villager. */
  phase: number;
  moving: boolean;
  /** 1 is the default size. */
  scale: number;
  /** Working villagers swing a little. */
  busy: boolean;
}

function dot(g: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string, width = 1.4): void {
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = fill;
  g.fill();
  if (width > 0) {
    g.lineWidth = width;
    g.strokeStyle = INK;
    g.stroke();
  }
}

/**
 * A small standing villager, drawn from the front in the same flat outlined style as the portraits.
 * (x, y) is the point between the feet.
 */
export function drawPerson(g: CanvasRenderingContext2D, look: Look, x: number, y: number, o: FigureOptions): void {
  const s = o.scale;
  g.save();
  g.translate(x, y);
  g.scale(s, s);

  g.beginPath();
  g.ellipse(0, 1, 8, 3, 0, 0, Math.PI * 2);
  g.fillStyle = 'rgba(30,40,20,0.28)';
  g.fill();

  const swing = o.moving ? Math.sin(o.phase * 11) * 3 : 0;
  const bob = o.moving ? -Math.abs(Math.sin(o.phase * 11)) * 1.5 : o.busy ? Math.sin(o.phase * 4) * 0.5 : 0;
  g.translate(0, bob);

  // Legs.
  g.lineCap = 'round';
  g.lineWidth = 3;
  g.strokeStyle = '#3d3330';
  g.beginPath();
  g.moveTo(-2.6, -9);
  g.lineTo(-2.6 - swing * 0.4, -0.5);
  g.moveTo(2.6, -9);
  g.lineTo(2.6 + swing * 0.4, -0.5);
  g.stroke();

  // Hair at the back.
  if (look.hairStyle === 'long') {
    g.beginPath();
    g.roundRect(-6.5, -31, 13, 18, 4);
    g.fillStyle = look.hair;
    g.fill();
    g.lineWidth = 1.4;
    g.strokeStyle = INK;
    g.stroke();
  }

  // Body.
  g.beginPath();
  g.roundRect(-6, -22, 12, 14, 4);
  g.fillStyle = look.top;
  g.fill();
  g.lineWidth = 1.6;
  g.strokeStyle = INK;
  g.stroke();
  if (look.shawl) {
    g.beginPath();
    g.moveTo(-6, -20);
    g.lineTo(6, -12);
    g.lineTo(6, -9);
    g.lineTo(-6, -17);
    g.closePath();
    g.fillStyle = look.shawl;
    g.fill();
    g.lineWidth = 1.2;
    g.stroke();
  }

  // Arms.
  dot(g, -7.4, -15 + swing * 0.2, 2.1, look.skin, 1.2);
  dot(g, 7.4, -15 - swing * 0.2, 2.1, look.skin, 1.2);

  // Head.
  dot(g, 0, -27, 6.4, look.skin, 1.6);
  g.beginPath();
  switch (look.hairStyle) {
    case 'bald':
      g.arc(-5.6, -28, 1.6, 0, Math.PI * 2);
      g.arc(5.6, -28, 1.6, 0, Math.PI * 2);
      break;
    case 'long':
    case 'bun':
    case 'parted':
    case 'short':
      g.moveTo(-6.4, -27);
      g.quadraticCurveTo(-6.6, -34.5, 0, -34.2);
      g.quadraticCurveTo(6.6, -34.5, 6.4, -27);
      g.quadraticCurveTo(3, -30.6, 0, -30.4);
      g.quadraticCurveTo(-3, -30.6, -6.4, -27);
      break;
  }
  g.fillStyle = look.hair;
  g.fill();
  g.lineWidth = 1.2;
  g.strokeStyle = INK;
  g.stroke();
  if (look.hairStyle === 'bun') dot(g, 0, -36, 3, look.hair, 1.2);
  if (look.cap) {
    g.beginPath();
    g.moveTo(-6.4, -30);
    g.quadraticCurveTo(0, -38, 6.4, -30);
    g.lineTo(5.6, -29);
    g.quadraticCurveTo(0, -33, -5.6, -29);
    g.closePath();
    g.fillStyle = look.cap;
    g.fill();
    g.stroke();
  }
  // Face details, nudged towards the direction of travel.
  const f = o.facing * 1.1;
  dot(g, -2.3 + f, -27, 0.95, INK, 0);
  dot(g, 2.3 + f, -27, 0.95, INK, 0);
  if (look.glasses) {
    g.lineWidth = 0.9;
    g.strokeStyle = INK;
    for (const dx of [-2.3, 2.3]) {
      g.beginPath();
      g.arc(dx + f, -27, 2.2, 0, Math.PI * 2);
      g.stroke();
    }
  }
  if (look.mustache) {
    g.lineWidth = 1.6;
    g.strokeStyle = look.hair;
    g.beginPath();
    g.moveTo(-2.6 + f, -24.2);
    g.lineTo(2.6 + f, -24.2);
    g.stroke();
  }
  if (look.bindi) dot(g, f, -31, 0.8, '#c3302a', 0);
  g.restore();
}

export interface BubbleStyle {
  kind: 'talk' | 'alert' | 'sleep';
  t: number;
}

/** Speech bubble in screen space. (x, y) is the point just above the head. */
export function drawBubble(g: CanvasRenderingContext2D, style: BubbleStyle, x: number, y: number, size: number): void {
  const w = size * 2.1;
  const h = size * 1.5;
  const bx = x - w / 2;
  const by = y - h - size * 0.5;
  g.save();
  g.beginPath();
  g.roundRect(bx, by, w, h, h / 2);
  g.moveTo(x - size * 0.3, by + h - 1);
  g.lineTo(x, by + h + size * 0.5);
  g.lineTo(x + size * 0.35, by + h - 1);
  g.fillStyle = style.kind === 'alert' ? '#fff0d0' : '#fffaf0';
  g.fill();
  g.lineWidth = 1.6;
  g.strokeStyle = INK;
  g.stroke();
  g.fillStyle = INK;
  if (style.kind === 'talk') {
    for (let i = 0; i < 3; i += 1) {
      const lift = Math.sin(style.t * 6 + i * 0.9) * size * 0.12;
      g.beginPath();
      g.arc(bx + w * (0.3 + i * 0.2), by + h / 2 + lift, size * 0.13, 0, Math.PI * 2);
      g.fill();
    }
  } else if (style.kind === 'alert') {
    g.fillStyle = '#c3302a';
    g.font = `800 ${size * 1.15}px system-ui, sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('!', x, by + h / 2 + 1);
  } else {
    g.fillStyle = '#4b5a9a';
    g.font = `800 ${size * 0.95}px system-ui, sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('Zz', x, by + h / 2 + 1);
  }
  g.restore();
}

/** Name tag in screen space, centred on (x, y). */
export function drawTag(g: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, accent: string): void {
  g.save();
  g.font = `700 ${size}px "Trebuchet MS", system-ui, sans-serif`;
  const w = g.measureText(text).width + size * 1.4;
  const h = size * 1.7;
  g.beginPath();
  g.roundRect(x - w / 2, y - h / 2, w, h, h / 2);
  g.fillStyle = '#fff6e0';
  g.fill();
  g.lineWidth = 1.8;
  g.strokeStyle = accent;
  g.stroke();
  g.fillStyle = INK;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, x, y + 0.5);
  g.restore();
}
