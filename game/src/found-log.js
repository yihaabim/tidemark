// The bottom strip: which set and how hard, the narrated log of every find and every loss, and the rules
// with their numbers.
import { TIDE, COLORS } from './config.js';
import { KIND_LABELS } from './difference-kinds.js';
import { font, fitText, pill, wrapLines } from './canvas-text.js';
import { rungThatCovers } from './report-diagnosis.js';

function drawSetLine(ctx, hunt) {
  const set = hunt.set;
  let x = 30;
  x += pill(ctx, `SET ${set.number} OF 3`, x, 652, 28, '#123a4f', '#ffffff', 16) + 10;
  font(ctx, 12, 800);
  const pillsW = set.kinds.reduce((w, k) => w + ctx.measureText(KIND_LABELS[k]).width + 19.8 + 5, 0);
  const name = `${set.name} · ${set.hour} · ${hunt.ledger.entries.length} changes · tide every ${set.rungSeconds} s`;
  ctx.fillStyle = '#123a4f';
  const used = fitText(ctx, name, x, 672, 1250 - x - pillsW - 12, 18, 800);
  font(ctx, used, 800);
  x += ctx.measureText(name).width + 12;
  for (const kind of set.kinds) {
    const isNew = set.newKinds.includes(kind) && set.number > 1;
    x += pill(ctx, KIND_LABELS[kind], x, 655, 22, isNew ? '#ffc83d' : 'rgba(18,58,79,0.12)', '#123a4f', 12, 800) + 5;
  }
}

function drawLog(ctx, hunt) {
  const found = hunt.ledger.entries.filter((e) => e.status === 'found').sort((a, b) => a.order - b.order);
  const lost = hunt.ledger.entries.filter((e) => e.status === 'lost').sort((a, b) => a.at - b.at);
  font(ctx, 17, 600);
  const parts = found.map((e) => `${e.order}. ${e.d.text}`);
  const foundText = parts.length ? parts.join('  ·  ') : 'nothing yet: the mudflat goes under first';
  ctx.fillStyle = '#1d5a33';
  font(ctx, 17, 800);
  ctx.fillText('FOUND', 30, 704);
  ctx.fillStyle = '#1d2b3a';
  font(ctx, 16, 600);
  const lines = wrapLines(ctx, foundText, 1140);
  lines.slice(0, 2).forEach((l, i) => ctx.fillText(l, 100, 704 + i * 21));
  if (lost.length) {
    const y = 704 + Math.min(2, lines.length) * 21;
    ctx.fillStyle = COLORS.lost;
    font(ctx, 17, 800);
    ctx.fillText('LOST', 30, y);
    font(ctx, 17, 600);
    fitText(ctx, lost.map((e) => `${e.d.text} (rung ${rungThatCovers(Math.min(...e.d.spots.map((s) => s.y)))})`).join('  ·  '), 100, y, 1150, 17, 600);
  }
}

function drawRules(ctx) {
  const y = 786;
  const rules = [
    ['CLICK', 'either picture'],
    ['ARROWS + SPACE', 'aim and mark'],
    ['H  FLARE', 'lights the lowest change, tide +1 rung'],
    ['WRONG CLICK', `tide +${TIDE.wrongClickSeconds} s`],
    [`${TIDE.streakToPushBack} IN A ROW`, 'tide −1 rung'],
    ['P / T', 'pause / tide table'],
  ];
  let size = 15;
  const widthAt = (s) => rules.reduce((w, [key, what]) => {
    font(ctx, s - 2, 800);
    const kw = ctx.measureText(key).width + 24 * 0.9 + 5;
    font(ctx, s, 700);
    return w + kw + ctx.measureText(what).width + 12;
  }, 0);
  while (size > 11 && widthAt(size) > 1220) size -= 1;
  let x = 30;
  for (const [key, what] of rules) {
    x += pill(ctx, key, x, y - 17, 24, '#123a4f', '#ffd23f', size - 2, 800) + 5;
    ctx.fillStyle = '#1d2b3a';
    font(ctx, size, 700);
    ctx.fillText(what, x, y);
    x += ctx.measureText(what).width + 12;
  }
}

export function drawFoundLog(ctx, hunt) {
  drawSetLine(ctx, hunt);
  drawLog(ctx, hunt);
  drawRules(ctx);
}
