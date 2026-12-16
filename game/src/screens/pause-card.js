// The pause card: the tide stops while it shows.
import { font, pill } from '../canvas-text.js';
import { KEY_RULES } from '../found-log.js';
import { roundRect } from '../props/shapes.js';

export function drawPauseCard(ctx) {
  ctx.fillStyle = 'rgba(18,40,56,0.55)';
  ctx.fillRect(22, 90, 1236, 556);
  const h = 130 + KEY_RULES.length * 30;
  const top = 368 - h / 2;
  ctx.fillStyle = '#fffaf0';
  roundRect(ctx, 400, top, 480, h, 16);
  ctx.fill();
  ctx.fillStyle = '#123a4f';
  ctx.textAlign = 'center';
  font(ctx, 32, 800);
  ctx.fillText('PAUSED', 640, top + 46);
  font(ctx, 16, 600);
  ctx.fillText('The tide waits. P to go on.', 640, top + 74);
  ctx.textAlign = 'left';
  KEY_RULES.forEach(([key, what], i) => {
    const y = top + 96 + i * 30;
    const kw = pill(ctx, key, 430, y, 22, '#123a4f', '#ffd23f', 12, 800);
    ctx.fillStyle = '#1d2b3a';
    font(ctx, 15, 600);
    ctx.fillText(what, 440 + kw, y + 16);
  });
}
