import { paintSquare, drawSquareLive } from './paint/square-art.js';
import { paintHarbour, drawHarbourLive } from './paint/harbour-art.js';
import { paintTower, drawTowerLive } from './paint/tower-art.js';
import { drawCharacter } from './paint/characters.js';
import { SCENES } from './scenes.js';
import { glow } from './paint/brush.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const layers = { square: paintSquare(), harbour: paintHarbour(), tower: paintTower() };
  const walker = { x: 401, target: 401, scene: 'square', facingLeft: false };
  let previous = 0;
  return {
    walk(x) { walker.target = Math.max(350, Math.min(1130, x)); walker.facingLeft = walker.target < walker.x; },
    draw(s, ms) {
      const t = ms / 1000, dt = Math.min(0.05, (ms - previous) / 1000 || 0); previous = ms;
      if (walker.scene !== s.scene) { walker.scene = s.scene; walker.x = walker.target = s.scene === 'harbour' ? 817 : 400; }
      const dx = walker.target - walker.x;
      walker.x += Math.sign(dx) * Math.min(Math.abs(dx), dt * 650);
      const moving = Math.abs(dx) > 3;
      ctx.clearRect(0, 0, 1280, 800); ctx.drawImage(layers[s.scene], 0, 0);
      if (s.scene === 'square') drawSquareLive(ctx, s.flags, t, s.flags.keyFound ? Math.sin(t * 0.8) * 0.03 : 0);
      if (s.scene === 'harbour') drawHarbourLive(ctx, s.flags, t);
      if (s.scene === 'tower') drawTowerLive(ctx, s.flags, t, s.flags.clockWound ? t : 0);
      for (const [who, x, y, scale] of SCENES[s.scene].actors) {
        drawCharacter(ctx, who, x, y, scale, who === 'barnaby', {
          time: t, talking: s.speaker.toLowerCase().includes(who), happy: Boolean(s.flags.barnabyFed),
        });
      }
      drawCharacter(ctx, 'nell', walker.x, 584, 1.04, walker.facingLeft,
        { time: t, walk: moving ? t * 14 : null, lit: s.flags.flameLit, talking: s.speaker === 'NELL' });
      if (s.flags.moonCaught && !s.ending) {
        glow(ctx, walker.x + 30, 450, 82, '#bdeaff', 0.5);
        ctx.fillStyle = '#eff9ff'; ctx.beginPath(); ctx.arc(walker.x + 30, 450, 12, 0, Math.PI * 2); ctx.fill();
      }
      if (s.ending) {
        const mx = s.scene === 'tower' ? 181 : 930, my = s.scene === 'tower' ? 295 : 118;
        glow(ctx, mx, my, 170, '#e7f4ff', 0.7);
        ctx.fillStyle = '#f3f4da'; ctx.beginPath(); ctx.arc(mx, my, 40, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ced9d8';
        for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.arc(mx + Math.sin(i * 9) * 23, my + Math.cos(i * 6) * 25, 3 + i % 4, 0, Math.PI * 2); ctx.fill(); }
      }
    },
  };
}
