// The loupe: a brass-rimmed lens at the twin cursor that shows the picture, and the water over it, at
// twice the size. Drawn in scene space on each panel, so both pictures can be compared up close.
import { TIDE } from './config.js';
import { drawWater } from './tide-water.js';

const RADIUS = 64;

export function drawLoupe(ctx, picture, cursor, level, time) {
  const { x, y } = cursor;
  const z = TIDE.loupeZoom;
  ctx.save();
  ctx.shadowColor = 'rgba(20,10,0,0.45)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x, y, RADIUS, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, RADIUS, 0, Math.PI * 2);
  ctx.clip();
  ctx.translate(x, y);
  ctx.scale(z, z);
  ctx.translate(-x, -y);
  ctx.drawImage(picture, 0, 0, picture.width, picture.height, 0, 0, 600, 540);
  drawWater(ctx, level, time);
  ctx.restore();
  // Glass sheen, then the brass rim and its handle.
  ctx.save();
  const sheen = ctx.createLinearGradient(x - RADIUS, y - RADIUS, x + RADIUS, y + RADIUS);
  sheen.addColorStop(0, 'rgba(255,255,255,0.22)');
  sheen.addColorStop(0.4, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.beginPath();
  ctx.arc(x, y, RADIUS, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#5a3b22';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(x + RADIUS * 0.74, y + RADIUS * 0.74);
  ctx.lineTo(x + RADIUS * 1.22, y + RADIUS * 1.22);
  ctx.stroke();
  const brass = ctx.createLinearGradient(x, y - RADIUS, x, y + RADIUS);
  brass.addColorStop(0, '#f6dc8e');
  brass.addColorStop(1, '#b8892e');
  ctx.strokeStyle = brass;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(x, y, RADIUS, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#6e4f16';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(x, y, RADIUS + 3.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}
