// Harbour Steps, painted once, plus its moving parts. The focal point is Wren's lantern on its post at
// the end of the pier: dark at first (the whole harbour sits in cold blue), then a pool of gold once
// Nell lights it. Above the boat the sea shows no moon at all, only a broken stripe of stars.
import { VIEW, PALETTE } from '../config.js';
import { seededRandom } from './rng.js';
import { makeLayer, verticalWash, paintShape, brushStrokes, glow, vignette, paperGrain, starField } from './brush.js';

export const LANTERN = { x: 640, y: 438, baseY: 640 };

/** Paints the harbour: sky, headland, the sea, the moored boat, the net rack and the pier planks. */
export function paintHarbour() {
  const rand = seededRandom(3301);
  const { canvas, ctx } = makeLayer(VIEW.width, VIEW.height);
  verticalWash(ctx, 0, 0, VIEW.width, 400, [[0, '#08142a'], [0.6, '#17304e'], [1, '#2c4a66']]);
  brushStrokes(ctx, rand, { x: 0, y: 0, w: VIEW.width, h: 380 }, ['#1c3a5a', '#0f2240', '#2a4a6a'], 220, 100, 10, 0.02, 0.12);
  starField(ctx, rand, { x: 0, y: 0, w: VIEW.width, h: 330 }, 150);

  // Headland and the far town on it.
  paintShape(ctx, [[0, 390], [0, 300], [140, 270], [300, 296], [420, 340], [520, 388]], rand, { top: '#1c2840', bottom: '#122036', strokes: ['#24324e'], count: 60, length: 20, width: 4, alpha: 0.3 });
  for (let i = 0; i < 9; i += 1) {
    ctx.fillStyle = 'rgba(255,190,100,0.5)';
    ctx.fillRect(40 + rand() * 300, 300 + rand() * 50, 4, 5);
  }

  // The sea: dark bands with stripes of starlight and no moon path.
  verticalWash(ctx, 0, 386, VIEW.width, 200, [[0, '#1d3a58'], [1, '#0a1a2c']]);
  ctx.save();
  for (let i = 0; i < 160; i += 1) {
    const y = 392 + Math.pow(rand(), 1.3) * 180;
    const x = rand() * VIEW.width;
    ctx.globalAlpha = 0.2 + rand() * 0.4;
    ctx.fillStyle = rand() < 0.7 ? '#4a6a8a' : '#a8c0dc';
    ctx.fillRect(x, y, 12 + rand() * 40 * (y / 500), 1.6);
  }
  ctx.restore();

  paintBoat(ctx, rand);
  paintNetRack(ctx, rand);
  paintPier(ctx, rand);
  paintLanternPost(ctx);

  // Steps up to the square on the right.
  for (let i = 0; i < 5; i += 1) {
    paintShape(ctx, [[1150 + i * 18, 690 - i * 26], [1280, 690 - i * 26], [1280, 668 - i * 26], [1158 + i * 18, 668 - i * 26]], rand, { top: '#5a5070', bottom: '#3a3250', outline: '#151025' });
  }
  ctx.fillStyle = '#4a3020';
  ctx.fillRect(1200, 470, 6, 90);
  paintShape(ctx, [[1150, 456], [1256, 456], [1256, 494], [1150, 494], [1138, 475]], rand, { top: '#c9a46a', bottom: '#9a7840', outline: '#3a2410' });
  ctx.fillStyle = '#2a1a10';
  ctx.font = 'bold 17px Georgia, "DejaVu Serif", serif';
  ctx.textAlign = 'center';
  ctx.fillText('SQUARE', 1202, 481);

  vignette(ctx, VIEW.width, VIEW.height, LANTERN.x, 460, 0.6);
  paperGrain(ctx, VIEW.width, VIEW.height, rand, 0.07);
  return canvas;
}

/** The Plover: a fat fishing boat moored beyond the pier, its mast stabbing up into the empty sky. */
function paintBoat(ctx, rand) {
  ctx.fillStyle = '#3a2a1e';
  ctx.fillRect(946, 120, 7, 330);
  ctx.fillRect(880, 200, 140, 5);
  paintShape(ctx, [[890, 204], [1010, 204], [990, 300], [906, 300]], rand, { top: '#a89a80', bottom: '#6a604e', strokes: ['#c0b090', '#5a5040'], count: 30, length: 18, width: 3, alpha: 0.3, outline: '#2a2018' });
  paintShape(ctx, [[790, 440], [1130, 440], [1100, 512], [830, 512]], rand, { top: '#7a3a2e', bottom: '#3a1a18', strokes: ['#8a4a3a', '#2a1210'], count: 120, length: 30, width: 4, alpha: 0.25, outline: '#140a0a' });
  ctx.fillStyle = '#e8d8a8';
  ctx.fillRect(810, 452, 300, 5);
  ctx.fillStyle = '#f0e2c0';
  ctx.font = 'italic bold 22px Georgia, "DejaVu Serif", serif';
  ctx.textAlign = 'left';
  ctx.fillText('Plover', 990, 490);
  ctx.strokeStyle = '#6a5a40';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(950, 124);
  ctx.lineTo(1124, 440);
  ctx.moveTo(950, 124);
  ctx.lineTo(800, 440);
  ctx.stroke();
}

/** A rack of drying nets on the left, sagging between poles, floats strung along the top. */
function paintNetRack(ctx, rand) {
  ctx.fillStyle = '#3a2a1e';
  for (const x of [110, 220, 330]) ctx.fillRect(x, 360, 8, 210);
  ctx.fillRect(104, 360, 236, 8);
  ctx.strokeStyle = 'rgba(200,190,160,0.55)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 24; i += 1) {
    const x0 = 114 + i * 9.5;
    ctx.beginPath();
    ctx.moveTo(x0, 368);
    ctx.quadraticCurveTo(x0 + 18, 470, x0 + 4, 540 + Math.sin(i) * 6);
    ctx.stroke();
  }
  for (let j = 0; j < 9; j += 1) {
    ctx.beginPath();
    ctx.moveTo(114, 380 + j * 18);
    ctx.quadraticCurveTo(220, 400 + j * 22, 334, 380 + j * 18);
    ctx.stroke();
  }
  for (let i = 0; i < 8; i += 1) {
    ctx.fillStyle = i % 2 ? '#d8502e' : '#e8c040';
    ctx.beginPath();
    ctx.arc(124 + i * 28, 372, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  brushStrokes(ctx, rand, { x: 100, y: 370, w: 240, h: 180 }, ['#8a7a5a'], 30, 10, 1, 1.4, 0.2);
}

/** The pier: planks in perspective, bollards and a coil of rope. */
function paintPier(ctx, rand) {
  paintShape(ctx, [[0, 560], [1280, 540], [1280, 800], [0, 800]], rand, { top: '#5a4636', bottom: '#2a1e18', strokes: ['#6a5040', '#3a2a20'], count: 300, length: 60, width: 3, angle: 0, alpha: 0.25 });
  ctx.strokeStyle = 'rgba(20,12,10,0.6)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 12; i += 1) {
    const y = 560 + Math.pow(i / 11, 1.4) * 240;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1280, y - 20 * (1 - i / 11));
    ctx.stroke();
  }
  for (const x of [470, 1080]) {
    paintShape(ctx, [[x - 16, 590], [x + 16, 590], [x + 14, 540], [x - 14, 540]], rand, { top: '#3a3040', bottom: '#1a1420', outline: '#0a0810' });
  }
  ctx.strokeStyle = '#b8a070';
  ctx.lineWidth = 4;
  for (let r = 8; r < 30; r += 6) {
    ctx.beginPath();
    ctx.ellipse(380, 650, r * 1.6, r * 0.5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

/** The lantern post Wren mends by; its glass box is drawn dark here and lit live. */
function paintLanternPost(ctx) {
  const { x, y, baseY } = LANTERN;
  ctx.fillStyle = '#1a1420';
  ctx.fillRect(x - 5, y + 10, 10, baseY - y - 10);
  ctx.fillRect(x - 14, baseY - 8, 28, 8);
  ctx.fillRect(x - 3, y - 30, 32, 5);
  ctx.strokeStyle = '#1a1420';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 26, y - 26);
  ctx.lineTo(x + 26, y - 14);
  ctx.stroke();
}

/** Lantern (cold or lit), water shimmer and the light pool on the planks. */
export function drawHarbourLive(ctx, flags, time) {
  const { x, y } = LANTERN;
  const lx = x + 26;
  const ly = y;
  ctx.save();
  ctx.fillStyle = flags.wrenLit ? 'rgba(255,214,120,0.95)' : 'rgba(60,80,110,0.75)';
  ctx.fillRect(lx - 14, ly - 14, 28, 34);
  ctx.strokeStyle = '#1a1420';
  ctx.lineWidth = 3;
  ctx.strokeRect(lx - 14, ly - 14, 28, 34);
  ctx.beginPath();
  ctx.moveTo(lx - 18, ly - 14);
  ctx.lineTo(lx, ly - 26);
  ctx.lineTo(lx + 18, ly - 14);
  ctx.stroke();
  ctx.restore();
  if (flags.wrenLit) {
    glow(ctx, lx, ly + 4, 260 + Math.sin(time * 6) * 10, PALETTE.lamp, 0.55);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(lx, 620, 10, lx, 620, 300);
    g.addColorStop(0, 'rgba(255,180,80,0.28)');
    g.addColorStop(1, 'rgba(255,180,80,0)');
    ctx.fillStyle = g;
    ctx.fillRect(lx - 300, 520, 600, 220);
    // Gold path on the water below the lantern.
    for (let i = 0; i < 14; i += 1) {
      const wy = 400 + i * 11;
      ctx.fillStyle = `rgba(255,200,110,${0.28 - i * 0.015})`;
      ctx.fillRect(lx - 30 - i * 4 + Math.sin(time * 2 + i) * 6, wy, 60 + i * 8, 2);
    }
    ctx.restore();
  }
  // Moving glints on the sea.
  ctx.save();
  ctx.fillStyle = 'rgba(180,210,240,0.35)';
  for (let i = 0; i < 26; i += 1) {
    const gx = (i * 97 + time * 18 * (1 + (i % 3))) % VIEW.width;
    const gy = 400 + ((i * 37) % 150);
    ctx.fillRect(gx, gy, 18 + (i % 4) * 6, 1.5);
  }
  ctx.restore();
}
