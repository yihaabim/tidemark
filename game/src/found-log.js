// The bottom strip: which tide of the atlas and how hard, the tray of every change found, lost or hidden, and the rules
// with their numbers.
import { TIDE, COLORS } from './config.js';
import { KIND_LABELS, CHANGE_KINDS } from './change-codex.js';
import { TIDES } from './tide-atlas.js';
import { font, fitText, pill } from './canvas-text.js';
import { rungThatCovers } from './report-diagnosis.js';
import { CHROME } from './hud.js';
import { twistOf } from './coast-twists.js';

function drawSetLine(ctx, hunt) {
  const set = hunt.set;
  let x = 30;
  x += pill(ctx, `TIDE ${set.number} OF ${TIDES.length}`, x, 652, 28, CHROME.gold, '#123a4f', 16) + 10;
  x += pill(ctx, `COAST ${set.coast.numeral}`, x, 652, 28, '#c2412d', '#ffffff', 16) + 10;
  // The kinds this tide hides: the new ones as gold pills, the rest as a count, so the line never overflows.
  const fresh = set.inCoast > 1 ? set.newKinds : [];
  const twist = twistOf(set);
  const pills = [...(twist ? [twist.name] : []), ...(fresh.length ? [fresh.length === 1 ? `NEW ${KIND_LABELS[fresh[0]]}` : `${fresh.length} NEW KINDS`] : []), `${set.kinds.length} OF ${CHANGE_KINDS.length} KINDS IN PLAY`];
  font(ctx, 12, 800);
  const pillsW = pills.reduce((w, label) => w + ctx.measureText(label).width + 20 + 5, 0);
  const name = `${set.name} · ${set.hour} · ${hunt.ledger.entries.length} changes · tide every ${set.rungSeconds} s`;
  ctx.fillStyle = CHROME.text;
  const used = fitText(ctx, name, x, 672, 1250 - x - pillsW - 12, 18, 800);
  font(ctx, used, 800);
  x = Math.max(x + ctx.measureText(name).width + 12, 1250 - pillsW);
  pills.forEach((label, i) => {
    const isNew = fresh.length > 0 && i === (twist ? 1 : 0);
    const isTwist = twist && i === 0;
    x += pill(ctx, label, x, 655, 22, isTwist ? '#7fd3e8' : isNew ? '#ffc83d' : 'rgba(255,255,255,0.14)', isNew || isTwist ? '#123a4f' : CHROME.text, 12, 800) + 5;
  });
}

// The tide's tray: one slot per change, found ones numbered with their kind, lost ones struck out in red,
// the rest still hidden; then the last find and the losses in words.
function drawTray(ctx, hunt) {
  const entries = hunt.ledger.entries;
  const found = entries.filter((e) => e.status === 'found').sort((a, b) => a.order - b.order);
  const lost = entries.filter((e) => e.status === 'lost').sort((a, b) => a.at - b.at);
  const slots = [...found, ...lost, ...entries.filter((e) => e.status !== 'found' && e.status !== 'lost')];
  const x0 = 30;
  const y = 686;
  const slotW = Math.min(96, 1220 / slots.length);
  slots.forEach((e, i) => {
    const cx = x0 + i * slotW + slotW / 2;
    const state = e.status === 'found' ? 'found' : e.status === 'lost' ? 'lost' : 'hidden';
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, y + 15, 14, 0, Math.PI * 2);
    if (state === 'found') {
      ctx.fillStyle = '#ffd23f';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#123a4f';
      ctx.stroke();
      ctx.fillStyle = '#123a4f';
      font(ctx, 15, 800);
      ctx.textAlign = 'center';
      ctx.fillText(String(e.order), cx, y + 20);
    } else if (state === 'lost') {
      ctx.fillStyle = COLORS.lost;
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx - 6, y + 9);
      ctx.lineTo(cx + 6, y + 21);
      ctx.moveTo(cx + 6, y + 9);
      ctx.lineTo(cx - 6, y + 21);
      ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fill();
      ctx.setLineDash([4, 3]);
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(245,239,224,0.5)';
      ctx.stroke();
      ctx.fillStyle = CHROME.muted;
      font(ctx, 15, 800);
      ctx.textAlign = 'center';
      ctx.fillText('?', cx, y + 20);
    }
    ctx.restore();
    ctx.textAlign = 'center';
    ctx.fillStyle = state === 'found' ? CHROME.text : state === 'lost' ? CHROME.lost : 'rgba(169,191,204,0.7)';
    const label = state === 'hidden' ? 'HIDDEN' : KIND_LABELS[e.d.kind];
    let size = 10;
    font(ctx, size, 800);
    while (size > 7 && ctx.measureText(label).width > slotW - 4) font(ctx, --size, 800);
    ctx.fillText(label, cx, y + 44);
    ctx.textAlign = 'left';
  });
  const last = found[found.length - 1];
  let x = 30;
  const ly = 757;
  font(ctx, 15, 800);
  ctx.fillStyle = '#7fe0a0';
  const head = last ? `LAST FIND ${last.order}` : 'NOTHING FOUND YET';
  ctx.fillText(head, x, ly);
  x += ctx.measureText(head).width + 10;
  const lostText = lost.map((e) => `${e.d.text} (rung ${rungThatCovers(Math.min(...e.d.spots.map((s) => s.y)))})`).join('  ·  ');
  const room = lost.length ? 560 : 1220 - x;
  ctx.fillStyle = CHROME.text;
  fitText(ctx, last ? last.d.text : 'the mudflat goes under first', x, ly, room - (x - 30), 15, 600);
  if (lost.length) {
    ctx.fillStyle = CHROME.lost;
    font(ctx, 15, 800);
    ctx.fillText('LOST', 610, ly);
    fitText(ctx, lostText, 660, ly, 590, 15, 600);
  }
}

function drawRules(ctx) {
  const y = 786;
  const rules = [
    ['CLICK', 'either picture'],
    ['ARROWS + SPACE', 'aim and mark'],
    ['H  FLARE', 'lights the lowest change, tide +1 rung'],
    ['Z  LOUPE', `${TIDE.loupeZoom}× closer, tide ×${TIDE.loupeTideRate}`],
    ['WRONG CLICK', `tide +${TIDE.wrongClickSeconds} s`],
    [`${TIDE.streakToPushBack} IN A ROW`, 'tide −1 rung'],
    ['P / T', 'pause / coast atlas'],
  ];
  let size = 13;
  const widthAt = (s) => rules.reduce((w, [key, what]) => {
    font(ctx, s - 2, 800);
    const kw = ctx.measureText(key).width + 24 * 0.9 + 5;
    font(ctx, s, 700);
    return w + kw + ctx.measureText(what).width + 12;
  }, 0);
  while (size > 11 && widthAt(size) > 1220) size -= 1;
  let x = 30;
  for (const [key, what] of rules) {
    x += pill(ctx, key, x, y - 16, 22, 'rgba(255,255,255,0.12)', CHROME.gold, size - 2, 800) + 5;
    ctx.fillStyle = CHROME.muted;
    font(ctx, size, 700);
    ctx.fillText(what, x, y);
    x += ctx.measureText(what).width + 12;
  }
}

export function drawFoundLog(ctx, hunt) {
  drawSetLine(ctx, hunt);
  drawTray(ctx, hunt);
  drawRules(ctx);
}
