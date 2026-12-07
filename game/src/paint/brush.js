// Painterly drawing helpers shared by every background and character: layered gradients, brush-stroke
// texture clipped to a shape, soft glows, wobbly hand-drawn outlines and a film of paper grain.
import { between } from './rng.js';

/** An offscreen canvas of the given size and its 2D context. */
export function makeLayer(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return { canvas, ctx: canvas.getContext('2d') };
}

/** Fills the rectangle with a vertical gradient through `stops` ([offset, colour] pairs). */
export function verticalWash(ctx, x, y, w, h, stops) {
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

/** Traces a closed polygon from [x, y] pairs. */
export function tracePoly(ctx, points) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
}

/** The polygon with each edge broken into wobbling steps, like a line drawn by hand. */
export function wobble(points, rand, amount = 2.5, step = 22) {
  const out = [];
  for (let i = 0; i < points.length; i += 1) {
    const [ax, ay] = points[i];
    const [bx, by] = points[(i + 1) % points.length];
    const n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / step));
    for (let k = 0; k < n; k += 1) {
      const t = k / n;
      out.push([ax + (bx - ax) * t + between(rand, -amount, amount), ay + (by - ay) * t + between(rand, -amount, amount)]);
    }
  }
  return out;
}

/** Fills a polygon with a gradient between two colours along its height, then lays brush strokes inside it. */
export function paintShape(ctx, points, rand, { top, bottom, strokes = [], count = 140, length = 26, width = 3, angle = 0.15, alpha = 0.18, outline = null }) {
  const shape = wobble(points, rand, 1.6);
  let minY = Infinity;
  let maxY = -Infinity;
  for (const [, y] of shape) {
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
  }
  ctx.save();
  tracePoly(ctx, shape);
  const g = ctx.createLinearGradient(0, minY, 0, maxY);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fill();
  if (strokes.length > 0) {
    ctx.clip();
    let minX = Infinity;
    let maxX = -Infinity;
    for (const [x] of shape) {
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
    }
    brushStrokes(ctx, rand, { x: minX, y: minY, w: maxX - minX, h: maxY - minY }, strokes, count, length, width, angle, alpha);
  }
  ctx.restore();
  if (outline) {
    ctx.save();
    tracePoly(ctx, shape);
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();
  }
}

/** Short tapered strokes scattered over a box, in the given colours, all leaning near `angle`. */
export function brushStrokes(ctx, rand, box, colours, count, length, width, angle, alpha) {
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < count; i += 1) {
    const x = box.x + rand() * box.w;
    const y = box.y + rand() * box.h;
    const a = angle + between(rand, -0.35, 0.35);
    const l = length * between(rand, 0.5, 1.3);
    ctx.globalAlpha = alpha * between(rand, 0.5, 1.2);
    ctx.strokeStyle = colours[Math.floor(rand() * colours.length)];
    ctx.lineWidth = width * between(rand, 0.6, 1.4);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + Math.cos(a) * l * 0.5, y + Math.sin(a) * l * 0.5 + between(rand, -2, 2), x + Math.cos(a) * l, y + Math.sin(a) * l);
    ctx.stroke();
  }
  ctx.restore();
}

/** A soft radial light added on top of what is there. */
export function glow(ctx, x, y, radius, colour, strength = 0.6) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, withAlpha(colour, strength));
  g.addColorStop(0.35, withAlpha(colour, strength * 0.35));
  g.addColorStop(1, withAlpha(colour, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.restore();
}

/** Darkens the frame's edges so the eye goes to the middle. */
export function vignette(ctx, width, height, cx, cy, strength = 0.55) {
  const g = ctx.createRadialGradient(cx, cy, Math.min(width, height) * 0.25, cx, cy, Math.max(width, height) * 0.75);
  g.addColorStop(0, 'rgba(5,6,16,0)');
  g.addColorStop(1, `rgba(5,6,16,${strength})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, width, height);
}

/** A light speckle of paper grain over the whole layer. */
export function paperGrain(ctx, width, height, rand, alpha = 0.06) {
  const tile = makeLayer(128, 128);
  const img = tile.ctx.createImageData(128, 128);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.floor(rand() * 255);
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  tile.ctx.putImageData(img, 0, 0);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.globalCompositeOperation = 'overlay';
  ctx.fillStyle = ctx.createPattern(tile.canvas, 'repeat');
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
}

/** Scattered stars, brighter ones with a small cross of light. */
export function starField(ctx, rand, box, count) {
  ctx.save();
  for (let i = 0; i < count; i += 1) {
    const x = box.x + rand() * box.w;
    const y = box.y + Math.pow(rand(), 1.6) * box.h;
    const r = rand() < 0.08 ? between(rand, 1.4, 2.2) : between(rand, 0.4, 1.1);
    ctx.globalAlpha = between(rand, 0.35, 0.95);
    ctx.fillStyle = rand() < 0.2 ? '#ffe9c4' : '#dfe8ff';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    if (r > 1.3) {
      ctx.globalAlpha *= 0.5;
      ctx.fillRect(x - r * 3, y - 0.4, r * 6, 0.8);
      ctx.fillRect(x - 0.4, y - r * 3, 0.8, r * 6);
    }
  }
  ctx.restore();
}

/** A '#rrggbb' colour as an rgba() string with the given alpha. */
export function withAlpha(hex, alpha) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${Math.max(0, Math.min(1, alpha)).toFixed(3)})`;
}

/** Mixes two '#rrggbb' colours, t = 0 gives a, t = 1 gives b. */
export function mix(a, b, t) {
  const x = parseInt(a.slice(1), 16);
  const y = parseInt(b.slice(1), 16);
  const ch = (s) => Math.round(((x >> s) & 255) * (1 - t) + ((y >> s) & 255) * t);
  return `#${((1 << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).slice(1)}`;
}
