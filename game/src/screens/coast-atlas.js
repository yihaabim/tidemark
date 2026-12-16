// The coast atlas: every tide of the game on one screen. Eight coasts, eighteen tides each, as thumbnails
// of their left-hand paintings; the focused tide shown large with its twin; the change codex; the tide rules.
// Every number printed here is counted from the atlas, the codex and the tide rules, never typed in.
import { TIDE, FONT_TITLE, SCENE_W, SCENE_H } from '../config.js';
import { TIDES, COASTS, ATLAS_TOTALS, TIDES_PER_COAST } from '../tide-atlas.js';
import { CHANGE_KINDS, KIND_LABELS, tideThatUnlocks } from '../change-codex.js';
import { cachedPictures, cachedThumb } from '../picture-cache.js';
import { font, fitText, pill, wrapText } from '../canvas-text.js';
import { roundRect } from '../props/shapes.js';
import { COAST_STYLES } from '../coasts/coast-styles.js';
import { COAST_TWISTS } from '../coast-twists.js';

const GRID = { x: 30, y: 154, thumbW: 42, thumbH: Math.round((42 * SCENE_H) / SCENE_W), gap: 3, rowH: 57, labelH: 16 };
const PER_ROW = TIDES_PER_COAST;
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
  pill(ctx, coast.numeral, GRID.x, y - 1, 15, '#9a2f1d', '#ffffff', 10, 800);
  font(ctx, 10, 800);
  const nw = ctx.measureText(coast.numeral).width + 20;
  ctx.fillStyle = '#123a4f';
  font(ctx, 13, 800);
  ctx.fillText(coast.name.toUpperCase(), GRID.x + nw + 6, y + 11);
  const nameW = ctx.measureText(coast.name.toUpperCase()).width;
  const stars = tides.reduce((n, t) => n + (best[t.id] ?? 0), 0);
  const changes = tides.reduce((n, t) => n + t.changeCount, 0);
  const twist = COAST_TWISTS[coast.id];
  const facts = `${twist ? `${twist.name} · ` : ''}${COAST_STYLES[coast.id].about} · tides ${first.number}–${last.number} · ${changes} changes · water every ${first.rungSeconds}→${last.rungSeconds} s · ★ ${stars}/${tides.length * 3}`;
  ctx.fillStyle = '#365066';
  fitText(ctx, facts, GRID.x + nw + 16 + nameW, y + 11, thumbX(PER_ROW) - GRID.x - nw - 22 - nameW, 11, 700);
  const scale = pictureScale * (GRID.thumbW / SCENE_W);
  tides.forEach((tide, col) => {
    const i = tide.number - 1;
    const x = thumbX(col);
    const ty = thumbY(row);
    ctx.fillStyle = '#6b4a2c';
    ctx.fillRect(x - 1.5, ty - 1.5, GRID.thumbW + 3, GRID.thumbH + 3);
    ctx.drawImage(cachedThumb(twinAt(i), scale), x, ty, GRID.thumbW, GRID.thumbH);
    ctx.fillStyle = 'rgba(18,58,79,0.85)';
    roundRect(ctx, x + 1, ty + 1, 19, 11, 3);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    font(ctx, 8, 800);
    ctx.textAlign = 'center';
    ctx.fillText(String(tide.number), x + 10.5, ty + 9.5);
    const b = best[tide.id] ?? 0;
    if (b) {
      ctx.fillStyle = 'rgba(255,250,240,0.9)';
      roundRect(ctx, x + GRID.thumbW / 2 - 13, ty + GRID.thumbH - 11, 26, 10, 3);
      ctx.fill();
      ctx.fillStyle = '#9a6b00';
      font(ctx, 8, 800);
      ctx.fillText(starText(b), x + GRID.thumbW / 2, ty + GRID.thumbH - 3);
    }
    ctx.textAlign = 'left';
    if (i === focus) {
      ctx.strokeStyle = '#ffc83d';
      ctx.lineWidth = 3;
      ctx.strokeRect(x - 2.5, ty - 2.5, GRID.thumbW + 5, GRID.thumbH + 5);
    }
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
  const fresh = tide.inCoast > 1 ? tide.newKinds : [];
  const labels = [...fresh.map((k) => `NEW ${KIND_LABELS[k]}`), `${tide.kinds.length} OF ${CHANGE_KINDS.length} KINDS IN PLAY`];
  labels.forEach((label, i) => {
    font(ctx, 11, 800);
    const pw = ctx.measureText(label).width + 20;
    if (kx + pw > x + w - 12) {
      kx = x + 16;
      ty += 25;
    }
    kx += pill(ctx, label, kx, ty, 21, i < fresh.length ? '#ffc83d' : 'rgba(18,58,79,0.12)', '#123a4f', 11, 800) + 5;
  });
  ctx.fillStyle = '#365066';
  font(ctx, 15, 600);
  const twist = COAST_TWISTS[tide.coast.id];
  wrapText(ctx, `The coast: ${COAST_STYLES[tide.coast.id].about}.${twist ? ` ${twist.name}: ${twist.says}.` : ''}`, x + 16, ty + 50, w - 32, 19, 3);
  const b = best[tide.id] ?? 0;
  ctx.fillStyle = '#9a6b00';
  font(ctx, 18, 800);
  ctx.fillText(b ? `Best ${starText(b)}` : 'Not played yet', x + 16, y + h - 20);
  pill(ctx, 'CLICK OR ENTER: PLAY', x + w - 186, y + h - 40, 28, '#1f8fb0', '#ffffff', 13);
}

// The change codex: every kind, grouped by the tide of each coast that first hides them.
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
  fitText(ctx, 'every coast starts with three kinds and adds three more every third tide', x + 300, y + 27, w - 318, 14, 600);
  const colW = (w - 36) / Math.ceil(CHANGE_KINDS.length / 3);
  CHANGE_KINDS.forEach((kind, i) => {
    const col = Math.floor(i / 3);
    const cx = x + 18 + col * colW;
    const from = tideThatUnlocks(kind.id);
    if (i % 3 === 0) {
      ctx.fillStyle = '#9a2f1d';
      font(ctx, 11, 800);
      ctx.fillText(from === 1 ? 'FROM TIDE 1' : `FROM TIDE ${from}`, cx, y + 49);
    }
    const ry = y + 56 + (i % 3) * 35;
    const live = focusTide.kinds.includes(kind.id);
    pill(ctx, kind.label, cx, ry, 19, live ? '#ffd23f' : 'rgba(18,58,79,0.10)', '#123a4f', 10, 800);
    ctx.fillStyle = '#1d2b3a';
    clipText(ctx, kind.says, cx, ry + 30, colW - 10);
  });
}

// One line of small print, cut at a word with an ellipsis when the column is too narrow for all of it.
function clipText(ctx, text, x, y, maxW) {
  font(ctx, 10, 600);
  let t = text;
  while (ctx.measureText(t).width > maxW && t.includes(' ')) t = `${t.slice(0, t.lastIndexOf(' '))}…`.replace(/ …$/, '…');
  ctx.fillText(t, x, y);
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
    ['WATER', `rises a rung on a clock; rung ${TIDE.rungs} ends the tide`],
    ['H FLARE', `lights the next change to drown; +${TIDE.flareRungCost} rung`],
    [`${TIDE.streakToPushBack} IN A ROW`, 'finds without a miss push the water back'],
    ['MISS', `a wrong click feeds the tide clock ${TIDE.wrongClickSeconds} s`],
    ['Z LOUPE', `${TIDE.loupeZoom}× closer; the tide runs ${TIDE.loupeTideRate}× as fast`],
  ];
  rows.forEach(([key, text], i) => {
    const ry = y + 38 + i * 24;
    const kw = pill(ctx, key, x + 16, ry, 20, '#ffd23f', '#123a4f', 11, 800);
    ctx.fillStyle = '#f5efe0';
    fitText(ctx, text, x + 24 + kw, ry + 15, 384 - 40 - kw, 13, 600);
  });
}

// Today's tide: the button beside the scope strip.
const DAILY = { x: 896, y: 110, w: 354, h: 34 };

function drawDailyButton(ctx) {
  ctx.fillStyle = '#c2412d';
  roundRect(ctx, DAILY.x, DAILY.y, DAILY.w, DAILY.h, 17);
  ctx.fill();
  const kw = pill(ctx, 'D', DAILY.x + 8, DAILY.y + 6, 22, '#ffd23f', '#123a4f', 13, 800);
  ctx.fillStyle = '#ffffff';
  fitText(ctx, "TODAY'S TIDE · a new village every day", DAILY.x + 16 + kw, DAILY.y + 23, DAILY.w - 28 - kw, 15, 800);
}

export function onDaily(x, y) {
  return x >= DAILY.x && x <= DAILY.x + DAILY.w && y >= DAILY.y && y <= DAILY.y + DAILY.h;
}

export function drawCoastAtlas(ctx, twinAt, best, focus, pictureScale) {
  ctx.fillStyle = '#123a4f';
  fitText(ctx, 'TIDEMARK', 30, 62, 300, 56, 800, FONT_TITLE);
  ctx.fillStyle = '#9a2f1d';
  fitText(ctx, 'Spot what changed between two paintings before the tide comes in: every change the water covers is lost.', 380, 44, 870, 19, 700);
  ctx.fillStyle = '#123a4f';
  fitText(ctx, 'Pick a tide. Each coast starts gentle and ends fast, and every third tide hides new kinds of change.', 380, 74, 870, 16, 600);
  drawScope(ctx);
  drawDailyButton(ctx);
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
