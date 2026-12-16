// The coast atlas: every tide of the game on one screen. Four coasts, twelve tides each, as thumbnails of
// their left-hand paintings; the focused tide shown large with its twin; the change codex; the tide rules.
// Every number printed here is counted from the atlas, the codex and the tide rules, never typed in.
import { TIDE, FONT_TITLE, SCENE_W, SCENE_H } from '../config.js';
import { TIDES, COASTS, ATLAS_TOTALS } from '../tide-atlas.js';
import { CHANGE_KINDS, KIND_LABELS, tideThatUnlocks } from '../change-codex.js';
import { cachedPictures, cachedThumb } from '../picture-cache.js';
import { font, fitText, pill, wrapText } from '../canvas-text.js';
import { roundRect } from '../props/shapes.js';

const GRID = { x: 30, y: 158, thumbW: 64, thumbH: Math.round((64 * SCENE_H) / SCENE_W), gap: 4, rowH: 112, labelH: 24 };
const PER_ROW = 12;
const PREVIEW = { x: 866, y: 158, w: 384, h: 446 };
const thumbX = (col) => GRID.x + col * (GRID.thumbW + GRID.gap);
const thumbY = (row) => GRID.y + row * GRID.rowH + GRID.labelH;

const starText = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);

// The scope strip: how much game there is, counted.
function drawScope(ctx) {
  const items = [
    [ATLAS_TOTALS.coasts, 'COASTS'],
    [ATLAS_TOTALS.tides, 'TIDES'],
    [ATLAS_TOTALS.changes, 'CHANGES'],
    [CHANGE_KINDS.length, 'KINDS OF CHANGE'],
    [TIDE.rungs, 'RUNGS TO HIGH WATER'],
  ];
  let x = 30;
  for (const [n, word] of items) {
    font(ctx, 22, 800);
    const nw = ctx.measureText(String(n)).width;
    font(ctx, 15, 800);
    const ww = ctx.measureText(word).width;
    const w = nw + ww + 34;
    ctx.fillStyle = '#123a4f';
    roundRect(ctx, x, 110, w, 34, 17);
    ctx.fill();
    ctx.fillStyle = '#ffd23f';
    font(ctx, 22, 800);
    ctx.fillText(String(n), x + 14, 135);
    ctx.fillStyle = '#ffffff';
    font(ctx, 15, 800);
    ctx.fillText(word, x + 20 + nw, 133);
    x += w + 8;
  }
}

function drawCoastRow(ctx, coast, row, twinAt, best, focus, pictureScale) {
  const tides = TIDES.filter((t) => t.coast === coast);
  const first = tides[0];
  const last = tides[tides.length - 1];
  const y = GRID.y + row * GRID.rowH;
  pill(ctx, coast.numeral, GRID.x, y, 20, '#9a2f1d', '#ffffff', 13, 800);
  ctx.fillStyle = '#123a4f';
  font(ctx, 16, 800);
  ctx.fillText(coast.name.toUpperCase(), GRID.x + 34, y + 16);
  const nameW = ctx.measureText(coast.name.toUpperCase()).width;
  const stars = tides.reduce((n, t) => n + (best[t.id] ?? 0), 0);
  const facts = `tides ${first.number}–${last.number} · ${first.changeCount}→${last.changeCount} changes · water every ${first.rungSeconds}→${last.rungSeconds} s · ★ ${stars}/${tides.length * 3}`;
  ctx.fillStyle = '#365066';
  fitText(ctx, facts, GRID.x + 44 + nameW, y + 16, thumbX(PER_ROW) - GRID.x - 50 - nameW, 13, 700);
  tides.forEach((tide, col) => {
    const i = tide.number - 1;
    const x = thumbX(col);
    const ty = thumbY(row);
    const scale = pictureScale * (GRID.thumbW / SCENE_W);
    ctx.fillStyle = '#6b4a2c';
    ctx.fillRect(x - 2, ty - 2, GRID.thumbW + 4, GRID.thumbH + 4);
    ctx.drawImage(cachedThumb(twinAt(i), scale), x, ty, GRID.thumbW, GRID.thumbH);
    if (i === focus) {
      ctx.strokeStyle = '#ffc83d';
      ctx.lineWidth = 4;
      ctx.strokeRect(x - 3, ty - 3, GRID.thumbW + 6, GRID.thumbH + 6);
    }
    ctx.fillStyle = 'rgba(18,58,79,0.85)';
    roundRect(ctx, x + 2, ty + 2, 24, 15, 5);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    font(ctx, 11, 800);
    ctx.textAlign = 'center';
    ctx.fillText(String(tide.number), x + 14, ty + 13);
    const b = best[tide.id] ?? 0;
    ctx.fillStyle = b ? '#9a6b00' : 'rgba(54,80,102,0.55)';
    font(ctx, b ? 13 : 11, 800);
    ctx.fillText(b ? starText(b) : `${tide.changeCount} · ${tide.rungSeconds}s`, x + GRID.thumbW / 2, ty + GRID.thumbH + 15);
    ctx.textAlign = 'left';
  });
}

// The focused tide, large: both paintings, how hard it is, which kinds of change it hides.
function drawPreview(ctx, twin, best, pictureScale) {
  const tide = twin.set;
  const { x, y, w, h } = PREVIEW;
  ctx.fillStyle = '#fff6dc';
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = '#ffc83d';
  ctx.lineWidth = 4;
  ctx.stroke();
  let px = x + 16;
  px += pill(ctx, `TIDE ${tide.number} OF ${TIDES.length}`, px, y + 14, 28, '#123a4f', '#ffd23f', 15) + 8;
  pill(ctx, `COAST ${tide.coast.numeral}`, px, y + 14, 28, '#9a2f1d', '#ffffff', 15);
  ctx.fillStyle = '#123a4f';
  fitText(ctx, tide.name, x + 16, y + 70, w - 32, 24, 800);
  ctx.fillStyle = '#365066';
  fitText(ctx, tide.hour, x + 16, y + 94, w - 32, 16, 600);
  const pics = cachedPictures(twin, pictureScale * 0.3);
  const tw = 172;
  const th = Math.round((tw * SCENE_H) / SCENE_W);
  for (const [k, side] of [[0, 'left'], [1, 'right']]) {
    const tx = x + 16 + k * (tw + 8);
    ctx.fillStyle = '#6b4a2c';
    ctx.fillRect(tx - 3, y + 106, tw + 6, th + 6);
    ctx.drawImage(pics[side], tx, y + 109, tw, th);
  }
  let ty = y + 109 + th + 32;
  ctx.fillStyle = '#123a4f';
  fitText(ctx, `${twin.differences.length} changes · water rises a rung every ${tide.rungSeconds} s`, x + 16, ty, w - 32, 17, 800);
  ty += 12;
  let kx = x + 16;
  for (const kind of tide.kinds) {
    const isNew = tide.newKinds.includes(kind) && tide.inCoast > 1;
    const label = isNew ? `NEW ${KIND_LABELS[kind]}` : KIND_LABELS[kind];
    font(ctx, 11, 800);
    const pw = ctx.measureText(label).width + 20;
    if (kx + pw > x + w - 12) {
      kx = x + 16;
      ty += 25;
    }
    kx += pill(ctx, label, kx, ty, 21, isNew ? '#ffc83d' : 'rgba(18,58,79,0.12)', '#123a4f', 11, 800) + 5;
  }
  const b = best[tide.id] ?? 0;
  ctx.fillStyle = '#9a6b00';
  font(ctx, 18, 800);
  ctx.fillText(b ? `Best ${starText(b)}` : 'Not played yet', x + 16, y + h - 20);
  pill(ctx, 'CLICK OR ENTER: PLAY', x + w - 186, y + h - 40, 28, '#1f8fb0', '#ffffff', 13);
}

// The change codex: all twelve kinds, grouped by the tide of each coast that first hides them.
function drawCodex(ctx, focusTide) {
  const x = 30;
  const y = 618;
  const w = 816;
  ctx.fillStyle = '#fffaf0';
  roundRect(ctx, x, y, w, 164, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(18,58,79,0.25)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#123a4f';
  font(ctx, 18, 800);
  ctx.fillText(`CHANGE CODEX · ${CHANGE_KINDS.length} KINDS`, x + 18, y + 28);
  ctx.fillStyle = '#365066';
  fitText(ctx, 'every coast starts with three kinds and adds three more as its tides get faster', x + 300, y + 27, w - 318, 14, 600);
  const colW = (w - 36) / 4;
  CHANGE_KINDS.forEach((kind, i) => {
    const col = Math.floor(i / 3);
    const cx = x + 18 + col * colW;
    const from = tideThatUnlocks(kind.id);
    if (i % 3 === 0) {
      ctx.fillStyle = '#9a2f1d';
      font(ctx, 13, 800);
      ctx.fillText(`FROM TIDE ${from} OF A COAST`, cx, y + 49);
    }
    const ry = y + 56 + (i % 3) * 35;
    const live = focusTide.kinds.includes(kind.id);
    pill(ctx, kind.label, cx, ry, 20, live ? '#ffd23f' : 'rgba(18,58,79,0.10)', '#123a4f', 11, 800);
    ctx.fillStyle = '#1d2b3a';
    fitText(ctx, kind.says, cx, ry + 32, colW - 10, 12, 600);
  });
}

// How the tide works, with the numbers the rules use.
function drawRules(ctx) {
  const x = 866;
  const y = 618;
  ctx.fillStyle = 'rgba(18,58,79,0.94)';
  roundRect(ctx, x, y, 384, 164, 14);
  ctx.fill();
  ctx.fillStyle = '#ffd23f';
  font(ctx, 17, 800);
  ctx.fillText('HOW THE TIDE WORKS', x + 16, y + 26);
  const rows = [
    ['WATER', `rises a rung on a clock; a change it covers is LOST; rung ${TIDE.rungs} ends the tide`],
    ['H FLARE', `lights the next change to drown for ${TIDE.flareSeconds} s; the water rises ${TIDE.flareRungCost} rung`],
    [`${TIDE.streakToPushBack} IN A ROW`, 'finds without a miss push the water back a rung'],
    ['MISS', `a wrong click feeds the tide clock ${TIDE.wrongClickSeconds} s`],
  ];
  rows.forEach(([key, text], i) => {
    const ry = y + 38 + i * 31;
    const kw = pill(ctx, key, x + 16, ry, 22, '#ffd23f', '#123a4f', 12, 800);
    ctx.fillStyle = '#f5efe0';
    font(ctx, 13, 600);
    wrapText(ctx, text, x + 24 + kw, ry + 10, 384 - 40 - kw, 14, 2);
  });
}

export function drawCoastAtlas(ctx, twinAt, best, focus, pictureScale) {
  ctx.fillStyle = '#123a4f';
  fitText(ctx, 'TIDEMARK', 30, 62, 300, 56, 800, FONT_TITLE);
  ctx.fillStyle = '#9a2f1d';
  fitText(ctx, 'Spot what changed between two paintings before the tide comes in: every change the water covers is lost.', 380, 44, 870, 19, 700);
  ctx.fillStyle = '#123a4f';
  fitText(ctx, 'Pick a tide. Each coast starts gentle and ends fast, and each quarter of a coast hides new kinds of change.', 380, 74, 870, 16, 600);
  drawScope(ctx);
  COASTS.forEach((coast, row) => drawCoastRow(ctx, coast, row, twinAt, best, focus, pictureScale));
  drawPreview(ctx, twinAt(focus), best, pictureScale);
  drawCodex(ctx, TIDES[focus]);
  drawRules(ctx);
}

// Which tide thumbnail a point lands on (0–47), or -1.
export function cardAt(x, y) {
  for (let row = 0; row < COASTS.length; row++) {
    const ty = thumbY(row);
    if (y < ty - 2 || y > ty + GRID.thumbH + 2) continue;
    for (let col = 0; col < PER_ROW; col++) {
      const tx = thumbX(col);
      if (x >= tx - 2 && x <= tx + GRID.thumbW + 2) return row * PER_ROW + col;
    }
  }
  return -1;
}

// Whether a point lands on the focused tide's preview card (clicking it plays that tide).
export function onPreview(x, y) {
  return x >= PREVIEW.x && x <= PREVIEW.x + PREVIEW.w && y >= PREVIEW.y && y <= PREVIEW.y + PREVIEW.h;
}
