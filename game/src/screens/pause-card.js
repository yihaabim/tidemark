// The pause card: the tide stops while it shows.
import { font } from '../canvas-text.js';
import { roundRect } from '../props/shapes.js';

export function drawPauseCard(ctx) {
  ctx.fillStyle = 'rgba(18,40,56,0.55)';
  ctx.fillRect(22, 90, 1236, 556);
  ctx.fillStyle = '#fffaf0';
  roundRect(ctx, 440, 300, 400, 120, 16);
  ctx.fill();
  ctx.fillStyle = '#123a4f';
  ctx.textAlign = 'center';
  font(ctx, 32, 800);
  ctx.fillText('PAUSED', 640, 352);
  font(ctx, 17, 600);
  ctx.fillText('The tide waits. P to go on, T for the coast atlas.', 640, 392);
  ctx.textAlign = 'left';
}
