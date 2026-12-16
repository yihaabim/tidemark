// Draws the two pictures side by side in their frames, with the same tide, the same marks and the same
// twin cursor on both.
import { PANELS, SCENE_W, SCENE_H, COLORS, FONT_UI } from './config.js';
import { cachedPictures } from './picture-cache.js';
import { drawWater, drawRungMarks } from './tide-water.js';
import { drawFoundRing, drawFindPopup, drawLostTag, drawFlare, drawMiss, drawSplash, drawTwinCursor } from './find-marker.js';
import { roundRect } from './props/shapes.js';

// A moved change sits at its old place on the left and its new place on the right.
const spotFor = (entry, side) => (side === 'left' && entry.d.spots[1] ? entry.d.spots[1] : entry.d.spots[0]);

function drawFrame(ctx, panel) {
  ctx.save();
  ctx.shadowColor = 'rgba(60,40,20,0.35)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 5;
  ctx.fillStyle = '#6b4a2c';
  roundRect(ctx, panel.x - 8, panel.y - 8, panel.w + 16, panel.h + 16, 10);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#a7774a';
  roundRect(ctx, panel.x - 4, panel.y - 4, panel.w + 8, panel.h + 8, 6);
  ctx.fill();
}

function drawLabel(ctx, text) {
  ctx.font = `800 13px ${FONT_UI}`;
  const w = ctx.measureText(text).width + 16;
  ctx.fillStyle = 'rgba(18,58,79,0.82)';
  roundRect(ctx, 8, 8, w, 22, 11);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillText(text, 16, 24);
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
    drawRungMarks(ctx, hunt.tide.rung);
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
