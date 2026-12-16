// Paints one whole frame for the current screen: the sandy backdrop, then the coast atlas, or the hunt
// (HUD, both pictures, banner, found log) with the pause card or the tide report on top.
import { VIEW_W, VIEW_H } from './config.js';
import { drawHud, drawBanner } from './hud.js';
import { drawPanels } from './picture-panels.js';
import { drawFoundLog } from './found-log.js';
import { drawCoastAtlas } from './screens/coast-atlas.js';
import { twinOf } from './screen-flow.js';
import { drawTideReport } from './screens/tide-report.js';
import { drawPauseCard } from './screens/pause-card.js';

// The atlas is a sandy chart; the hunt sits in harbour night, so the two paintings are the brightest thing.
function drawBackdrop(ctx, night) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, night ? '#15394d' : '#fbefd2');
  g.addColorStop(1, night ? '#0a1f2b' : '#efd9ac');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  if (!night) return;
  ctx.strokeStyle = 'rgba(255,255,255,0.035)';
  ctx.lineWidth = 2;
  for (let y = 20; y < VIEW_H; y += 26) {
    ctx.beginPath();
    for (let x = 0; x <= VIEW_W; x += 16) ctx.lineTo(x, y + Math.sin(x / 40 + y) * 4);
    ctx.stroke();
  }
}

export function paintFrame(ctx, flow, view) {
  drawBackdrop(ctx, flow.mode !== 'table');
  if (flow.mode === 'table') {
    drawCoastAtlas(ctx, (i) => twinOf(flow, i), view.best ?? flow.best, flow.focus, view.pictureScale);
    return;
  }
  const hunt = flow.hunt;
  drawHud(ctx, hunt);
  drawPanels(ctx, hunt, { ...view, cursor: flow.mode === 'hunt' ? view.cursor : null });
  drawBanner(ctx, hunt);
  drawFoundLog(ctx, hunt);
  if (flow.mode === 'report') drawTideReport(ctx, hunt);
  else if (flow.paused) drawPauseCard(ctx);
}
