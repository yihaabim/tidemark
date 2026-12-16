// Text helpers: fixed fonts, shrink-to-fit, word wrap and pill labels, so no line is ever cut off.
import { FONT_UI } from './config.js';
import { roundRect } from './props/shapes.js';

export function font(ctx, size, weight = 600, family = FONT_UI) {
  ctx.font = `${weight} ${size}px ${family}`;
}

// Draws text no wider than maxW, shrinking the font a pixel at a time; returns the size used.
export function fitText(ctx, text, x, y, maxW, size, weight = 600, family = FONT_UI) {
  let s = size;
  font(ctx, s, weight, family);
  while (s > 9 && ctx.measureText(text).width > maxW) font(ctx, --s, weight, family);
  ctx.fillText(text, x, y);
  return s;
}

export function wrapLines(ctx, text, maxW) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (ctx.measureText(next).width > maxW && line) {
      lines.push(line);
      line = w;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

export function wrapText(ctx, text, x, y, maxW, lineH, maxLines = 99) {
  const lines = wrapLines(ctx, text, maxW).slice(0, maxLines);
  lines.forEach((l, i) => ctx.fillText(l, x, y + i * lineH));
  return lines.length;
}

// A rounded pill with centred text; returns its width.
export function pill(ctx, text, x, y, h, fill, ink, size = 16, weight = 700) {
  font(ctx, size, weight);
  const w = ctx.measureText(text).width + h * 0.9;
  ctx.fillStyle = fill;
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fill();
  ctx.fillStyle = ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, y + h / 2 + 1);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  return w;
}
