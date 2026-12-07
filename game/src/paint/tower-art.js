// The clock room at the top of Hollowmere tower. The focal point is the great glass clock face, lit
// from behind by the town's last lamps and stopped at a minute to midnight; gears crowd the right,
// and on the left a roof hatch stands open on the moonless sky.
import { VIEW, PALETTE } from '../config.js';
import { seededRandom } from './rng.js';
import { makeLayer, verticalWash, paintShape, brushStrokes, glow, vignette, paperGrain, starField } from './brush.js';

export const CLOCK = { x: 660, y: 300, r: 200 };
export const HATCH = { x: 70, y: 170, w: 200, h: 300 };
export const GEARS = [
  { x: 1080, y: 250, r: 110, teeth: 18, dir: 1 },
  { x: 1210, y: 420, r: 70, teeth: 12, dir: -1.6 },
  { x: 960, y: 470, r: 52, teeth: 10, dir: -2.1 },
];

/** Paints the clock room: timber walls, the open hatch on the sky, the clock's frame and the floor. */
export function paintTower() {
  const rand = seededRandom(4402);
  const { canvas, ctx } = makeLayer(VIEW.width, VIEW.height);
  verticalWash(ctx, 0, 0, VIEW.width, 600, [[0, '#2a1a24'], [1, '#3e2a30']]);
  // Wall boards.
  for (let x = 0; x < VIEW.width; x += 64) {
    paintShape(ctx, [[x, 0], [x + 62, 0], [x + 62, 600], [x, 600]], rand, { top: x % 128 ? '#4a2e32' : '#432a2e', bottom: '#2a1a1e', strokes: ['#5a3a3a', '#2a1a1c'], count: 30, length: 50, width: 2, angle: Math.PI / 2, alpha: 0.3, outline: '#1a0e12' });
  }
  // Rafters.
  paintShape(ctx, [[0, 60], [1280, 30], [1280, 62], [0, 92]], rand, { top: '#5a3a2a', bottom: '#3a2418', outline: '#140a08' });
  paintShape(ctx, [[300, 0], [340, 0], [420, 120], [380, 120]], rand, { top: '#5a3a2a', bottom: '#3a2418', outline: '#140a08' });

  // The open hatch onto the night sky.
  const { x, y, w, h } = HATCH;
  verticalWash(ctx, x, y, w, h, [[0, '#0b1030'], [1, '#3a3a6a']]);
  starField(ctx, rand, { x, y, w, h }, 40);
  ctx.strokeStyle = 'rgba(220,235,255,0.5)';
  ctx.setLineDash([5, 8]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x + w * 0.55, y + 80, 30, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  // Roof slates seen through the hatch.
  paintShape(ctx, [[x, y + h], [x, y + h - 60], [x + w, y + h - 100], [x + w, y + h]], rand, { top: '#3a3448', bottom: '#2a2436', strokes: ['#4a4458'], count: 30, length: 14, width: 3, alpha: 0.4 });
  ctx.strokeStyle = '#1a0e10';
  ctx.lineWidth = 12;
  ctx.strokeRect(x, y, w, h);
  // The hatch door swung open against the wall.
  paintShape(ctx, [[x + w + 6, y - 6], [x + w + 70, y + 30], [x + w + 70, y + h - 20], [x + w + 6, y + h + 6]], rand, { top: '#6a4430', bottom: '#4a2e20', strokes: ['#7a5038', '#3a2418'], count: 40, length: 40, width: 3, angle: Math.PI / 2, alpha: 0.3, outline: '#140a08' });

  // Clock frame: a heavy brass ring set into the wall.
  ctx.fillStyle = '#1a0e12';
  ctx.beginPath();
  ctx.arc(CLOCK.x, CLOCK.y, CLOCK.r + 30, 0, Math.PI * 2);
  ctx.fill();
  const ring = ctx.createLinearGradient(CLOCK.x - CLOCK.r, CLOCK.y - CLOCK.r, CLOCK.x + CLOCK.r, CLOCK.y + CLOCK.r);
  ring.addColorStop(0, '#e8c070');
  ring.addColorStop(0.5, '#8a6030');
  ring.addColorStop(1, '#c09050');
  ctx.strokeStyle = ring;
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.arc(CLOCK.x, CLOCK.y, CLOCK.r + 12, 0, Math.PI * 2);
  ctx.stroke();
  // The glass face, lit from behind.
  const face = ctx.createRadialGradient(CLOCK.x, CLOCK.y, 20, CLOCK.x, CLOCK.y, CLOCK.r);
  face.addColorStop(0, '#fff4d6');
  face.addColorStop(0.7, '#f0d49a');
  face.addColorStop(1, '#c8984a');
  ctx.fillStyle = face;
  ctx.beginPath();
  ctx.arc(CLOCK.x, CLOCK.y, CLOCK.r, 0, Math.PI * 2);
  ctx.fill();
  // Glazing bars seen from inside (the numerals read backwards from in here).
  ctx.strokeStyle = 'rgba(90,60,30,0.5)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(CLOCK.x + Math.cos(a) * 40, CLOCK.y + Math.sin(a) * 40);
    ctx.lineTo(CLOCK.x + Math.cos(a) * CLOCK.r, CLOCK.y + Math.sin(a) * CLOCK.r);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(60,36,20,0.75)';
  ctx.font = 'bold 30px Georgia, "DejaVu Serif", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const numerals = ['XII', 'XI', 'X', 'IX', 'VIII', 'VII', 'VI', 'V', 'IV', 'III', 'II', 'I'];
  for (let i = 0; i < 12; i += 1) {
    const a = -Math.PI / 2 - (i / 12) * Math.PI * 2;
    ctx.save();
    ctx.translate(CLOCK.x + Math.cos(a) * (CLOCK.r - 34), CLOCK.y + Math.sin(a) * (CLOCK.r - 34));
    ctx.scale(-1, 1);
    ctx.fillText(numerals[i], 0, 0);
    ctx.restore();
  }
  ctx.textBaseline = 'alphabetic';
  glow(ctx, CLOCK.x, CLOCK.y, 420, '#ffcf80', 0.32);

  // Floor boards and the stair well down on the right.
  paintShape(ctx, [[0, 590], [1280, 570], [1280, 800], [0, 800]], rand, { top: '#5a3a2a', bottom: '#2a1810', strokes: ['#6a4430', '#3a2418'], count: 260, length: 70, width: 3, angle: 0.02, alpha: 0.25 });
  ctx.strokeStyle = 'rgba(20,10,8,0.6)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i += 1) {
    const yy = 590 + Math.pow(i / 8, 1.4) * 210;
    ctx.beginPath();
    ctx.moveTo(0, yy);
    ctx.lineTo(1280, yy - 20 * (1 - i / 8));
    ctx.stroke();
  }
  ctx.fillStyle = '#140a08';
  ctx.beginPath();
  ctx.ellipse(1170, 690, 100, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 3; i += 1) {
    ctx.fillStyle = i % 2 ? '#4a2e20' : '#3a2418';
    ctx.fillRect(1090 + i * 22, 676 + i * 8, 140 - i * 30, 8);
  }
  ctx.strokeStyle = '#6a4430';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(1060, 690);
  ctx.lineTo(1060, 600);
  ctx.lineTo(1250, 600);
  ctx.stroke();
  // A workbench with tools under the clock.
  paintShape(ctx, [[360, 560], [520, 560], [520, 576], [360, 576]], rand, { top: '#6a4430', bottom: '#4a2e20', outline: '#140a08' });
  ctx.fillStyle = '#3a2418';
  ctx.fillRect(370, 576, 10, 46);
  ctx.fillRect(500, 576, 10, 46);
  ctx.fillStyle = '#b8b0a0';
  ctx.fillRect(386, 548, 30, 6);
  ctx.fillStyle = '#d6a83c';
  ctx.beginPath();
  ctx.arc(460, 552, 8, 0, Math.PI * 2);
  ctx.fill();

  brushStrokes(ctx, rand, { x: 0, y: 0, w: VIEW.width, h: 600 }, ['#ffcf80'], 40, 40, 2, 0.8, 0.05);
  vignette(ctx, VIEW.width, VIEW.height, CLOCK.x, CLOCK.y + 60, 0.62);
  paperGrain(ctx, VIEW.width, VIEW.height, rand, 0.07);
  return canvas;
}

function drawGear(ctx, gear, angle) {
  ctx.save();
  ctx.translate(gear.x, gear.y);
  ctx.rotate(angle * gear.dir);
  ctx.beginPath();
  for (let i = 0; i < gear.teeth * 2; i += 1) {
    const a = (i / (gear.teeth * 2)) * Math.PI * 2;
    const r = i % 2 ? gear.r : gear.r + 12;
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  const g = ctx.createLinearGradient(-gear.r, -gear.r, gear.r, gear.r);
  g.addColorStop(0, '#d6a850');
  g.addColorStop(1, '#6a4420');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = '#2a1608';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#3a2418';
  for (let i = 0; i < 5; i += 1) {
    const a = (i / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * gear.r * 0.55, Math.sin(a) * gear.r * 0.55, gear.r * 0.18, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(0, 0, gear.r * 0.14, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * The clock's hands (stopped at a minute to midnight until wound, then ticking), the gears and the
 * pendulum. `clockTime` is how many seconds the clock has run since it was wound.
 */
export function drawTowerLive(ctx, flags, time, clockTime) {
  const running = flags.clockWound;
  const turn = running ? clockTime * 0.35 : 0;
  for (const gear of GEARS) drawGear(ctx, gear, turn);
  // Hands: seen from inside, so they turn the other way.
  const minute = running ? Math.min(1, clockTime / 3) : 0;
  const minuteAngle = -Math.PI / 2 + ((1 - minute) / 60) * Math.PI * 2;
  const hourAngle = -Math.PI / 2 + 0.03;
  ctx.save();
  ctx.translate(CLOCK.x, CLOCK.y);
  ctx.strokeStyle = '#1e120a';
  ctx.lineCap = 'round';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(hourAngle) * 110, Math.sin(hourAngle) * 110);
  ctx.stroke();
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(minuteAngle) * 170, Math.sin(minuteAngle) * 170);
  ctx.stroke();
  ctx.fillStyle = '#d6a83c';
  ctx.beginPath();
  ctx.arc(0, 0, 16, 0, Math.PI * 2);
  ctx.fill();
  // The keyhole in the hub.
  ctx.fillStyle = '#1e120a';
  ctx.beginPath();
  ctx.arc(0, -3, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-2, -2, 4, 9);
  ctx.restore();
  // Pendulum below the clock.
  const swing = running ? Math.sin(time * 2.4) * 0.28 : 0;
  ctx.save();
  ctx.translate(CLOCK.x, CLOCK.y + CLOCK.r + 30);
  ctx.rotate(swing);
  ctx.fillStyle = '#8a6030';
  ctx.fillRect(-3, 0, 6, 150);
  ctx.fillStyle = '#d6a83c';
  ctx.beginPath();
  ctx.arc(0, 160, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (running) glow(ctx, CLOCK.x, CLOCK.y, 300 + Math.sin(time * 2.4) * 20, PALETTE.lamp, 0.18);
}
