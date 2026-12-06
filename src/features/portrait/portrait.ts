import type { Feeling, Look } from '../../contracts/index.ts';

/** Ink colour shared by every drawing in the game. */
export const INK = '#342b26';

const FACE_COLORS: Record<Feeling, string> = {
  happy: '#7cc04a',
  content: '#a9cb58',
  focused: '#93c562',
  tired: '#d9bb4b',
  hungry: '#eaa63c',
  lonely: '#8fb4d9',
  worried: '#e3a03b',
  annoyed: '#ea8e3c',
  angry: '#d9534a',
};

export const FEELING_LABELS: Record<Feeling, string> = {
  happy: 'Happy',
  content: 'Content',
  focused: 'Focused',
  tired: 'Tired',
  hungry: 'Hungry',
  lonely: 'Lonely',
  worried: 'Worried',
  annoyed: 'Annoyed',
  angry: 'Angry',
};

export const FEELING_COLORS = FACE_COLORS;

/** Why someone feels the way they do, in a short phrase. Used as a tooltip. */
export const FEELING_REASONS: Record<Feeling, string> = {
  happy: 'Their needs are met and the day has been kind.',
  content: 'Nothing is wrong, nothing is wonderful.',
  focused: 'Busy with their work and in a decent mood.',
  tired: 'Their energy is low.',
  hungry: 'They have not eaten in a while.',
  lonely: 'They have not had company for a long time.',
  worried: 'An open village problem is weighing on them.',
  annoyed: 'Small things have piled up.',
  angry: 'A recent argument or a broken promise is still fresh.',
};

function setup(canvas: HTMLCanvasElement, size: number): CanvasRenderingContext2D {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(size * dpr);
  canvas.height = Math.round(size * dpr);
  canvas.style.width = `${size}px`;
  canvas.style.height = `${size}px`;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D is not available');
  ctx.setTransform(dpr * (size / 100), 0, 0, dpr * (size / 100), 0, 0);
  ctx.clearRect(0, 0, 100, 100);
  return ctx;
}

function outline(ctx: CanvasRenderingContext2D, fill: string, width = 2.2): void {
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = width;
  ctx.strokeStyle = INK;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();
}

function mouth(ctx: CanvasRenderingContext2D, feeling: Feeling): void {
  ctx.beginPath();
  switch (feeling) {
    case 'happy':
      ctx.moveTo(42, 56);
      ctx.quadraticCurveTo(50, 65, 58, 56);
      break;
    case 'content':
    case 'focused':
      ctx.moveTo(43, 57);
      ctx.quadraticCurveTo(50, 61, 57, 57);
      break;
    case 'angry':
    case 'annoyed':
      ctx.moveTo(43, 60);
      ctx.quadraticCurveTo(50, 55, 57, 60);
      break;
    case 'tired':
      ctx.moveTo(44, 59);
      ctx.lineTo(56, 59);
      break;
    case 'lonely':
    case 'worried':
      ctx.moveTo(43, 60);
      ctx.quadraticCurveTo(50, 56, 57, 60);
      break;
    case 'hungry':
      ctx.ellipse(50, 59, 3.5, 2.6, 0, 0, Math.PI * 2);
      break;
  }
  ctx.lineWidth = 2;
  ctx.strokeStyle = INK;
  ctx.lineCap = 'round';
  ctx.stroke();
}

/** A flat, outlined bust. Each villager has a unique silhouette: hair, glasses, moustache, shawl, cap. */
export function drawPortrait(canvas: HTMLCanvasElement, look: Look, size: number, feeling: Feeling = 'content', background = true): void {
  const ctx = setup(canvas, size);
  if (background) {
    ctx.beginPath();
    ctx.roundRect(2, 2, 96, 96, 18);
    const g = ctx.createLinearGradient(0, 0, 0, 100);
    g.addColorStop(0, '#f8ebc9');
    g.addColorStop(1, '#ecd8a8');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#8a6a43';
    ctx.stroke();
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(2, 2, 96, 96, 18);
    ctx.clip();
  }

  // Long hair falls behind the shoulders.
  if (look.hairStyle === 'long') {
    ctx.beginPath();
    ctx.moveTo(26, 40);
    ctx.quadraticCurveTo(22, 78, 30, 88);
    ctx.lineTo(70, 88);
    ctx.quadraticCurveTo(78, 78, 74, 40);
    ctx.closePath();
    outline(ctx, look.hair);
  }

  // Shoulders and clothes.
  ctx.beginPath();
  ctx.moveTo(8, 104);
  ctx.quadraticCurveTo(10, 72, 50, 70);
  ctx.quadraticCurveTo(90, 72, 92, 104);
  ctx.closePath();
  outline(ctx, look.top);
  if (look.shawl) {
    ctx.beginPath();
    ctx.moveTo(18, 78);
    ctx.quadraticCurveTo(46, 94, 80, 74);
    ctx.lineTo(90, 104);
    ctx.lineTo(60, 104);
    ctx.quadraticCurveTo(46, 90, 28, 86);
    ctx.closePath();
    outline(ctx, look.shawl, 2);
  }
  // Collar line.
  ctx.beginPath();
  ctx.moveTo(40, 71);
  ctx.lineTo(50, 82);
  ctx.lineTo(60, 71);
  ctx.lineWidth = 2;
  ctx.strokeStyle = INK;
  ctx.stroke();

  // Neck.
  ctx.beginPath();
  ctx.roundRect(43, 60, 14, 16, 4);
  outline(ctx, look.skin, 2);

  // Ears.
  for (const x of [29, 71]) {
    ctx.beginPath();
    ctx.ellipse(x, 46, 4.5, 6, 0, 0, Math.PI * 2);
    outline(ctx, look.skin, 2);
  }

  // Head.
  ctx.beginPath();
  ctx.ellipse(50, 44, 21, 24, 0, 0, Math.PI * 2);
  outline(ctx, look.skin);

  // Hair on top of the head.
  ctx.beginPath();
  switch (look.hairStyle) {
    case 'short':
      ctx.moveTo(28, 40);
      ctx.quadraticCurveTo(26, 16, 50, 15);
      ctx.quadraticCurveTo(74, 16, 72, 40);
      ctx.quadraticCurveTo(62, 28, 50, 29);
      ctx.quadraticCurveTo(38, 28, 28, 40);
      break;
    case 'parted':
      ctx.moveTo(28, 42);
      ctx.quadraticCurveTo(24, 14, 52, 14);
      ctx.quadraticCurveTo(76, 16, 72, 42);
      ctx.quadraticCurveTo(68, 28, 54, 27);
      ctx.quadraticCurveTo(38, 30, 28, 42);
      break;
    case 'bun':
      ctx.moveTo(28, 42);
      ctx.quadraticCurveTo(24, 16, 50, 15);
      ctx.quadraticCurveTo(76, 16, 72, 42);
      ctx.quadraticCurveTo(62, 26, 50, 28);
      ctx.quadraticCurveTo(38, 26, 28, 42);
      break;
    case 'long':
      ctx.moveTo(27, 48);
      ctx.quadraticCurveTo(22, 14, 50, 14);
      ctx.quadraticCurveTo(78, 14, 73, 48);
      ctx.quadraticCurveTo(70, 28, 50, 27);
      ctx.quadraticCurveTo(30, 28, 27, 48);
      break;
    case 'bald':
      ctx.moveTo(28, 42);
      ctx.quadraticCurveTo(27, 34, 31, 30);
      ctx.quadraticCurveTo(32, 38, 34, 44);
      ctx.moveTo(72, 42);
      ctx.quadraticCurveTo(73, 34, 69, 30);
      ctx.quadraticCurveTo(68, 38, 66, 44);
      break;
  }
  outline(ctx, look.hair, 2);
  if (look.hairStyle === 'bun') {
    ctx.beginPath();
    ctx.arc(50, 12, 8, 0, Math.PI * 2);
    outline(ctx, look.hair, 2);
  }
  if (look.cap) {
    ctx.beginPath();
    ctx.moveTo(27, 30);
    ctx.quadraticCurveTo(50, 6, 73, 30);
    ctx.lineTo(70, 34);
    ctx.quadraticCurveTo(50, 22, 30, 34);
    ctx.closePath();
    outline(ctx, look.cap, 2);
  }

  // Brows and eyes.
  const angry = feeling === 'angry' || feeling === 'annoyed';
  const sad = feeling === 'worried' || feeling === 'lonely';
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = INK;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(35, angry ? 36 : sad ? 34 : 37);
  ctx.lineTo(45, angry ? 39 : sad ? 37 : 36);
  ctx.moveTo(65, angry ? 36 : sad ? 34 : 37);
  ctx.lineTo(55, angry ? 39 : sad ? 37 : 36);
  ctx.stroke();
  const lid = feeling === 'tired' ? 1.7 : 3.4;
  for (const x of [41, 59]) {
    ctx.beginPath();
    ctx.ellipse(x, 46, 2.8, lid, 0, 0, Math.PI * 2);
    ctx.fillStyle = INK;
    ctx.fill();
  }
  // Nose.
  ctx.beginPath();
  ctx.moveTo(50, 47);
  ctx.quadraticCurveTo(46, 55, 51, 55);
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = 'rgba(52,43,38,0.7)';
  ctx.stroke();

  if (look.mustache) {
    ctx.beginPath();
    ctx.moveTo(40, 57);
    ctx.quadraticCurveTo(50, 52, 60, 57);
    ctx.quadraticCurveTo(50, 60, 40, 57);
    outline(ctx, look.hair, 1.6);
  }
  mouth(ctx, feeling);

  if (look.bindi) {
    ctx.beginPath();
    ctx.arc(50, 33, 2.2, 0, Math.PI * 2);
    ctx.fillStyle = '#c3302a';
    ctx.fill();
  }
  if (look.glasses) {
    ctx.lineWidth = 2;
    ctx.strokeStyle = INK;
    for (const x of [41, 59]) {
      ctx.beginPath();
      ctx.arc(x, 46, 7, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(48, 45);
    ctx.lineTo(52, 45);
    ctx.stroke();
  }
  if (background) ctx.restore();
}

/** A small round face that shows how someone feels. */
export function drawMoodFace(canvas: HTMLCanvasElement, feeling: Feeling, size: number): void {
  const ctx = setup(canvas, size);
  ctx.beginPath();
  ctx.arc(50, 50, 44, 0, Math.PI * 2);
  const g = ctx.createRadialGradient(40, 36, 6, 50, 50, 48);
  g.addColorStop(0, '#ffffff55');
  g.addColorStop(1, '#00000000');
  outline(ctx, FACE_COLORS[feeling], 5);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.fillStyle = INK;
  const squint = feeling === 'tired' ? 3 : 7;
  for (const x of [34, 66]) {
    ctx.beginPath();
    ctx.ellipse(x, 42, 6, squint, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (feeling === 'angry' || feeling === 'annoyed') {
    ctx.lineWidth = 6;
    ctx.strokeStyle = INK;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(24, 26);
    ctx.lineTo(42, 33);
    ctx.moveTo(76, 26);
    ctx.lineTo(58, 33);
    ctx.stroke();
  }
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.strokeStyle = INK;
  ctx.beginPath();
  switch (feeling) {
    case 'happy':
      ctx.moveTo(30, 62);
      ctx.quadraticCurveTo(50, 84, 70, 62);
      break;
    case 'content':
    case 'focused':
      ctx.moveTo(32, 64);
      ctx.quadraticCurveTo(50, 74, 68, 64);
      break;
    case 'angry':
    case 'annoyed':
      ctx.moveTo(32, 74);
      ctx.quadraticCurveTo(50, 60, 68, 74);
      break;
    case 'tired':
      ctx.moveTo(34, 70);
      ctx.lineTo(66, 70);
      break;
    case 'hungry':
      ctx.ellipse(50, 70, 9, 7, 0, 0, Math.PI * 2);
      break;
    case 'lonely':
    case 'worried':
      ctx.moveTo(32, 74);
      ctx.quadraticCurveTo(50, 62, 68, 74);
      break;
  }
  ctx.stroke();
}

export function PortraitCanvas(look: Look, size: number, feeling: Feeling = 'content', className = 'portrait'): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.className = className;
  drawPortrait(canvas, look, size, feeling);
  return canvas;
}

export function MoodFaceCanvas(feeling: Feeling, size: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.className = 'mood-face';
  drawMoodFace(canvas, feeling, size);
  return canvas;
}
