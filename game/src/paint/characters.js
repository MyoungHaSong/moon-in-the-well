// The cast, drawn in code: Nell the lamplighter and the four townsfolk of Hollowmere. Each figure is
// built from a few bold shapes so it reads by silhouette (Nell's stovepipe hat and hooked pole,
// Barnaby's barrel belly, Oda's knotted headscarf, Wren's hunched oilskin, Tamsin's huge goggles),
// then lit with a warm rim on one side. Every function draws with its feet at (0, 0) facing right.

const SKIN = '#f0c39d';
const SKIN_SHADE = '#c98d6b';

function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function poly(ctx, points, fill, stroke = null) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function vGrad(ctx, y0, y1, a, b) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, a);
  g.addColorStop(1, b);
  return g;
}

/** A soft dark ellipse under a figure, so it stands on the ground. */
function groundShadow(ctx, width) {
  ctx.save();
  const g = ctx.createRadialGradient(0, 0, 2, 0, 0, width);
  g.addColorStop(0, 'rgba(5,5,15,0.55)');
  g.addColorStop(1, 'rgba(5,5,15,0)');
  ctx.fillStyle = g;
  ctx.scale(1, 0.25);
  ctx.beginPath();
  ctx.arc(0, 0, width, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Eyes and a mouth that opens while the character is speaking. */
function face(ctx, x, y, size, talking, time, look = 1) {
  ctx.fillStyle = '#1a1420';
  ctx.beginPath();
  ctx.arc(x + size * 0.35 * look, y - size * 0.15, size * 0.11, 0, Math.PI * 2);
  ctx.arc(x - size * 0.12 * look, y - size * 0.15, size * 0.11, 0, Math.PI * 2);
  ctx.fill();
  const open = talking ? (Math.sin(time * 22) * 0.5 + 0.5) * size * 0.18 : 0;
  ctx.fillStyle = '#5a2632';
  ctx.beginPath();
  ctx.ellipse(x + size * 0.15 * look, y + size * 0.3, size * 0.18, Math.max(1.2, open), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(230,110,110,0.35)';
  ctx.beginPath();
  ctx.arc(x + size * 0.45 * look, y + size * 0.12, size * 0.16, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Nell Wick, the lamplighter. `pose` = { walk: phase in radians or null, lit: whether the pole's
 * wick burns, talking, time, reach: 0..1 how far she stretches the pole out }.
 */
export function drawNell(ctx, pose) {
  const { walk = null, lit = false, talking = false, time = 0, reach = 0 } = pose;
  const step = walk === null ? 0 : Math.sin(walk);
  const bob = walk === null ? Math.sin(time * 2) * 1.2 : Math.abs(Math.cos(walk)) * -4;
  groundShadow(ctx, 46);
  ctx.save();
  ctx.translate(0, bob);
  // Legs and boots.
  for (const side of [-1, 1]) {
    const swing = step * side * 13;
    ctx.save();
    ctx.translate(side * 7, -62);
    ctx.rotate((swing * Math.PI) / 180);
    ctx.fillStyle = '#231a2b';
    ctx.fillRect(-5, 0, 10, 56);
    poly(ctx, [[-7, 50], [12, 50], [16, 62], [-7, 62]], '#3b2418');
    ctx.restore();
  }
  // Long coat, flared at the hem.
  poly(ctx, [[-20, -150], [20, -150], [34, -58], [24, -52], [-26, -52], [-34, -58]], vGrad(ctx, -150, -52, '#2f6f73', '#1b3a46'));
  ctx.fillStyle = 'rgba(255,200,120,0.25)';
  ctx.fillRect(18, -146, 5, 88);
  ctx.fillStyle = '#e0b860';
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.arc(4, -138 + i * 20, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Back arm.
  ctx.save();
  ctx.translate(-14, -142);
  ctx.rotate(-step * 0.35 + 0.15);
  ctx.fillStyle = '#204a52';
  ctx.fillRect(-6, 0, 12, 52);
  ellipse(ctx, 0, 54, 6, 6, SKIN_SHADE);
  ctx.restore();
  // Scarf: a wrap at the neck and a tail streaming back.
  const flutter = Math.sin(time * 5) * 4;
  poly(ctx, [[-16, -156], [17, -156], [15, -146], [-16, -146]], '#d2452f');
  poly(ctx, [[-12, -152], [-44, -140 + flutter], [-52, -128 + flutter], [-40, -132 + flutter], [-10, -144]], '#b8362a');
  // Head, bob of hair and the stovepipe hat.
  ellipse(ctx, 2, -172, 15, 16, SKIN);
  poly(ctx, [[-16, -182], [8, -186], [4, -176], [-12, -160], [-18, -166]], '#3a2230');
  face(ctx, 4, -170, 15, talking, time);
  poly(ctx, [[-26, -186], [30, -188], [30, -182], [-26, -180]], '#17131f');
  poly(ctx, [[-14, -186], [17, -187], [21, -244], [-11, -240]], vGrad(ctx, -244, -186, '#2c2338', '#120e18'));
  ctx.fillStyle = '#c99a3c';
  ctx.fillRect(-13, -198, 32, 6);
  ellipse(ctx, 3, -195, 4, 4, '#ffd97a');
  // Front arm holding the lighting pole.
  const lift = reach * 0.6;
  ctx.save();
  ctx.translate(14, -142);
  ctx.rotate(-0.5 - lift + step * 0.12);
  ctx.fillStyle = '#2a5c63';
  ctx.fillRect(-6, 0, 12, 46);
  ellipse(ctx, 0, 48, 6, 6, SKIN);
  ctx.restore();
  // The pole: from her hand up past the hat, ending in a hook and a little wick cage.
  const handX = 14 + Math.sin(0.5 + lift) * 46;
  const handY = -142 + Math.cos(0.5 + lift) * 46;
  const tipX = handX + 34 + reach * 50;
  const tipY = -268 - reach * 20;
  ctx.strokeStyle = '#6a4a2c';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(handX - 8, handY + 40);
  ctx.lineTo(tipX, tipY);
  ctx.stroke();
  ctx.strokeStyle = '#b08a4a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(tipX + 8, tipY + 2, 8, Math.PI, Math.PI * 2.4);
  ctx.stroke();
  ctx.fillStyle = '#2b2230';
  ctx.fillRect(tipX - 4, tipY - 2, 8, 10);
  if (lit) {
    const f = Math.sin(time * 17) * 1.5;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(tipX, tipY - 4, 0, tipX, tipY - 4, 46);
    g.addColorStop(0, 'rgba(255,200,90,0.9)');
    g.addColorStop(0.3, 'rgba(255,150,60,0.35)');
    g.addColorStop(1, 'rgba(255,120,40,0)');
    ctx.fillStyle = g;
    ctx.fillRect(tipX - 46, tipY - 50, 92, 92);
    ctx.restore();
    poly(ctx, [[tipX - 4, tipY - 2], [tipX + f, tipY - 16], [tipX + 4, tipY - 2]], '#ffe39a');
  }
  ctx.restore();
}

/** Barnaby, the well-keeper: a barrel belly on a barrel, a white beard, a flat cap and a pipe. */
export function drawBarnaby(ctx, pose) {
  const { talking = false, time = 0, happy = false } = pose;
  groundShadow(ctx, 60);
  // His barrel seat.
  poly(ctx, [[-34, 0], [34, 0], [38, -60], [-38, -60]], vGrad(ctx, -60, 0, '#7a4a2a', '#3b2216'));
  ctx.strokeStyle = '#2a1a12';
  ctx.lineWidth = 3;
  for (const y of [-14, -46]) {
    ctx.beginPath();
    ctx.moveTo(-37, y);
    ctx.lineTo(37, y);
    ctx.stroke();
  }
  const breathe = Math.sin(time * 1.6) * 1.5;
  // Boots dangling.
  poly(ctx, [[-30, -60], [-14, -60], [-10, -20], [-30, -20]], '#2a2230');
  poly(ctx, [[6, -60], [22, -60], [26, -20], [6, -20]], '#2a2230');
  poly(ctx, [[-34, -22], [-6, -22], [-4, -10], [-36, -10]], '#3a2418');
  poly(ctx, [[4, -22], [32, -22], [34, -10], [2, -10]], '#3a2418');
  // Belly and coat.
  ctx.beginPath();
  ctx.ellipse(0, -110 - breathe, 50, 56 + breathe, 0, 0, Math.PI * 2);
  ctx.fillStyle = vGrad(ctx, -170, -55, '#8a5a36', '#4a2c1c');
  ctx.fill();
  ctx.fillStyle = 'rgba(255,190,120,0.22)';
  ctx.beginPath();
  ctx.ellipse(30, -112, 14, 44, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2418';
  ctx.fillRect(-48, -84, 96, 8);
  // Arms folded over the belly.
  poly(ctx, [[-44, -128], [36, -102], [34, -88], [-46, -112]], '#6a4128');
  ellipse(ctx, 36, -96, 9, 8, SKIN);
  // Head, beard, cap, pipe.
  ellipse(ctx, 4, -176, 22, 22, SKIN);
  poly(ctx, [[-18, -172], [26, -172], [30, -150], [14, -126], [-6, -126], [-22, -150]], '#eef0f4');
  face(ctx, 6, -180, 18, talking, time);
  if (happy) {
    ctx.strokeStyle = '#1a1420';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(10, -166, 6, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }
  poly(ctx, [[-24, -190], [28, -194], [36, -186], [-24, -182]], '#3c4a3a');
  ctx.beginPath();
  ctx.ellipse(2, -194, 24, 10, -0.05, Math.PI, Math.PI * 2);
  ctx.fillStyle = '#4b5c47';
  ctx.fill();
  ctx.strokeStyle = '#5a3a22';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(18, -160);
  ctx.lineTo(42, -156);
  ctx.stroke();
  poly(ctx, [[38, -168], [48, -168], [47, -154], [39, -154]], '#5a3a22');
  const puff = (time * 0.6) % 1;
  ctx.fillStyle = `rgba(220,225,240,${0.4 * (1 - puff)})`;
  ctx.beginPath();
  ctx.arc(46 + puff * 10, -176 - puff * 40, 5 + puff * 8, 0, Math.PI * 2);
  ctx.fill();
}

/** Oda, the baker: round, flour-dusted apron, a knotted yellow headscarf and a rolling pin. */
export function drawOda(ctx, pose) {
  const { talking = false, time = 0 } = pose;
  groundShadow(ctx, 50);
  const sway = Math.sin(time * 1.3) * 1.5;
  poly(ctx, [[-14, -8], [-2, -8], [-2, 0], [-18, 0]], '#3a2418');
  poly(ctx, [[4, -8], [16, -8], [20, 0], [4, 0]], '#3a2418');
  // Skirt and body.
  poly(ctx, [[-30, -110], [30, -110], [44, -8], [-44, -8]], vGrad(ctx, -110, -8, '#8a3d52', '#4e2032'));
  ctx.beginPath();
  ctx.ellipse(0, -118, 36, 36, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#8a3d52';
  ctx.fill();
  // Apron with flour handprints.
  poly(ctx, [[-22, -128], [22, -128], [30, -18], [-30, -18]], '#f1ead8');
  ctx.fillStyle = 'rgba(200,190,170,0.6)';
  ctx.beginPath();
  ctx.arc(-8, -70, 6, 0, Math.PI * 2);
  ctx.arc(10, -52, 5, 0, Math.PI * 2);
  ctx.fill();
  // Arms and rolling pin.
  ctx.save();
  ctx.translate(0, sway);
  ellipse(ctx, -36, -104, 11, 26, '#8a3d52');
  ellipse(ctx, 36, -104, 11, 26, '#8a3d52');
  ellipse(ctx, -34, -80, 9, 8, SKIN);
  ellipse(ctx, 36, -80, 9, 8, SKIN);
  ctx.fillStyle = '#c99868';
  ctx.fillRect(-48, -86, 96, 11);
  ctx.fillStyle = '#8a6040';
  ctx.fillRect(-58, -84, 12, 7);
  ctx.fillRect(46, -84, 12, 7);
  ctx.restore();
  // Head and the knotted headscarf with its two ends sticking up.
  ellipse(ctx, 2, -168, 20, 20, SKIN);
  face(ctx, 4, -166, 17, talking, time);
  ctx.beginPath();
  ctx.ellipse(2, -176, 23, 17, 0, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fillStyle = '#e8b830';
  ctx.fill();
  poly(ctx, [[-6, -194], [-16, -214], [-2, -200]], '#e8b830');
  poly(ctx, [[2, -196], [10, -216], [10, -198]], '#d9a520');
  ctx.fillStyle = '#c0392b';
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.arc(-16 + i * 9, -182 + (i % 2) * 4, 2, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Wren, the net-mender: a thin figure hunched on a crate in a yellow oilskin, a long braid, a net on her knees. */
export function drawWren(ctx, pose) {
  const { talking = false, time = 0, lit = false } = pose;
  groundShadow(ctx, 50);
  // Crate.
  poly(ctx, [[-36, 0], [36, 0], [36, -52], [-36, -52]], vGrad(ctx, -52, 0, '#6b5a44', '#3a3024'));
  ctx.strokeStyle = '#2a2218';
  ctx.lineWidth = 2;
  ctx.strokeRect(-36, -52, 72, 52);
  ctx.beginPath();
  ctx.moveTo(-36, -52);
  ctx.lineTo(36, 0);
  ctx.stroke();
  // Legs and boots.
  poly(ctx, [[-4, -60], [30, -58], [34, -10], [22, -10], [18, -46], [-4, -46]], '#2e3a3c');
  poly(ctx, [[18, -12], [40, -12], [42, 0], [16, 0]], '#1e1a1a');
  // Hunched oilskin back.
  const knot = Math.sin(time * 3) * (lit ? 4 : 1);
  poly(ctx, [[-30, -54], [26, -54], [24, -100], [4, -142], [-22, -138], [-34, -96]], vGrad(ctx, -142, -54, '#e0b83a', '#8c6a1a'));
  ctx.strokeStyle = 'rgba(80,60,10,0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-18, -128);
  ctx.quadraticCurveTo(-30, -96, -24, -60);
  ctx.stroke();
  // Net across her knees, arms working it.
  ctx.strokeStyle = 'rgba(210,200,170,0.85)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 7; i += 1) {
    ctx.beginPath();
    ctx.moveTo(4 + i * 8, -66);
    ctx.lineTo(-6 + i * 8, -10);
    ctx.moveTo(-8 + i * 8, -66);
    ctx.lineTo(10 + i * 8, -10);
    ctx.stroke();
  }
  ellipse(ctx, 34 + knot, -76, 8, 7, SKIN);
  ellipse(ctx, 20 - knot, -70, 8, 7, SKIN_SHADE);
  poly(ctx, [[10, -116], [40, -80], [30, -72], [2, -100]], '#c9a02e');
  // Head bent forward, sou'wester hat, braid down the back.
  ellipse(ctx, 16, -146, 16, 16, SKIN);
  face(ctx, 20, -142, 14, talking, time);
  poly(ctx, [[-12, -152], [38, -158], [46, -148], [-16, -140]], '#c9a02e');
  ctx.beginPath();
  ctx.ellipse(12, -158, 18, 12, -0.1, Math.PI, Math.PI * 2);
  ctx.fillStyle = '#e0b83a';
  ctx.fill();
  ctx.strokeStyle = '#4a2c20';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -146);
  ctx.quadraticCurveTo(-26, -120, -20, -84);
  ctx.stroke();
}

/** Tamsin, the clock-keeper: tiny and round-backed, brass goggles as big as saucers, a ring of keys and a cane. */
export function drawTamsin(ctx, pose) {
  const { talking = false, time = 0, happy = false } = pose;
  groundShadow(ctx, 40);
  const nod = Math.sin(time * 2.2) * (talking ? 2 : 0.6);
  // Cane.
  ctx.strokeStyle = '#4a3020';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(34, 0);
  ctx.lineTo(30, -84);
  ctx.quadraticCurveTo(30, -96, 20, -94);
  ctx.stroke();
  // Skirt and cardigan.
  poly(ctx, [[-26, -78], [24, -78], [32, -4], [-32, -4]], vGrad(ctx, -78, -4, '#5b4a8a', '#2e2450'));
  ctx.beginPath();
  ctx.ellipse(-2, -96, 30, 30, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#6d5aa0';
  ctx.fill();
  poly(ctx, [[-12, -4], [0, -4], [0, 4], [-16, 4]], '#2a1a18');
  poly(ctx, [[6, -4], [18, -4], [20, 4], [6, 4]], '#2a1a18');
  // Arm to the cane and the ring of keys at the belt.
  poly(ctx, [[8, -110], [30, -92], [24, -84], [4, -100]], '#5b4a8a');
  ellipse(ctx, 28, -90, 7, 6, SKIN);
  ctx.strokeStyle = '#d6a83c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-16, -66, 8, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 4; i += 1) {
    ctx.fillStyle = '#d6a83c';
    ctx.fillRect(-22 + i * 4, -58, 2, 10 + (i % 2) * 4);
  }
  // Head, white bun and the goggles.
  ctx.save();
  ctx.translate(0, nod);
  ellipse(ctx, 2, -138, 19, 19, SKIN);
  ellipse(ctx, -8, -160, 14, 11, '#eceaf2');
  ellipse(ctx, -16, -166, 8, 8, '#f6f4fa');
  face(ctx, 4, -134, 15, talking, time);
  for (const gx of [-6, 14]) {
    ctx.beginPath();
    ctx.arc(gx, -142, 9, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(170,220,255,0.55)';
    ctx.fill();
    ctx.strokeStyle = '#d6a83c';
    ctx.lineWidth = 3.5;
    ctx.stroke();
  }
  if (happy) {
    ctx.strokeStyle = '#1a1420';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(6, -128, 5, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }
  ctx.restore();
}

/** Draws the named character with its feet at (x, y), facing left when `flip`, at `scale`. */
export function drawCharacter(ctx, who, x, y, scale, flip, pose) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip ? -scale : scale, scale);
  const painter = { nell: drawNell, barnaby: drawBarnaby, oda: drawOda, wren: drawWren, tamsin: drawTamsin }[who];
  painter(ctx, pose);
  ctx.restore();
}
