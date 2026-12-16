// Drawers for what the ebb leaves on the mud and the boatyard: boats, crabs, buoys, anchors, nets, racks.
import { fillCircle, fillEllipse, fillPoly, line, outline, roundRect, shade } from './shapes.js';
import { fish } from './stilt-village.js';

function boat(ctx, p, w, h) {
  const deck = h * (p.sail ? 0.55 : 0.3);
  if (p.sail) {
    line(ctx, w * 0.45, 0, w * 0.45, deck, '#5b4a3a', 3);
    if (p.sailDown) {
      // Sails lowered and furled along the boom.
      fillEllipse(ctx, w * 0.62, deck - 7, w * 0.2, 4, p.sail);
      fillEllipse(ctx, w * 0.3, deck - 7, w * 0.13, 4, shade(p.sail, -0.1));
    } else {
      fillPoly(ctx, [w * 0.47, 4, w * 0.47, deck - 4, w * 0.85, deck - 4], p.sail);
      fillPoly(ctx, [w * 0.43, 10, w * 0.43, deck - 4, w * 0.18, deck - 4], shade(p.sail, -0.1));
    }
  }
  if (p.pennant) {
    // A pennant on a short staff at the stern (or the masthead of a sailing boat).
    const px = p.sail ? w * 0.45 : w * 0.12;
    const py = p.sail ? 0 : deck - h * 0.32;
    if (!p.sail) line(ctx, px, py, px, deck, '#5b4a3a', 2);
    fillPoly(ctx, [px, py, px + 20, py + 5, px, py + 10], p.pennant);
  }
  if (p.cabin) {
    ctx.fillStyle = p.cabin;
    ctx.fillRect(w * 0.5, deck - h * 0.2, w * 0.25, h * 0.2);
    ctx.fillStyle = '#cfeaf5';
    ctx.fillRect(w * 0.55, deck - h * 0.15, w * 0.07, h * 0.08);
  }
  ctx.fillStyle = p.hull;
  ctx.beginPath();
  ctx.moveTo(0, deck);
  ctx.lineTo(w, deck - h * 0.08);
  ctx.quadraticCurveTo(w * 0.92, h, w * 0.7, h);
  ctx.lineTo(w * 0.22, h);
  ctx.quadraticCurveTo(w * 0.04, h * 0.95, 0, deck);
  ctx.closePath();
  ctx.fill();
  outline(ctx, shade(p.hull, -0.5), 2);
  line(ctx, w * 0.03, deck + (h - deck) * 0.3, w * 0.97, deck + (h - deck) * 0.2, p.stripe ?? '#ffffff', 3);
  if (p.twinStripe) line(ctx, w * 0.1, deck + (h - deck) * 0.55, w * 0.9, deck + (h - deck) * 0.47, p.stripe ?? '#ffffff', 3);
  if (p.number) {
    // The registration plate on the bow quarter.
    ctx.fillStyle = '#fbf4e4';
    roundRect(ctx, w * 0.6, deck + 1, 24, 12, 2);
    ctx.fill();
    ctx.save();
    ctx.translate(w * 0.6 + 12, deck + 11);
    if (p.flip) ctx.scale(-1, 1);
    ctx.fillStyle = '#1d2b3a';
    ctx.font = '800 10px Inter, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(p.number), 0, 0);
    ctx.restore();
  }
  if (p.eye) {
    fillCircle(ctx, w * 0.86, deck + (h - deck) * 0.45, 4, '#ffffff');
    fillCircle(ctx, w * 0.865, deck + (h - deck) * 0.45, 2, '#1d2b3a');
  }
}

function crab(ctx, p, w, h) {
  const c = p.color ?? '#e0533d';
  for (let i = 0; i < 3; i++) {
    line(ctx, w * 0.3, h * 0.6, w * 0.05, h * (0.55 + i * 0.15), c, 2);
    line(ctx, w * 0.7, h * 0.6, w * 0.95, h * (0.55 + i * 0.15), c, 2);
  }
  fillEllipse(ctx, w / 2, h * 0.6, w * 0.3, h * 0.25, c);
  fillCircle(ctx, w * 0.12, h * 0.25, w * 0.12, c);
  fillCircle(ctx, w * 0.88, h * 0.25, w * 0.12, c);
  fillCircle(ctx, w * 0.42, h * 0.35, 2, '#1d2b3a');
  fillCircle(ctx, w * 0.58, h * 0.35, 2, '#1d2b3a');
}

function buoy(ctx, p, w, h) {
  fillCircle(ctx, w / 2, h / 2, w / 2, p.color);
  ctx.save();
  ctx.beginPath();
  ctx.arc(w / 2, h / 2, w / 2, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = p.band ?? '#ffffff';
  ctx.fillRect(0, h * 0.42, w, h * 0.16);
  ctx.restore();
  fillCircle(ctx, w * 0.35, h * 0.3, w * 0.12, 'rgba(255,255,255,0.6)');
}

function mooringPost(ctx, p, w, h) {
  ctx.fillStyle = '#6b4a2c';
  ctx.fillRect(w * 0.3, 0, w * 0.4, h);
  ctx.fillStyle = 'rgba(60,110,70,0.6)';
  ctx.fillRect(w * 0.3, h * 0.6, w * 0.4, h * 0.4);
  for (let i = 0; i < 3; i++) line(ctx, w * 0.25, h * (0.15 + i * 0.06), w * 0.75, h * (0.18 + i * 0.06), '#d8c08a', 2);
}

function anchor(ctx, p, w, h) {
  const c = p.color ?? '#4b5560';
  line(ctx, w / 2, h * 0.15, w / 2, h * 0.9, c, 4);
  line(ctx, w * 0.25, h * 0.3, w * 0.75, h * 0.3, c, 4);
  ctx.strokeStyle = c;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(w / 2, h * 0.6, w * 0.4, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(w / 2, h * 0.08, w * 0.09, 0, Math.PI * 2);
  ctx.stroke();
}

function bucket(ctx, p, w, h) {
  fillPoly(ctx, [0, h * 0.2, w, h * 0.2, w * 0.85, h, w * 0.15, h], p.color);
  fillEllipse(ctx, w / 2, h * 0.2, w / 2, h * 0.1, shade(p.color, -0.35));
  ctx.strokeStyle = '#3b3b3b';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(w / 2, h * 0.2, w * 0.45, Math.PI, 0);
  ctx.stroke();
}

function barrel(ctx, p, w, h) {
  ctx.fillStyle = p.color ?? '#a8703f';
  roundRect(ctx, 0, 0, w, h, w * 0.3);
  ctx.fill();
  outline(ctx, '#5e3d20', 1.5);
  line(ctx, 0, h * 0.25, w, h * 0.25, '#4a4a4a', 3);
  line(ctx, 0, h * 0.75, w, h * 0.75, '#4a4a4a', 3);
  for (let i = 1; i < 4; i++) line(ctx, (w * i) / 4, 2, (w * i) / 4, h - 2, 'rgba(70,40,20,0.35)', 1);
}

function crate(ctx, p, w, h) {
  ctx.fillStyle = '#b8864f';
  ctx.fillRect(0, h * 0.35, w, h * 0.65);
  ctx.strokeStyle = '#6e4a28';
  ctx.strokeRect(0, h * 0.35, w, h * 0.65);
  line(ctx, 0, h * 0.67, w, h * 0.67, '#6e4a28', 1);
  const n = p.n ?? 4;
  for (let i = 0; i < n; i++) fish(ctx, 9 + (i * (w - 22)) / Math.max(1, n - 1), h * 0.32, 14, p.fishColor ?? '#9fc0d4');
}

function basket(ctx, p, w, h) {
  fillPoly(ctx, [0, h * 0.25, w, h * 0.25, w * 0.85, h, w * 0.15, h], p.color ?? '#c9a15c');
  ctx.strokeStyle = 'rgba(90,60,20,0.6)';
  ctx.lineWidth = 1;
  for (let y = h * 0.35; y < h; y += 5) line(ctx, w * 0.08, y, w * 0.92, y, 'rgba(90,60,20,0.5)', 1);
  if (p.fill) fillEllipse(ctx, w / 2, h * 0.25, w * 0.45, h * 0.12, p.fill);
}

function net(ctx, p, w, h) {
  line(ctx, 3, 0, 3, h, '#5e4128', 4);
  line(ctx, w - 3, 0, w - 3, h, '#5e4128', 4);
  line(ctx, 0, 3, w, 3, '#5e4128', 4);
  ctx.strokeStyle = p.color ?? '#3d6f6a';
  ctx.lineWidth = 1;
  for (let x = 8; x < w - 4; x += 7) {
    ctx.beginPath();
    ctx.moveTo(x, 5);
    ctx.quadraticCurveTo(x + 3, h * 0.6, x - 2, h * 0.85);
    ctx.stroke();
  }
  for (let y = 10; y < h * 0.85; y += 7) line(ctx, 5, y, w - 5, y + 2, p.color ?? '#3d6f6a', 1);
  for (let i = 0; i < (p.floats ?? 4); i++) fillCircle(ctx, 12 + i * ((w - 24) / Math.max(1, (p.floats ?? 4) - 1)), h * 0.86, 4, p.floatColor ?? '#f2b134');
}

function ropeCoil(ctx, p, w, h) {
  ctx.strokeStyle = p.color ?? '#c9a15c';
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.ellipse(w / 2, h * 0.6, w * (0.5 - i * 0.1), h * (0.4 - i * 0.08), 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function dryingRack(ctx, p, w, h) {
  line(ctx, 4, h, w * 0.12, 0, '#6b4a2c', 4);
  line(ctx, w - 4, h, w * 0.88, 0, '#6b4a2c', 4);
  line(ctx, w * 0.1, 4, w * 0.9, 4, '#6b4a2c', 4);
  line(ctx, w * 0.06, h * 0.55, w * 0.94, h * 0.55, '#6b4a2c', 3);
  const n = p.n ?? 5;
  for (let i = 0; i < n; i++) {
    const x = w * 0.18 + (i * (w * 0.64)) / Math.max(1, n - 1);
    line(ctx, x, 4, x, 12, '#4a3b2c', 1);
    ctx.save();
    ctx.translate(x, 24);
    ctx.rotate(Math.PI / 2);
    fish(ctx, 0, 0, 24, p.fishColor ?? '#c9b88f');
    ctx.restore();
  }
}

function sack(ctx, p, w, h) {
  ctx.fillStyle = p.color ?? '#efe6d2';
  ctx.beginPath();
  ctx.moveTo(w * 0.2, h * 0.15);
  ctx.quadraticCurveTo(w * 0.5, 0, w * 0.8, h * 0.15);
  ctx.quadraticCurveTo(w * 1.05, h * 0.7, w * 0.85, h);
  ctx.lineTo(w * 0.15, h);
  ctx.quadraticCurveTo(-w * 0.05, h * 0.7, w * 0.2, h * 0.15);
  ctx.fill();
  outline(ctx, 'rgba(90,70,40,0.6)', 1.5);
  ctx.fillStyle = p.ink ?? '#3f6fa3';
  ctx.font = `bold ${Math.round(h * 0.28)}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.fillText(p.text ?? 'SALT', w / 2, h * 0.68);
}

export const MUDFLAT_GEAR = { boat, crab, buoy, mooringPost, anchor, bucket, barrel, crate, basket, net, ropeCoil, dryingRack, sack };
