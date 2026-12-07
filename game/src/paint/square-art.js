// Lamplight Square, painted once into a background layer, plus the parts that move every frame.
// The focal point is the well in the middle: the fallen moon lights it from below, so every line
// of the square (the cobbles, the rooftops, the two lit doorways) leads the eye to its silver glow.
import { VIEW, PALETTE } from '../config.js';
import { seededRandom } from './rng.js';
import { makeLayer, verticalWash, paintShape, brushStrokes, glow, vignette, paperGrain, starField, tracePoly } from './brush.js';

export const WELL = { x: 640, rimY: 470, baseY: 566, half: 92 };
export const LAMP_POST = { x: 452, baseY: 652, topY: 402 };
export const MOON_RING = { x: 930, y: 118, r: 44 };

/** Paints the static square: sky, rooftops, the bakery, the clocktower foot, cobbles and the well. */
export function paintSquare() {
  const rand = seededRandom(1207);
  const { canvas, ctx } = makeLayer(VIEW.width, VIEW.height);
  verticalWash(ctx, 0, 0, VIEW.width, 420, [[0, '#0b0f2a'], [0.55, '#25264f'], [1, '#4b3a6e']]);
  brushStrokes(ctx, rand, { x: 0, y: 0, w: VIEW.width, h: 400 }, ['#33356a', '#1a1d44', '#4a3d78'], 260, 90, 10, 0.05, 0.12);
  starField(ctx, rand, { x: 0, y: 0, w: VIEW.width, h: 300 }, 170);
  paintMoonRing(ctx);

  // Far rooftops: a jagged band of dark violet with chimneys and a few lit windows.
  const roofs = [[0, 400]];
  let x = 0;
  while (x < VIEW.width) {
    const w = 60 + rand() * 90;
    const h = 250 + rand() * 90;
    roofs.push([x, h], [x + w * 0.5, h - 30 - rand() * 30], [x + w, h]);
    if (rand() < 0.5) roofs.push([x + w * 0.7, h - 10], [x + w * 0.7, h - 44], [x + w * 0.8, h - 44], [x + w * 0.8, h - 8]);
    x += w;
  }
  roofs.push([VIEW.width, 400]);
  paintShape(ctx, roofs, rand, { top: '#2a2148', bottom: '#1c1834', strokes: ['#35295a', '#151229'], count: 160, length: 30, width: 4, alpha: 0.25 });
  for (let i = 0; i < 26; i += 1) {
    const wx = 380 + rand() * 560;
    const wy = 300 + rand() * 80;
    ctx.fillStyle = rand() < 0.5 ? 'rgba(255,190,90,0.55)' : 'rgba(120,130,200,0.35)';
    ctx.fillRect(wx, wy, 8, 11);
  }

  // Middle row of houses behind the well.
  paintShape(ctx, [[360, 470], [360, 300], [470, 250], [580, 300], [580, 470]], rand, { top: '#3d3166', bottom: '#2a2346', strokes: ['#4b3c78', '#2a2246'], count: 120, length: 22, width: 4, alpha: 0.3, outline: '#151025' });
  paintShape(ctx, [[700, 470], [700, 290], [820, 236], [960, 290], [960, 470]], rand, { top: '#3a2f62', bottom: '#272043', strokes: ['#4a3b76', '#2a2246'], count: 120, length: 22, width: 4, alpha: 0.3, outline: '#151025' });
  for (const [wx, wy] of [[392, 340], [520, 340], [740, 330], [880, 330], [800, 400]]) litWindow(ctx, wx, wy, 34, 44);

  paintBakery(ctx, rand);
  paintTowerFoot(ctx, rand);
  paintCobbles(ctx, rand);
  paintHarbourSteps(ctx, rand);
  paintWell(ctx, rand);
  paintLampPost(ctx);
  vignette(ctx, VIEW.width, VIEW.height, WELL.x, 430, 0.6);
  paperGrain(ctx, VIEW.width, VIEW.height, rand, 0.07);
  return canvas;
}

/** The empty place in the sky where the moon should hang: a faint dashed ring and a pale bruise of light. */
function paintMoonRing(ctx) {
  glow(ctx, MOON_RING.x, MOON_RING.y, 120, '#6f7fc0', 0.18);
  ctx.save();
  ctx.strokeStyle = 'rgba(220,235,255,0.5)';
  ctx.setLineDash([6, 9]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(MOON_RING.x, MOON_RING.y, MOON_RING.r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function litWindow(ctx, x, y, w, h) {
  ctx.fillStyle = '#1a1328';
  ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#ffd27a');
  g.addColorStop(1, '#e48a3a');
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#1a1328';
  ctx.fillRect(x + w / 2 - 1.5, y, 3, h);
  ctx.fillRect(x, y + h / 2 - 1.5, w, 3);
  glow(ctx, x + w / 2, y + h / 2, w * 1.6, '#ffb050', 0.25);
}

/** Oda's bakery on the left: a crooked gable, a painted sign, a lit window of loaves and the open oven door. */
function paintBakery(ctx, rand) {
  paintShape(ctx, [[0, 610], [0, 200], [150, 120], [330, 196], [360, 196], [360, 610]], rand, { top: '#7a4a52', bottom: '#4a2a3a', strokes: ['#8c5a5e', '#5a3044', '#a06a60'], count: 420, length: 26, width: 5, alpha: 0.22, outline: '#1d1020' });
  paintShape(ctx, [[-10, 214], [150, 110], [350, 206], [330, 222], [150, 134], [-10, 236]], rand, { top: '#3a2a3e', bottom: '#2a1e30', strokes: ['#4a3550'], count: 60, length: 18, width: 3, alpha: 0.3 });
  // Chimney.
  paintShape(ctx, [[240, 160], [240, 92], [276, 92], [276, 178]], rand, { top: '#6a3a3a', bottom: '#4a2a30', outline: '#1d1020' });
  // The hanging sign.
  ctx.fillStyle = '#2a1a14';
  ctx.fillRect(196, 236, 4, 30);
  ctx.fillRect(316, 236, 4, 30);
  paintShape(ctx, [[176, 262], [340, 262], [340, 316], [176, 316]], rand, { top: '#d9b46a', bottom: '#a8803e', strokes: ['#e8c47a', '#8c6430'], count: 40, length: 16, width: 2, alpha: 0.3, outline: '#3a2410' });
  ctx.fillStyle = '#3a1e10';
  ctx.font = 'bold 26px Georgia, "DejaVu Serif", serif';
  ctx.textAlign = 'center';
  ctx.fillText("ODA'S OVEN", 258, 298);
  // Window full of loaves.
  litWindow(ctx, 30, 360, 96, 80);
  ctx.fillStyle = '#7a4420';
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.ellipse(46 + i * 22, 432, 10, 7, 0, Math.PI, Math.PI * 2);
    ctx.fill();
  }
  // Oven doorway: an arch full of ember light.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(156, 612);
  ctx.lineTo(156, 470);
  ctx.arc(212, 470, 56, Math.PI, 0);
  ctx.lineTo(268, 612);
  ctx.closePath();
  const g = ctx.createRadialGradient(212, 540, 10, 212, 540, 120);
  g.addColorStop(0, '#ffd88a');
  g.addColorStop(0.45, '#f08a3a');
  g.addColorStop(1, '#5a2018');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.clip();
  ctx.fillStyle = '#3a1a14';
  ctx.beginPath();
  ctx.arc(212, 560, 40, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#ffcf6a';
  ctx.beginPath();
  ctx.arc(212, 566, 26, Math.PI, 0);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#2a1410';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(156, 612);
  ctx.lineTo(156, 470);
  ctx.arc(212, 470, 56, Math.PI, 0);
  ctx.lineTo(268, 612);
  ctx.stroke();
  glow(ctx, 212, 560, 200, '#ff9a40', 0.45);
}

/** The foot of the clocktower on the right: big stones, an arched door and stairs going up. */
function paintTowerFoot(ctx, rand) {
  paintShape(ctx, [[990, 620], [1000, 0], [1280, 0], [1280, 620]], rand, { top: '#5d5878', bottom: '#3c3654', strokes: ['#6f6a8c', '#2e2a44', '#7a7090'], count: 520, length: 30, width: 6, alpha: 0.2, outline: '#151025' });
  ctx.strokeStyle = 'rgba(20,16,36,0.55)';
  ctx.lineWidth = 2;
  for (let y = 30; y < 620; y += 44) {
    ctx.beginPath();
    ctx.moveTo(996, y);
    ctx.lineTo(1280, y);
    ctx.stroke();
    for (let x = 1000 + ((y / 44) % 2) * 40; x < 1280; x += 80) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 44);
      ctx.stroke();
    }
  }
  // The stopped tower clock high up: a little lit face showing a minute to midnight.
  ctx.fillStyle = '#211a33';
  ctx.beginPath();
  ctx.arc(1140, 130, 62, 0, Math.PI * 2);
  ctx.fill();
  const cg = ctx.createRadialGradient(1140, 130, 4, 1140, 130, 54);
  cg.addColorStop(0, '#fff1c8');
  cg.addColorStop(1, '#d8b070');
  ctx.fillStyle = cg;
  ctx.beginPath();
  ctx.arc(1140, 130, 54, 0, Math.PI * 2);
  ctx.fill();
  glow(ctx, 1140, 130, 150, '#ffcf7a', 0.25);
  ctx.strokeStyle = '#2a1a10';
  ctx.lineCap = 'round';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(1140, 130);
  ctx.lineTo(1140, 90);
  ctx.moveTo(1140, 130);
  ctx.lineTo(1135, 96);
  ctx.stroke();
  // Arched door with the stair inside.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(1066, 616);
  ctx.lineTo(1066, 470);
  ctx.arc(1124, 470, 58, Math.PI, 0);
  ctx.lineTo(1182, 616);
  ctx.closePath();
  const dg = ctx.createLinearGradient(0, 410, 0, 616);
  dg.addColorStop(0, '#1a1426');
  dg.addColorStop(1, '#3a2a40');
  ctx.fillStyle = dg;
  ctx.fill();
  ctx.clip();
  for (let i = 0; i < 7; i += 1) {
    ctx.fillStyle = i % 2 ? '#5a4054' : '#4a3448';
    ctx.fillRect(1066 + i * 10, 600 - i * 24, 140, 24);
  }
  glow(ctx, 1150, 440, 70, '#ffc070', 0.35);
  ctx.restore();
  ctx.strokeStyle = '#1a1426';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(1066, 616);
  ctx.lineTo(1066, 470);
  ctx.arc(1124, 470, 58, Math.PI, 0);
  ctx.lineTo(1182, 616);
  ctx.stroke();
}

/** Cobbles in perspective: rows of small rounded stones that grow toward the viewer. */
function paintCobbles(ctx, rand) {
  verticalWash(ctx, 0, 470, VIEW.width, 330, [[0, '#3d3452'], [0.5, '#4a3e5c'], [1, '#2a2238']]);
  for (let row = 0; row < 26; row += 1) {
    const t = row / 25;
    const y = 476 + Math.pow(t, 1.5) * 320;
    const size = 6 + t * 26;
    for (let x = -size + (row % 2) * size * 0.6; x < VIEW.width + size; x += size * 1.25) {
      const lightness = 0.75 + rand() * 0.5;
      const near = Math.max(0, 1 - Math.hypot(x - WELL.x, y - 560) / 520);
      ctx.fillStyle = `rgba(${Math.round(90 * lightness + near * 90)},${Math.round(82 * lightness + near * 100)},${Math.round(110 * lightness + near * 120)},0.55)`;
      ctx.beginPath();
      ctx.ellipse(x + rand() * 3, y + rand() * 2, size * 0.55, size * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Warm pools of light spilling from the two doorways.
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const [cx, cy, colour] of [[212, 640, 'rgba(255,140,60,0.22)'], [1124, 640, 'rgba(255,190,110,0.12)']]) {
    const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, 200);
    g.addColorStop(0, colour);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(cx - 200, cy - 80, 400, 200);
  }
  ctx.restore();
}

/** Steps leading down and out of the frame on the left, toward the harbour. */
function paintHarbourSteps(ctx, rand) {
  for (let i = 0; i < 4; i += 1) {
    paintShape(ctx, [[0, 640 + i * 16], [120 - i * 18, 640 + i * 16], [110 - i * 18, 656 + i * 16], [0, 656 + i * 16]], rand, { top: '#4a4060', bottom: '#2a2238', outline: '#151025' });
  }
  ctx.fillStyle = '#4a3020';
  ctx.fillRect(70, 560, 6, 80);
  paintShape(ctx, [[40, 548], [140, 548], [152, 566], [140, 584], [40, 584]], rand, { top: '#c9a46a', bottom: '#9a7840', outline: '#3a2410' });
  ctx.fillStyle = '#2a1a10';
  ctx.font = 'bold 17px Georgia, "DejaVu Serif", serif';
  ctx.textAlign = 'center';
  ctx.fillText('HARBOUR', 92, 572);
}

/** The well: a stone drum, a timber frame with a little roof, the crank wheel and the rope. */
function paintWell(ctx, rand) {
  const { x, rimY, baseY, half } = WELL;
  // Posts and the little roof.
  paintShape(ctx, [[x - half + 6, rimY + 4], [x - half + 6, 318], [x - half + 22, 318], [x - half + 22, rimY + 4]], rand, { top: '#6a4a30', bottom: '#4a3020', outline: '#1a1010' });
  paintShape(ctx, [[x + half - 22, rimY + 4], [x + half - 22, 318], [x + half - 6, 318], [x + half - 6, rimY + 4]], rand, { top: '#6a4a30', bottom: '#4a3020', outline: '#1a1010' });
  paintShape(ctx, [[x - half - 26, 330], [x, 268], [x + half + 26, 330], [x + half + 10, 340], [x, 290], [x - half - 10, 340]], rand, { top: '#5a3a3a', bottom: '#3a2228', strokes: ['#6a4444', '#2a1820'], count: 50, length: 14, width: 3, alpha: 0.4, outline: '#1a1010' });
  // Axle across the top.
  ctx.fillStyle = '#5a3a24';
  ctx.fillRect(x - half + 10, 344, half * 2 + 26, 10);
  // The rope down into the shaft.
  ctx.strokeStyle = '#b8a070';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, 354);
  ctx.lineTo(x, 432);
  ctx.stroke();
  // Stone drum: the back rim, the shaft opening and the front wall.
  ctx.fillStyle = '#1c1830';
  ctx.beginPath();
  ctx.ellipse(x, rimY, half, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  const shaft = ctx.createRadialGradient(x, rimY + 4, 4, x, rimY, half);
  shaft.addColorStop(0, '#ffffff');
  shaft.addColorStop(0.3, '#cfe6ff');
  shaft.addColorStop(1, '#3a4a7a');
  ctx.fillStyle = shaft;
  ctx.beginPath();
  ctx.ellipse(x, rimY, half - 12, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x - half, rimY);
  ctx.lineTo(x - half, baseY);
  ctx.ellipse(x, baseY, half, 18, 0, Math.PI, 0, true);
  ctx.lineTo(x + half, rimY);
  ctx.ellipse(x, rimY, half, 22, 0, 0, Math.PI);
  ctx.closePath();
  const wall = ctx.createLinearGradient(x - half, 0, x + half, 0);
  wall.addColorStop(0, '#3e3858');
  wall.addColorStop(0.5, '#8a86a8');
  wall.addColorStop(1, '#3a3452');
  ctx.fillStyle = wall;
  ctx.fill();
  ctx.clip();
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 8; col += 1) {
      const sx = x - half + col * 24 + (row % 2) * 12;
      const sy = rimY + 8 + row * 22;
      tracePoly(ctx, [[sx + 1, sy + 1], [sx + 22, sy], [sx + 23, sy + 19], [sx, sy + 20]]);
      ctx.strokeStyle = 'rgba(20,16,40,0.6)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
  ctx.restore();
  ctx.strokeStyle = '#d8e8ff';
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(x, rimY, half, 22, 0, Math.PI * 0.05, Math.PI * 0.95);
  ctx.stroke();
  ctx.globalAlpha = 1;
  // A pail by the well and Barnaby's barrel.
  paintShape(ctx, [[x - 150, 600], [x - 120, 600], [x - 116, 570], [x - 154, 570]], rand, { top: '#7a8090', bottom: '#4a4e5a', outline: '#1a1a22' });
}

/** The square's lamp post (its flame is drawn live once Nell lights it). */
function paintLampPost(ctx) {
  const { x, baseY, topY } = LAMP_POST;
  ctx.fillStyle = '#1a1626';
  ctx.fillRect(x - 5, topY, 10, baseY - topY);
  ctx.fillRect(x - 14, baseY - 10, 28, 10);
  ctx.fillRect(x - 20, topY - 4, 40, 6);
  ctx.beginPath();
  ctx.moveTo(x - 16, topY - 4);
  ctx.lineTo(x - 12, topY - 44);
  ctx.lineTo(x + 12, topY - 44);
  ctx.lineTo(x + 16, topY - 4);
  ctx.closePath();
  ctx.fillStyle = 'rgba(80,90,120,0.6)';
  ctx.fill();
  ctx.strokeStyle = '#1a1626';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 16, topY - 44);
  ctx.lineTo(x, topY - 58);
  ctx.lineTo(x + 16, topY - 44);
  ctx.closePath();
  ctx.fillStyle = '#1a1626';
  ctx.fill();
}

/** What moves in the square: the moonlight pouring from the well, the oven flicker, the lamp flame, the crank. */
export function drawSquareLive(ctx, flags, time, crankTurn) {
  const { x, rimY } = WELL;
  if (flags.moonCaught) {
    // The painted layer holds the trapped moon's bright water. Cover it when
    // Nell lifts the moon out, so the rescued light really leaves the well.
    ctx.save();
    const water = ctx.createLinearGradient(0, rimY - 15, 0, rimY + 15);
    water.addColorStop(0, '#111c37');
    water.addColorStop(1, '#354764');
    ctx.fillStyle = water;
    ctx.beginPath();
    ctx.ellipse(x, rimY, WELL.half - 12, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.clip();
    ctx.strokeStyle = 'rgba(174,200,225,0.28)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(x + 12, rimY + 2, 20 + i * 22 + Math.sin(time) * 2, 2 + i * 3, 0, 0, Math.PI);
      ctx.stroke();
    }
    ctx.restore();
  } else {
    const pulse = 0.8 + Math.sin(time * 1.7) * 0.2;
    // A low pool of silver on the cobbles anchors the upward shafts of light.
    ctx.save();
    ctx.translate(x, WELL.baseY + 12);
    ctx.scale(1, 0.22);
    glow(ctx, 0, 0, 220, '#9ab9e8', 0.22 * pulse);
    ctx.restore();
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 7; i += 1) {
      const a = -Math.PI / 2 + (i - 3) * 0.13 + Math.sin(time * 0.6 + i) * 0.03;
      const len = 260 + Math.sin(time * 1.3 + i * 2) * 30;
      const g = ctx.createLinearGradient(x, rimY, x + Math.cos(a) * len, rimY + Math.sin(a) * len);
      g.addColorStop(0, `rgba(210,235,255,${0.32 * pulse})`);
      g.addColorStop(1, 'rgba(210,235,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x - 40 + i * 13, rimY);
      ctx.lineTo(x + Math.cos(a - 0.05) * len, rimY + Math.sin(a - 0.05) * len);
      ctx.lineTo(x + Math.cos(a + 0.05) * len, rimY + Math.sin(a + 0.05) * len);
      ctx.lineTo(x - 30 + i * 13, rimY);
      ctx.fill();
    }
    ctx.restore();
    glow(ctx, x, rimY, 230 * pulse, PALETTE.silver, 0.5);
    // Motes of moon-dust drifting up.
    ctx.fillStyle = 'rgba(235,245,255,0.8)';
    for (let i = 0; i < 18; i += 1) {
      const p = (time * 0.12 + i / 18) % 1;
      const mx = x + Math.sin(i * 7.3 + time * 0.8) * 70 * p;
      ctx.globalAlpha = (1 - p) * 0.9;
      ctx.beginPath();
      ctx.arc(mx, rimY - p * 300, 1.5 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  // Oven flicker.
  glow(ctx, 212, 560, 110 + Math.sin(time * 9) * 8, '#ff8a3a', 0.25);
  // The crank wheel on the right of the frame, turning when used.
  drawCrank(ctx, WELL.x + WELL.half + 22, 349, crankTurn, flags.crankOiled);
  if (flags.lampSquareLit) {
    const { x: lx, topY } = LAMP_POST;
    glow(ctx, lx, topY - 24, 170 + Math.sin(time * 7) * 6, PALETTE.lamp, 0.55);
    ctx.fillStyle = '#fff0b0';
    ctx.beginPath();
    ctx.ellipse(lx, topY - 22, 6, 11 + Math.sin(time * 13), 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** The crank: a spoked wheel on the axle, rusty orange until oiled. */
function drawCrank(ctx, cx, cy, turn, oiled) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(turn);
  ctx.strokeStyle = oiled ? '#9a7a5a' : '#a8552e';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos((i * Math.PI) / 2) * 26, Math.sin((i * Math.PI) / 2) * 26);
    ctx.stroke();
  }
  ctx.fillStyle = oiled ? '#c9a070' : '#7a3a1e';
  ctx.fillRect(22, -4, 22, 8);
  ctx.beginPath();
  ctx.arc(44, 0, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
