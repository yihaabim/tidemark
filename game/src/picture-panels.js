// Draws the two pictures side by side in their frames, with the same tide, the same marks and the same
// twin cursor on both.
import { PANELS, SCENE_W, SCENE_H, COLORS, FONT_UI } from './config.js';
import { cachedPictures } from './picture-cache.js';
import { drawWater, drawRungMarks } from './tide-water.js';
import { drawFoundRing, drawFindPopup, drawLostTag, drawFlare, drawMiss, drawSplash, drawTwinCursor } from './find-marker.js';
import { roundRect } from './props/shapes.js';
import { drawLoupe } from './loupe-lens.js';
import { drawTwist } from './coast-twists.js';

// A moved change sits at its old place on the left and its new place on the right.
const spotFor = (entry, side) => (side === 'left' && entry.d.spots[1] ? entry.d.spots[1] : entry.d.spots[0]);

// A frame of weathered ship's timber: grain along each side, a brass fillet round the picture and a riveted
// brass plate on every corner.
function drawFrame(ctx, panel) {
  const { x, y, w, h } = panel;
  const t = 9;
  ctx.save();
  ctx.shadowColor = 'rgba(60,40,20,0.4)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 6;
  ctx.fillStyle = '#5a3b22';
  roundRect(ctx, x - t, y - t, w + t * 2, h + t * 2, 8);
  ctx.fill();
  ctx.restore();
  const wood = ctx.createLinearGradient(0, y - t, 0, y + h + t);
  wood.addColorStop(0, '#7d5532');
  wood.addColorStop(0.5, '#6a4527');
  wood.addColorStop(1, '#583820');
  ctx.fillStyle = wood;
  roundRect(ctx, x - t + 2, y - t + 2, w + t * 2 - 4, h + t * 2 - 4, 7);
  ctx.fill();
  ctx.strokeStyle = 'rgba(40,24,12,0.35)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) {
    const o = 2.5 + i * 2.2;
    ctx.beginPath();
    ctx.moveTo(x - t + 10, y - t + o);
    ctx.bezierCurveTo(x + w * 0.3, y - t + o + 2, x + w * 0.6, y - t + o - 2, x + w + t - 10, y - t + o);
    ctx.moveTo(x - t + 10, y + h + o - 1);
    ctx.bezierCurveTo(x + w * 0.3, y + h + o + 1, x + w * 0.7, y + h + o - 3, x + w + t - 10, y + h + o - 1);
    ctx.moveTo(x - t + o, y - t + 10);
    ctx.bezierCurveTo(x - t + o + 2, y + h * 0.4, x - t + o - 2, y + h * 0.7, x - t + o, y + h + t - 10);
    ctx.moveTo(x + w + o - 1, y - t + 10);
    ctx.bezierCurveTo(x + w + o + 1, y + h * 0.3, x + w + o - 2, y + h * 0.6, x + w + o - 1, y + h + t - 10);
    ctx.stroke();
  }
  const brass = ctx.createLinearGradient(x, y - 4, x, y + h + 4);
  brass.addColorStop(0, '#f2d27a');
  brass.addColorStop(0.5, '#c99a3c');
  brass.addColorStop(1, '#e7c160');
  ctx.fillStyle = brass;
  ctx.fillRect(x - 4, y - 4, w + 8, h + 8);
  ctx.strokeStyle = '#7a5a1c';
  ctx.lineWidth = 1;
  ctx.strokeRect(x - 4.5, y - 4.5, w + 9, h + 9);
  for (const [cx, cy] of [[x - t, y - t], [x + w + t, y - t], [x - t, y + h + t], [x + w + t, y + h + t]]) {
    const sx = cx < x ? 1 : -1;
    const sy = cy < y ? 1 : -1;
    ctx.fillStyle = '#d8b25a';
    ctx.beginPath();
    ctx.moveTo(cx + sx * 2, cy + sy * 2);
    ctx.lineTo(cx + sx * 19, cy + sy * 2);
    ctx.lineTo(cx + sx * 2, cy + sy * 19);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#7a5a1c';
    ctx.stroke();
    for (const [rx, ry] of [[5, 5], [12, 4], [4, 12]]) {
      ctx.fillStyle = '#8a6a2a';
      ctx.beginPath();
      ctx.arc(cx + sx * rx, cy + sy * ry, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// The picture's name on a small brass plaque in its top corner.
function drawLabel(ctx, text) {
  ctx.font = `800 12px ${FONT_UI}`;
  const w = ctx.measureText(text).width + 18;
  const g = ctx.createLinearGradient(0, 8, 0, 30);
  g.addColorStop(0, '#f6dc8e');
  g.addColorStop(1, '#c99a3c');
  ctx.fillStyle = g;
  roundRect(ctx, 8, 8, w, 22, 4);
  ctx.fill();
  ctx.strokeStyle = '#6e4f16';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#3b2a0c';
  ctx.fillText(text, 17, 23.5);
}

export function drawPanels(ctx, hunt, view) {
  const pictures = cachedPictures(hunt.twin, view.pictureScale);
  for (const side of ['left', 'right']) {
    const panel = PANELS[side];
    drawFrame(ctx, panel);
    ctx.save();
    ctx.translate(panel.x, panel.y);
    ctx.beginPath();
    ctx.rect(0, 0, SCENE_W, SCENE_H);
    ctx.clip();
    ctx.drawImage(pictures[side], 0, 0, SCENE_W, SCENE_H);
    drawWater(ctx, hunt.tide.shownLevel, view.time);
    if (!hunt.over) drawTwist(ctx, hunt, side === 'left' ? hunt.twin.leftProps : hunt.twin.rightProps, view.cursor, view.time);
    drawRungMarks(ctx, hunt.tide.rung, side === 'left');
    for (const e of hunt.ledger.entries) {
      if (e.status === 'found') drawFoundRing(ctx, spotFor(e, side), e.order, hunt.elapsed - e.at);
      else if (e.status === 'lost') drawLostTag(ctx, spotFor(e, side));
      else if (view.reveal) drawRevealed(ctx, spotFor(e, side));
    }
    if (side === 'right') {
      for (const e of hunt.ledger.entries) if (e.status === 'found') drawFindPopup(ctx, spotFor(e, side), e, hunt.elapsed - e.at);
    }
    if (hunt.flare) drawFlare(ctx, spotFor(hunt.flare.entry, side), view.time);
    for (const m of hunt.marks) (m.type === 'miss' ? drawMiss : drawSplash)(ctx, m);
    if (view.cursor && hunt.loupe) drawLoupe(ctx, pictures[side], view.cursor, hunt.tide.shownLevel, view.time);
    if (view.cursor) drawTwinCursor(ctx, view.cursor.x, view.cursor.y);
    drawLabel(ctx, panel.label);
    ctx.restore();
  }
}

function drawRevealed(ctx, spot) {
  ctx.save();
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = COLORS.hudText;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(spot.x, spot.y, spot.r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

// Which picture, if any, a point in screen space falls on, and where in scene space.
export function pointToScene(x, y) {
  for (const side of ['left', 'right']) {
    const p = PANELS[side];
    if (x >= p.x && x < p.x + p.w && y >= p.y && y < p.y + p.h) return { side, x: x - p.x, y: y - p.y };
  }
  return null;
}
