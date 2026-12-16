// Draws the rising tide over a picture: translucent water up to the waterline, a moving wave edge,
// foam, and the numbered rung marks up the side with HIGH WATER at the top rung.
import { SCENE_W, SCENE_H, TIDE, FONT_UI } from './config.js';
import { waterlineY } from './tide-clock.js';

export function drawWater(ctx, level, time) {
  const top = waterlineY(level);
  const wave = (x) => top + Math.sin(x / 26 + time * 1.7) * 3 + Math.sin(x / 9 - time * 2.3) * 1.2;
  ctx.save();
  const g = ctx.createLinearGradient(0, top, 0, SCENE_H);
  g.addColorStop(0, 'rgba(40,160,190,0.50)');
  g.addColorStop(1, 'rgba(16,92,128,0.72)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, SCENE_H);
  for (let x = 0; x <= SCENE_W; x += 6) ctx.lineTo(x, wave(x));
  ctx.lineTo(SCENE_W, SCENE_H);
  ctx.closePath();
  ctx.fill();
  // Foam along the edge and a few glints on the surface.
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let x = 0; x <= SCENE_W; x += 6) ctx.lineTo(x, wave(x));
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 18; i++) {
    const x = (i * 97 + time * 14) % SCENE_W;
    const y = top + 14 + ((i * 37) % Math.max(10, SCENE_H - top - 18));
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 14, y);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawRungMarks(ctx, rung, numbered = true) {
  ctx.save();
  for (let r = 1; r <= TIDE.rungs; r++) {
    const y = waterlineY(r);
    const reached = r <= rung;
    ctx.fillStyle = reached ? 'rgba(18,58,79,0.9)' : 'rgba(255,255,255,0.85)';
    ctx.fillRect(0, y - 1, 12, 3);
    if (!numbered) continue;
    ctx.font = `700 12px ${FONT_UI}`;
    ctx.fillStyle = reached ? '#ffffff' : 'rgba(18,58,79,0.9)';
    ctx.fillText(String(r), 15, y + 4);
  }
  const top = waterlineY(TIDE.rungs);
  ctx.setLineDash([7, 5]);
  ctx.strokeStyle = 'rgba(229,72,77,0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(30, top);
  ctx.lineTo(SCENE_W, top);
  ctx.stroke();
  ctx.setLineDash([]);
  if (!numbered) {
    ctx.restore();
    return;
  }
  ctx.font = `800 12px ${FONT_UI}`;
  ctx.fillStyle = 'rgba(229,72,77,0.95)';
  ctx.textAlign = 'right';
  ctx.fillText('HIGH WATER', SCENE_W - 8, top - 5);
  ctx.restore();
}
