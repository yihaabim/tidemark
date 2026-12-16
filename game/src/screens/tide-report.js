// The tide report at the end of a set: what was found and lost, the stars, and the diagnosis with its
// numbers (why the changes were lost, what it cost, what to do on the next tide).
import { SETS, TIDE } from '../config.js';
import { diagnose, clock } from '../report-diagnosis.js';
import { font, fitText, pill, wrapText } from '../canvas-text.js';
import { roundRect } from '../props/shapes.js';

const CARD = { x: 300, y: 150, w: 680, h: 440 };

export function drawTideReport(ctx, hunt) {
  const report = diagnose(hunt);
  ctx.fillStyle = 'rgba(18,40,56,0.38)';
  ctx.fillRect(22, 90, 1236, 556);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = 24;
  ctx.fillStyle = '#fffaf0';
  roundRect(ctx, CARD.x, CARD.y, CARD.w, CARD.h, 18);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#ffc83d';
  ctx.lineWidth = 4;
  roundRect(ctx, CARD.x, CARD.y, CARD.w, CARD.h, 18);
  ctx.stroke();

  const x = CARD.x + 32;
  let y = CARD.y + 46;
  ctx.fillStyle = '#123a4f';
  const title = hunt.endedBy === 'high-water' ? 'HIGH WATER' : report.lost ? 'TIDE REPORT' : 'DRY FEET: ALL FOUND';
  fitText(ctx, `${title} · Tide ${hunt.set.number}, ${hunt.set.name}`, x, y, CARD.w - 64, 28, 800);
  y += 46;
  ctx.fillStyle = '#9a6b00';
  font(ctx, 40, 800);
  ctx.fillText('★'.repeat(report.stars) + '☆'.repeat(3 - report.stars), x, y + 6);
  ctx.fillStyle = '#123a4f';
  font(ctx, 24, 800);
  ctx.fillText(`${report.found} of ${report.total} found`, x + 170, y - 6);
  ctx.fillStyle = '#c7372f';
  ctx.fillText(`${report.lost} lost to the tide`, x + 170, y + 22);
  y += 52;
  ctx.fillStyle = '#365066';
  fitText(ctx, `Score ${hunt.score} · time ${clock(hunt.elapsed)} · water at rung ${hunt.tide.rung}/${TIDE.rungs} · flares ${hunt.flaresUsed} · wrong clicks ${hunt.wrongClicks} · pushed back ${hunt.pushBacks}×`, x, y, CARD.w - 64, 17, 700);
  y += 22;
  for (const line of report.lines) {
    const fill = line.tag === 'COST' ? '#e5484d' : line.tag === 'NEXT' ? '#43c46b' : '#123a4f';
    pill(ctx, line.tag, x, y, 26, fill, '#ffffff', 14);
    ctx.fillStyle = '#1d2b3a';
    font(ctx, 18, 600);
    const n = wrapText(ctx, line.text, x + 84, y + 19, CARD.w - 64 - 84, 22, 2);
    y += Math.max(34, n * 22 + 12);
  }
  const next = SETS[hunt.set.number % SETS.length];
  y = CARD.y + CARD.h - 84;
  ctx.fillStyle = '#365066';
  const added = next.newKinds.map((k) => k).join(' + ');
  fitText(ctx, next.number > hunt.set.number
    ? `Next tide: ${next.name}, faster (every ${next.rungSeconds} s), and new kinds of change: ${added}.`
    : 'That was the fastest tide. Retry it for three stars, or start again from the Stilt Market.', x, y, CARD.w - 64, 16, 700);
  y = CARD.y + CARD.h - 54;
  let bx = x;
  bx += pill(ctx, `R  retry tide ${hunt.set.number}`, bx, y, 32, '#123a4f', '#ffffff', 15) + 10;
  bx += pill(ctx, `N  next: ${next.name}`, bx, y, 32, '#1f8fb0', '#ffffff', 15) + 10;
  pill(ctx, 'T  tide table', bx, y, 32, 'rgba(18,58,79,0.15)', '#123a4f', 15);
}
