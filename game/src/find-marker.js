// The marks drawn on the pictures: a stamped gold ring with its find number, a red LOST tag where the
// tide took a change, the flare's beacon, a miss cross, a splash, and the twin cursor.
import { COLORS, FONT_UI } from './config.js';
import { KIND_LABELS } from './change-codex.js';

export function drawFoundRing(ctx, spot, order, age) {
  const pop = age < 0.35 ? 1 + 0.6 * (1 - age / 0.35) ** 2 : 1;
  const r = spot.r * pop;
  ctx.save();
  if (age < 0.7) {
    ctx.strokeStyle = `rgba(255,210,63,${0.8 * (1 - age / 0.7)})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(spot.x, spot.y, spot.r + 30 * (age / 0.7), 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(29,43,58,0.85)';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(spot.x, spot.y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = COLORS.found;
  ctx.lineWidth = 4;
  ctx.stroke();
  const bx = spot.x + r * 0.72;
  const by = spot.y - r * 0.72;
  ctx.fillStyle = COLORS.found;
  ctx.beginPath();
  ctx.arc(bx, by, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(29,43,58,0.9)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#1d2b3a';
  ctx.font = `800 12px ${FONT_UI}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(order), bx, by + 1);
  ctx.restore();
}

// The find pop-up: the points the find earned and the kind of change it was, rising off the ring and
// fading over 1.4 s.
export function drawFindPopup(ctx, spot, entry, age) {
  if (age >= 1.4 || !entry.points) return;
  const alpha = age < 1 ? 1 : 1 - (age - 1) / 0.4;
  const y = spot.y - spot.r - 16 - 26 * Math.min(1, age / 0.5);
  const text = `+${entry.points}  ${KIND_LABELS[entry.d.kind]}`;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = `800 15px ${FONT_UI}`;
  const w = ctx.measureText(text).width + 22;
  const x = Math.max(4, Math.min(596 - w, spot.x - w / 2));
  ctx.fillStyle = '#1d5a33';
  ctx.beginPath();
  ctx.roundRect(x, y - 15, w, 26, 13);
  ctx.fill();
  ctx.strokeStyle = COLORS.found;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + 11, y - 1);
  ctx.restore();
}

export function drawLostTag(ctx, spot) {
  ctx.save();
  ctx.setLineDash([6, 4]);
  ctx.strokeStyle = COLORS.lost;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(spot.x, spot.y, spot.r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.font = `800 11px ${FONT_UI}`;
  const w = ctx.measureText('LOST').width + 10;
  ctx.fillStyle = 'rgba(199,55,47,0.85)';
  ctx.fillRect(spot.x - w / 2, spot.y - spot.r - 15, w, 14);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.fillText('LOST', spot.x, spot.y - spot.r - 4);
  ctx.restore();
}

// The flare: a pulsing orange beacon with rays over the change the tide will take first.
export function drawFlare(ctx, spot, time) {
  const pulse = 0.5 + 0.5 * Math.sin(time * 7);
  ctx.save();
  const glow = ctx.createRadialGradient(spot.x, spot.y, 4, spot.x, spot.y, spot.r * 1.8);
  glow.addColorStop(0, 'rgba(255,190,80,0.55)');
  glow.addColorStop(1, 'rgba(255,138,42,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(spot.x - spot.r * 2, spot.y - spot.r * 2, spot.r * 4, spot.r * 4);
  ctx.strokeStyle = COLORS.flare;
  ctx.lineWidth = 3 + pulse * 2;
  ctx.beginPath();
  ctx.arc(spot.x, spot.y, spot.r + 4 + pulse * 4, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    ctx.beginPath();
    ctx.moveTo(spot.x + Math.cos(a) * (spot.r + 10), spot.y + Math.sin(a) * (spot.r + 10));
    ctx.lineTo(spot.x + Math.cos(a) * (spot.r + 20), spot.y + Math.sin(a) * (spot.r + 20));
    ctx.stroke();
  }
  ctx.font = `800 13px ${FONT_UI}`;
  const w = ctx.measureText('FLARE').width + 12;
  ctx.fillStyle = COLORS.flare;
  ctx.fillRect(spot.x - w / 2, spot.y + spot.r + 14, w, 18);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.fillText('FLARE', spot.x, spot.y + spot.r + 28);
  ctx.restore();
}

export function drawMiss(ctx, mark) {
  const a = 1 - mark.age / 1.2;
  ctx.save();
  ctx.strokeStyle = `rgba(229,72,77,${a})`;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(mark.x - 9, mark.y - 9);
  ctx.lineTo(mark.x + 9, mark.y + 9);
  ctx.moveTo(mark.x + 9, mark.y - 9);
  ctx.lineTo(mark.x - 9, mark.y + 9);
  ctx.stroke();
  ctx.fillStyle = `rgba(229,72,77,${a})`;
  ctx.font = `800 15px ${FONT_UI}`;
  ctx.fillText('tide +3 s', mark.x + 12, mark.y - 12 - mark.age * 18);
  ctx.restore();
}

export function drawSplash(ctx, mark) {
  const a = 1 - mark.age / 1.2;
  ctx.save();
  ctx.strokeStyle = `rgba(255,255,255,${a})`;
  ctx.lineWidth = 2;
  for (let i = 0; i < 2; i++) {
    ctx.beginPath();
    ctx.ellipse(mark.x, mark.y, 8 + mark.age * 30 + i * 8, 3 + mark.age * 9 + i * 3, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawTwinCursor(ctx, x, y) {
  ctx.save();
  ctx.strokeStyle = 'rgba(29,43,58,0.9)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, 13, 0, Math.PI * 2);
  ctx.moveTo(x - 21, y);
  ctx.lineTo(x - 7, y);
  ctx.moveTo(x + 7, y);
  ctx.lineTo(x + 21, y);
  ctx.moveTo(x, y - 21);
  ctx.lineTo(x, y - 7);
  ctx.moveTo(x, y + 7);
  ctx.lineTo(x, y + 21);
  ctx.stroke();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}
