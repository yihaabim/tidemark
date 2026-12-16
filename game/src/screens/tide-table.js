// The tide table: the three sets side by side with their twin pictures, how fast each tide climbs,
// which kinds of change each one hides, the best stars so far, and how the tide works.
import { SETS, TIDE, VIEW_W, FONT_TITLE } from '../config.js';
import { KIND_LABELS } from '../difference-kinds.js';
import { cachedPictures } from '../picture-cache.js';
import { font, fitText, pill, wrapText } from '../canvas-text.js';
import { roundRect } from '../props/shapes.js';

const CARD = { y: 168, w: 392, h: 392, gap: 22 };
const cardX = (i) => 30 + i * (CARD.w + CARD.gap);

function stars(n) {
  return n ? '★'.repeat(n) + '☆'.repeat(3 - n) : 'not yet played';
}

function drawCard(ctx, twin, i, best, focused, pictureScale) {
  const set = twin.set;
  const x = cardX(i);
  ctx.fillStyle = focused ? '#fff6dc' : '#fffaf0';
  roundRect(ctx, x, CARD.y, CARD.w, CARD.h, 14);
  ctx.fill();
  ctx.strokeStyle = focused ? '#ffc83d' : 'rgba(18,58,79,0.25)';
  ctx.lineWidth = focused ? 5 : 2;
  ctx.stroke();
  pill(ctx, `TIDE ${set.number}`, x + 16, CARD.y + 14, 28, '#123a4f', '#ffd23f', 15);
  ctx.fillStyle = '#123a4f';
  fitText(ctx, set.name, x + 104, CARD.y + 36, CARD.w - 120, 24, 800);
  ctx.fillStyle = '#365066';
  font(ctx, 16, 600);
  ctx.fillText(set.hour, x + 18, CARD.y + 66);
  const pics = cachedPictures(twin, pictureScale);
  const tw = 176;
  const th = 158;
  for (const [k, side] of [[0, 'left'], [1, 'right']]) {
    const px = x + 16 + k * (tw + 8);
    ctx.fillStyle = '#6b4a2c';
    ctx.fillRect(px - 3, CARD.y + 78, tw + 6, th + 6);
    ctx.drawImage(pics[side], px, CARD.y + 81, tw, th);
  }
  ctx.fillStyle = '#123a4f';
  font(ctx, 18, 800);
  ctx.fillText(`${twin.differences.length} changes · tide every ${set.rungSeconds} s`, x + 18, CARD.y + 270);
  let kx = x + 18;
  let ky = CARD.y + 282;
  for (const kind of set.kinds) {
    font(ctx, 12, 800);
    const w = ctx.measureText(KIND_LABELS[kind]).width + 22;
    if (kx + w > x + CARD.w - 14) {
      kx = x + 18;
      ky += 28;
    }
    const isNew = set.newKinds.includes(kind) && set.number > 1;
    kx += pill(ctx, isNew ? `NEW ${KIND_LABELS[kind]}` : KIND_LABELS[kind], kx, ky, 22, isNew ? '#ffc83d' : 'rgba(18,58,79,0.12)', '#123a4f', 12, 800) + 6;
  }
  ctx.fillStyle = '#9a6b00';
  font(ctx, 20, 800);
  ctx.fillText(`Best: ${stars(best)}`, x + 18, CARD.y + 372);
  pill(ctx, `PRESS ${set.number}`, x + CARD.w - 112, CARD.y + 352, 28, '#1f8fb0', '#ffffff', 14);
}

function drawRules(ctx, twins) {
  const y = 584;
  ctx.fillStyle = 'rgba(18,58,79,0.92)';
  roundRect(ctx, 30, y, VIEW_W - 60, 190, 14);
  ctx.fill();
  ctx.fillStyle = '#ffd23f';
  font(ctx, 20, 800);
  ctx.fillText('HOW THE TIDE WORKS', 52, y + 34);
  const total = twins.reduce((n, t) => n + t.differences.length, 0);
  const kinds = new Set(twins.flatMap((t) => t.set.kinds)).size;
  ctx.fillStyle = '#f5efe0';
  font(ctx, 16, 700);
  ctx.fillText(`${twins.length} tides · ${total} hand-placed changes · ${kinds} kinds of change · ${TIDE.rungs} rungs to high water`, 290, y + 34);
  const rows = [
    ['RISING WATER', `climbs one rung every few seconds; a change it covers is LOST, and rung ${TIDE.rungs} ends the set`],
    ['H  FLARE', `lights the change the tide will take first, for ${TIDE.flareSeconds} s, but the tide rises ${TIDE.flareRungCost} rung`],
    [`${TIDE.streakToPushBack} IN A ROW`, 'three finds without a miss push the tide back down one rung'],
    ['WRONG CLICK', `feeds the tide clock ${TIDE.wrongClickSeconds} s and breaks the streak`],
  ];
  rows.forEach(([key, text], i) => {
    const rx = 52 + (i % 2) * 600;
    const ry = y + 62 + Math.floor(i / 2) * 62;
    const w = pill(ctx, key, rx, ry, 26, '#ffd23f', '#123a4f', 14);
    ctx.fillStyle = '#f5efe0';
    font(ctx, 16, 600);
    wrapText(ctx, text, rx + w + 10, ry + 18, 560 - w - 14, 20, 2);
  });
}

export function drawTideTable(ctx, twins, bestStars, focus, pictureScale) {
  ctx.fillStyle = '#123a4f';
  fitText(ctx, 'TIDEMARK', 30, 70, 420, 62, 800, FONT_TITLE);
  ctx.fillStyle = '#9a2f1d';
  fitText(ctx, 'Spot what changed between two paintings of a stilt village before the tide comes in.', 30, 108, 760, 22, 700);
  ctx.fillStyle = '#123a4f';
  fitText(ctx, 'Every change the water covers is lost. Three tides, each faster, each hiding new kinds of change.', 30, 140, 900, 18, 600);
  twins.forEach((twin, i) => drawCard(ctx, twin, i, bestStars[twin.set.id] ?? 0, i === focus, pictureScale));
  drawRules(ctx, twins);
}

// Which set card a click lands on.
export function cardAt(x, y) {
  for (let i = 0; i < SETS.length; i++) if (x >= cardX(i) && x < cardX(i) + CARD.w && y >= CARD.y && y < CARD.y + CARD.h) return i;
  return -1;
}
