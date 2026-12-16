// Drawers for the backdrop: sky, sun, clouds, gulls, far hills, the open sea and the mudflat.
// Every drawer paints inside its own box, (0,0) to (w,h).
import { fillCircle, fillEllipse, fillPoly, line, shade } from './shapes.js';

function sky(ctx, p, w, h) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, p.top);
  g.addColorStop(1, p.bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

function sun(ctx, p, w, h) {
  const r = Math.min(w, h) / 2;
  const glow = ctx.createRadialGradient(w / 2, h / 2, r * 0.6, w / 2, h / 2, r * 1.9);
  glow.addColorStop(0, p.glow);
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-r, -r, w + 2 * r, h + 2 * r);
  fillCircle(ctx, w / 2, h / 2, r, p.color);
  fillCircle(ctx, w / 2 - r * 0.25, h / 2 - r * 0.25, r * 0.55, shade(p.color, 0.35));
}

function cloud(ctx, p, w, h) {
  const c = p.color;
  fillEllipse(ctx, w * 0.3, h * 0.62, w * 0.28, h * 0.36, c);
  fillEllipse(ctx, w * 0.55, h * 0.42, w * 0.3, h * 0.42, c);
  fillEllipse(ctx, w * 0.76, h * 0.64, w * 0.22, h * 0.32, c);
  fillEllipse(ctx, w * 0.5, h * 0.72, w * 0.45, h * 0.26, c);
  fillEllipse(ctx, w * 0.5, h * 0.82, w * 0.4, h * 0.12, shade(c, -0.08));
}

function gull(ctx, p, w, h) {
  ctx.strokeStyle = p.color ?? '#2e3a46';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.7);
  ctx.quadraticCurveTo(w * 0.25, 0, w * 0.5, h * 0.75);
  ctx.quadraticCurveTo(w * 0.75, 0, w, h * 0.7);
  ctx.stroke();
}

function kite(ctx, p, w, h) {
  fillPoly(ctx, [w / 2, 0, w, h * 0.4, w / 2, h * 0.75, 0, h * 0.4], p.color);
  fillPoly(ctx, [w / 2, 0, w, h * 0.4, w / 2, h * 0.75], shade(p.color, -0.2));
  line(ctx, w / 2, 0, w / 2, h * 0.75, 'rgba(0,0,0,0.35)', 1);
  ctx.strokeStyle = '#5a4630';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(w / 2, h * 0.75);
  ctx.bezierCurveTo(w * 0.2, h * 0.85, w * 0.8, h * 0.92, w * 0.4, h);
  ctx.stroke();
  for (let i = 0; i < 3; i++) fillPoly(ctx, [w * 0.45, h * (0.8 + i * 0.07), w * 0.55, h * (0.83 + i * 0.07), w * 0.45, h * (0.86 + i * 0.07)], p.tail ?? '#ffffff');
}

function hills(ctx, p, w, h) {
  ctx.fillStyle = p.far;
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.bezierCurveTo(w * 0.15, h * 0.1, w * 0.35, h * 0.5, w * 0.5, h * 0.35);
  ctx.bezierCurveTo(w * 0.65, h * 0.2, w * 0.85, h * 0.0, w, h * 0.45);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = p.near;
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.bezierCurveTo(w * 0.2, h * 0.55, w * 0.4, h * 0.8, w * 0.6, h * 0.6);
  ctx.bezierCurveTo(w * 0.75, h * 0.45, w * 0.9, h * 0.7, w, h * 0.65);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();
  // A few far palms on the ridge.
  for (const x of p.palms ?? []) {
    line(ctx, x * w, h * 0.62, x * w + 4, h * 0.3, shade(p.near, -0.3), 2);
    for (let k = -2; k <= 2; k++) line(ctx, x * w + 4, h * 0.3, x * w + 4 + k * 6, h * 0.3 + Math.abs(k) * 3 + 2, shade(p.near, -0.3), 2);
  }
}

function sea(ctx, p, w, h) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, p.far);
  g.addColorStop(1, p.near);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 1.2;
  for (let row = 0; row < 6; row++) {
    const y = 6 + row * (h / 6);
    for (let x = (row * 37) % 50; x < w; x += 50) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 6, y - 3, x + 12, y);
      ctx.stroke();
    }
  }
}

function sailboatFar(ctx, p, w, h) {
  fillPoly(ctx, [0, h * 0.8, w, h * 0.8, w * 0.85, h, w * 0.15, h], shade(p.color, -0.3));
  fillPoly(ctx, [w * 0.5, 0, w * 0.5, h * 0.75, w * 0.1, h * 0.75], p.sail ?? '#ffffff');
}

function mudflat(ctx, p, w, h) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, p.top);
  g.addColorStop(1, p.bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  // Ripple marks the ebb left in the mud.
  ctx.strokeStyle = 'rgba(90,60,30,0.22)';
  ctx.lineWidth = 1.3;
  for (let y = 14; y < h; y += 16) {
    ctx.beginPath();
    for (let x = 0; x <= w; x += 12) ctx.lineTo(x, y + Math.sin((x + y * 3) / 19) * 2.5);
    ctx.stroke();
  }
}

function puddle(ctx, p, w, h) {
  fillEllipse(ctx, w / 2, h / 2, w / 2, h / 2, p.color ?? '#8cc9d8');
  fillEllipse(ctx, w * 0.4, h * 0.4, w * 0.25, h * 0.15, 'rgba(255,255,255,0.45)');
}

function pebble(ctx, p, w, h) {
  fillEllipse(ctx, w / 2, h / 2, w / 2, h / 2, p.color ?? '#8a7f74');
  fillEllipse(ctx, w * 0.4, h * 0.35, w * 0.2, h * 0.15, 'rgba(255,255,255,0.35)');
}

function shell(ctx, p, w, h) {
  ctx.fillStyle = p.color ?? '#f6d2b8';
  ctx.beginPath();
  ctx.moveTo(w / 2, h);
  ctx.arc(w / 2, h * 0.55, w / 2, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  for (let i = 1; i < 5; i++) line(ctx, w / 2, h, (w * i) / 5, h * 0.2, 'rgba(120,70,40,0.5)', 1);
}

function seaweed(ctx, p, w, h) {
  ctx.strokeStyle = p.color ?? '#3f8f4a';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const x = (w * (i + 0.5)) / 4;
    ctx.beginPath();
    ctx.moveTo(x, h);
    ctx.quadraticCurveTo(x + (i % 2 ? 6 : -6), h * 0.5, x + (i % 2 ? -3 : 3), h * 0.1);
    ctx.stroke();
  }
}

function starfish(ctx, p, w, h) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 ? w * 0.2 : w * 0.5;
    pts.push(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r);
  }
  fillPoly(ctx, pts, p.color ?? '#f08a3c');
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
    fillCircle(ctx, w / 2 + Math.cos(a) * w * 0.28, h / 2 + Math.sin(a) * h * 0.28, 1.4, 'rgba(255,255,255,0.7)');
  }
}

export const SKY_AND_SEA = { sky, sun, cloud, gull, kite, hills, sea, sailboatFar, mudflat, puddle, pebble, shell, seaweed, starfish };
