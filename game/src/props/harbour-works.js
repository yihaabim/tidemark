// Drawers for the four outer coasts: the lighthouse, quay bollards, oyster trestles on the mud, a
// wheelbarrow and the crab pots stacked by the slip.
import { fillCircle, fillEllipse, fillPoly, line, outline, roundRect, shade } from './shapes.js';

// The lamp's beams: light, not paint, so they are laid behind the tower without an ink line.
function lighthouseBeams(ctx, p, w, h) {
  if (p.lit === false) return;
  const top = h * 0.2;
  fillPoly(ctx, [w / 2, top * 0.6, -w * 1.6, top * 0.1, -w * 1.6, top * 1.3], 'rgba(255,226,140,0.35)');
  fillPoly(ctx, [w / 2, top * 0.6, w * 2.6, top * 0.1, w * 2.6, top * 1.3], 'rgba(255,226,140,0.35)');
}

function lighthouse(ctx, p, w, h) {
  const top = h * 0.2;
  fillPoly(ctx, [w * 0.18, h, w * 0.3, top, w * 0.7, top, w * 0.82, h], '#f4efe4');
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(w * 0.18, h);
  ctx.lineTo(w * 0.3, top);
  ctx.lineTo(w * 0.7, top);
  ctx.lineTo(w * 0.82, h);
  ctx.clip();
  const bands = p.bands ?? 3;
  for (let i = 0; i < bands; i++) {
    const y = top + ((i + 0.5) * (h - top)) / bands;
    ctx.fillStyle = p.color;
    ctx.fillRect(0, y, w, (h - top) / (bands * 2));
  }
  ctx.restore();
  outline(ctx, '#6d5a48', 1.5);
  ctx.fillStyle = '#3d4a56';
  ctx.fillRect(w * 0.24, top - 4, w * 0.52, 5);
  roundRect(ctx, w * 0.32, top - h * 0.1, w * 0.36, h * 0.1, 3);
  ctx.fillStyle = p.lit === false ? '#4a5866' : '#ffe08a';
  ctx.fill();
  fillPoly(ctx, [w * 0.26, top - h * 0.1, w / 2, 0, w * 0.74, top - h * 0.1], p.cap ?? '#9a2f1d');
  ctx.fillStyle = '#3d4a56';
  roundRect(ctx, w * 0.44, h * 0.78, w * 0.12, h * 0.2, 3);
  ctx.fill();
}

function bollard(ctx, p, w, h) {
  ctx.fillStyle = p.color ?? '#2f3b46';
  roundRect(ctx, w * 0.2, h * 0.25, w * 0.6, h * 0.75, 4);
  ctx.fill();
  fillEllipse(ctx, w / 2, h * 0.25, w * 0.42, h * 0.14, shade(p.color ?? '#2f3b46', 0.15));
  if (p.rope) line(ctx, w * 0.2, h * 0.5, -w * 0.6, h * 0.9, '#c9a35f', 3);
}

function oysterTrestle(ctx, p, w, h) {
  line(ctx, w * 0.08, h * 0.35, w * 0.08, h, '#4d3a2a', 3);
  line(ctx, w * 0.92, h * 0.35, w * 0.92, h, '#4d3a2a', 3);
  line(ctx, 0, h * 0.35, w, h * 0.35, '#4d3a2a', 3);
  const n = p.bags ?? 3;
  for (let i = 0; i < n; i++) {
    const bw = (w - 8) / n - 4;
    const x = 4 + i * (bw + 4);
    ctx.fillStyle = p.color ?? '#3c6e5a';
    roundRect(ctx, x, 0, bw, h * 0.36, 4);
    ctx.fill();
    ctx.strokeStyle = shade(p.color ?? '#3c6e5a', -0.35);
    ctx.lineWidth = 1;
    for (let k = 4; k < bw; k += 6) {
      ctx.beginPath();
      ctx.moveTo(x + k, 2);
      ctx.lineTo(x + k, h * 0.34);
      ctx.stroke();
    }
  }
}

function wheelbarrow(ctx, p, w, h) {
  line(ctx, w * 0.75, h * 0.45, w, h * 0.2, '#5b4a3a', 3);
  line(ctx, w * 0.3, h * 0.7, w * 0.3, h, '#5b4a3a', 3);
  fillPoly(ctx, [0, h * 0.25, w * 0.78, h * 0.25, w * 0.66, h * 0.7, w * 0.08, h * 0.7], p.color);
  outline(ctx, shade(p.color, -0.45), 1.5);
  if (p.load) fillEllipse(ctx, w * 0.4, h * 0.24, w * 0.34, h * 0.14, p.load);
  fillCircle(ctx, w * 0.12, h * 0.82, h * 0.17, '#3b3040');
  fillCircle(ctx, w * 0.12, h * 0.82, h * 0.07, '#a7774a');
}

function crabPot(ctx, p, w, h) {
  ctx.fillStyle = shade(p.color, -0.1);
  roundRect(ctx, 0, h * 0.15, w, h * 0.85, 6);
  ctx.fill();
  ctx.strokeStyle = shade(p.color, -0.45);
  ctx.lineWidth = 1.5;
  for (let x = 5; x < w; x += 6) {
    ctx.beginPath();
    ctx.moveTo(x, h * 0.17);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = h * 0.35; y < h; y += 7) {
    ctx.beginPath();
    ctx.moveTo(1, y);
    ctx.lineTo(w - 1, y);
    ctx.stroke();
  }
  fillEllipse(ctx, w / 2, h * 0.15, w * 0.5, h * 0.12, p.color);
  fillCircle(ctx, w * 0.5, h * 0.55, w * 0.13, 'rgba(30,20,10,0.45)');
}

lighthouse.glow = lighthouseBeams;

export const HARBOUR_WORKS = { lighthouse, bollard, oysterTrestle, wheelbarrow, crabPot };
