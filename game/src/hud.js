// The top strip: the title and the one rule, the count of changes left, the tide gauge with its rungs and
// countdown, the score, the clock and the streak that pushes the tide back.
import { TIDE, COLORS, FONT_TITLE, FONT_UI } from './config.js';
import { secondsToNextRung } from './tide-clock.js';
import { remainingCount } from './hunt.js';
import { clock } from './report-diagnosis.js';
import { font, fitText } from './canvas-text.js';
import { roundRect } from './props/shapes.js';
import { ATLAS_TOTALS } from './tide-atlas.js';
import { CHANGE_KINDS } from './change-codex.js';

// The hunt is framed in harbour night: light text on deep blue, so the two pictures carry the colour.
export const CHROME = { text: '#f5efe0', muted: '#a9bfcc', gold: '#ffd23f', coral: '#ff9a76', lost: '#ff6b6b', track: 'rgba(255,255,255,0.13)', tide: '#3cc3e0' };

export function drawTitleBlock(ctx) {
  ctx.fillStyle = CHROME.gold;
  fitText(ctx, 'TIDEMARK', 30, 46, 260, 40, 800, FONT_TITLE);
  // Where this tide sits in the whole game, counted from the atlas and the codex.
  ctx.fillStyle = CHROME.muted;
  font(ctx, 13, 800);
  ctx.fillText(`${ATLAS_TOTALS.coasts} coasts · ${ATLAS_TOTALS.tides} tides`, 306, 28);
  ctx.fillText(`${ATLAS_TOTALS.changes} changes · ${CHANGE_KINDS.length} kinds`, 306, 46);
  ctx.fillStyle = CHROME.coral;
  fitText(ctx, 'The tide is coming in: every change it covers is lost.', 30, 75, 470, 18, 700);
}

function drawCounter(ctx, hunt) {
  const left = remainingCount(hunt);
  ctx.fillStyle = CHROME.gold;
  font(ctx, 56, 800);
  ctx.textAlign = 'right';
  ctx.fillText(String(left), 578, 62);
  ctx.textAlign = 'left';
  ctx.fillStyle = CHROME.text;
  font(ctx, 22, 800);
  ctx.fillText('LEFT', 586, 44);
  font(ctx, 15, 700);
  ctx.fillStyle = CHROME.muted;
  ctx.fillText('to find', 586, 63);
  font(ctx, 16, 700);
  ctx.fillStyle = CHROME.text;
  const { found, lost } = hunt.ledger;
  ctx.fillText(`found ${found}/${hunt.ledger.entries.length}`, 520, 84);
  ctx.fillStyle = CHROME.lost;
  ctx.fillText(`lost ${lost}`, 628, 84);
}

function drawTideGauge(ctx, hunt) {
  const x = 712;
  const w = 300;
  const { rung, rungSeconds } = hunt.tide;
  ctx.fillStyle = CHROME.text;
  font(ctx, 20, 800);
  ctx.fillText(`TIDE  rung ${rung} / ${TIDE.rungs}`, x, 28);
  const segW = w / TIDE.rungs;
  for (let r = 0; r < TIDE.rungs; r++) {
    const sx = x + r * segW;
    ctx.fillStyle = CHROME.track;
    roundRect(ctx, sx + 1, 38, segW - 3, 18, 4);
    ctx.fill();
    let fill = 0;
    if (r < rung) fill = 1;
    else if (r === rung && rung < TIDE.rungs) fill = 1 - secondsToNextRung(hunt.tide) / rungSeconds;
    if (fill > 0) {
      ctx.fillStyle = r < rung ? CHROME.tide : 'rgba(60,195,224,0.5)';
      roundRect(ctx, sx + 1, 38, (segW - 3) * fill, 18, 4);
      ctx.fill();
    }
  }
  ctx.fillStyle = CHROME.lost;
  font(ctx, 12, 800);
  ctx.fillText('HIGH', x + w + 4, 47);
  ctx.fillText('WATER', x + w + 4, 59);
  ctx.fillStyle = CHROME.muted;
  font(ctx, 15, 700);
  const next = rung >= TIDE.rungs ? 'high water' : `next rung in ${clock(secondsToNextRung(hunt.tide) + 0.999)}`;
  ctx.fillText(`${next} · rises every ${rungSeconds} s`, x, 80);
}

function drawScoreBlock(ctx, hunt) {
  const x = 1066;
  ctx.fillStyle = CHROME.text;
  font(ctx, 20, 800);
  ctx.fillText(`Score ${hunt.score}`, x, 28);
  font(ctx, 16, 700);
  ctx.fillText(`Time ${clock(hunt.elapsed)}`, x, 52);
  ctx.fillText('Streak', x, 80);
  for (let i = 0; i < TIDE.streakToPushBack; i++) {
    ctx.beginPath();
    ctx.arc(x + 66 + i * 20, 74, 7, 0, Math.PI * 2);
    ctx.fillStyle = i < hunt.streak ? COLORS.good : CHROME.track;
    ctx.fill();
  }
  font(ctx, 13, 700);
  ctx.fillStyle = CHROME.muted;
  ctx.fillText('= tide −1', x + 124, 79);
}

export function drawHud(ctx, hunt) {
  drawTitleBlock(ctx);
  drawCounter(ctx, hunt);
  drawTideGauge(ctx, hunt);
  drawScoreBlock(ctx, hunt);
}

// The push-back banner across the top of both pictures.
export function drawBanner(ctx, hunt) {
  if (!hunt.banner) return;
  font(ctx, 22, 800, FONT_UI);
  const text = hunt.banner.text;
  const w = ctx.measureText(text).width + 40;
  const x = 640 - w / 2;
  ctx.fillStyle = 'rgba(67,196,107,0.95)';
  roundRect(ctx, x, 150, w, 40, 20);
  ctx.fill();
  ctx.strokeStyle = '#1d5a33';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#0f2e1b';
  ctx.textAlign = 'center';
  ctx.fillText(text, 640, 178);
  ctx.textAlign = 'left';
}
