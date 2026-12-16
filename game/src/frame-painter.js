// Paints one whole frame for the current screen: the sandy backdrop, then the tide table, or the hunt
// (HUD, both pictures, banner, found log) with the pause card or the tide report on top.
import { VIEW_W, VIEW_H } from './config.js';
import { drawHud, drawBanner } from './hud.js';
import { drawPanels } from './picture-panels.js';
import { drawFoundLog } from './found-log.js';
import { drawTideTable } from './screens/tide-table.js';
import { drawTideReport } from './screens/tide-report.js';
import { drawPauseCard } from './screens/pause-card.js';

function drawBackdrop(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, '#fbefd2');
  g.addColorStop(1, '#efd9ac');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}

export function paintFrame(ctx, flow, view) {
  drawBackdrop(ctx);
  if (flow.mode === 'table') {
    drawTideTable(ctx, flow.twins, view.best ?? flow.best, flow.focus, view.pictureScale);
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
