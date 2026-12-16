// Drawers for the waterfront of every coast: its houses (walls, roofs and footings from building-styles.js),
// the boardwalk or stone quay, stalls, laundry, bunting, signs and people.
import { fillCircle, fillEllipse, fillPoly, line, outline, roundRect, shade } from './shapes.js';
import { WALLS, paintRoof, paintFooting } from './building-styles.js';

// Chimney smoke, soft and see-through, laid behind the house without an ink line.
function chimneySmoke(ctx, p, w, h) {
  if (!p.smoke || !p.chimney) return;
  const roofH = h * (p.bodyShare ?? 0.55) * 0.42;
  for (let i = 0; i < 3; i++) fillCircle(ctx, w * 0.7 + 7 + i * 6, roofH * 0.12 - 12 - i * 11, 6 + i * 2, `rgba(225,225,225,${0.75 - i * 0.15})`);
}

function stiltHouse(ctx, p, w, h) {
  const bodyH = h * (p.bodyShare ?? 0.55);
  const roofH = bodyH * 0.42;
  const wallTop = roofH;
  const wallH = bodyH - roofH;
  // What it stands on, then its walls, in the coast's own way of building.
  paintFooting(ctx, p, w, bodyH, h);
  ctx.fillStyle = p.wall;
  ctx.fillRect(4, wallTop, w - 8, wallH);
  WALLS[p.style?.wall ?? 'planks'](ctx, p, 4, wallTop, w - 8, wallH);
  // Shadow under the eaves and a little dusk at the foot of the wall, so the house has depth.
  const sh = ctx.createLinearGradient(0, wallTop, 0, bodyH);
  sh.addColorStop(0, 'rgba(40,20,10,0.3)');
  sh.addColorStop(0.16, 'rgba(40,20,10,0)');
  sh.addColorStop(0.75, 'rgba(40,20,10,0)');
  sh.addColorStop(1, 'rgba(40,20,10,0.16)');
  ctx.fillStyle = sh;
  ctx.fillRect(4, wallTop, w - 8, wallH);
  ctx.strokeStyle = shade(p.wall, -0.4);
  ctx.strokeRect(4, wallTop, w - 8, wallH);
  // A chimney stack behind the roof slope, and its smoke when the fire is lit.
  if (p.chimney) {
    ctx.fillStyle = '#9a4b3a';
    ctx.fillRect(w * 0.7, roofH * 0.12, 13, roofH * 0.6);
    ctx.fillStyle = '#5e2d22';
    ctx.fillRect(w * 0.7 - 2, roofH * 0.12 - 4, 17, 5);
  }
  paintRoof(ctx, p, w, roofH);
  // A little attic window up in the roof, and a drainpipe down the corner by the door.
  if (['gable', 'hip', 'mansard', 'stepped', 'barrel'].includes(p.style?.roof ?? 'gable') && w >= 100) {
    const aw = 16;
    const ax = w / 2 - aw / 2;
    const ay = roofH * 0.46;
    ctx.fillStyle = shade(p.roof, -0.45);
    ctx.fillRect(ax - 3, ay - 3, aw + 6, aw * 0.8 + 6);
    ctx.fillStyle = '#a9c3cc';
    ctx.fillRect(ax, ay, aw, aw * 0.8);
    line(ctx, ax + aw / 2, ay, ax + aw / 2, ay + aw * 0.8, shade(p.roof, -0.45), 1.5);
  }
  const pipeX = p.doorLeft ? 6 : w - 10;
  ctx.fillStyle = 'rgba(70,74,82,0.75)';
  ctx.fillRect(pipeX, wallTop + 2, 4, wallH - 2);
  ctx.fillRect(pipeX - 2, wallTop + 2, 8, 4);
  // Windows with shutters, and the door; houseParts places them, so the planner aims at the same spots.
  const parts = houseParts(p);
  for (const [i, { x: wx, y: wy }] of parts.windows.entries()) {
    ctx.fillStyle = p.shutter;
    ctx.fillRect(wx - 7, wy - 2, 7, 26);
    ctx.fillRect(wx + 26, wy - 2, 7, 26);
    ctx.fillStyle = (p.dark ?? []).includes(i) ? '#34475a' : '#ffe9a8';
    ctx.fillRect(wx, wy, 26, 22);
    ctx.strokeStyle = shade(p.wall, -0.5);
    ctx.lineWidth = 2;
    ctx.strokeRect(wx, wy, 26, 22);
    line(ctx, wx + 13, wy, wx + 13, wy + 22, shade(p.wall, -0.5), 1.5);
    line(ctx, wx, wy + 11, wx + 26, wy + 11, shade(p.wall, -0.5), 1.5);
    // Lintel over the window and a sill under it.
    ctx.fillStyle = shade(p.wall, -0.32);
    ctx.fillRect(wx - 8, wy - 6, 42, 4);
    ctx.fillStyle = shade(p.wall, 0.25);
    ctx.fillRect(wx - 4, wy + 22, 34, 3);
  }
  const d = parts.door;
  // The house number on a little plaque above the door.
  if (p.number) {
    ctx.fillStyle = '#fbf4e4';
    roundRect(ctx, d.x + d.w / 2 - 10, d.y - 15, 20, 12, 3);
    ctx.fill();
    outline(ctx, shade(p.wall, -0.5), 1);
    ctx.fillStyle = '#1d2b3a';
    ctx.font = '800 9px Inter, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(p.number), d.x + d.w / 2, d.y - 6);
    ctx.textAlign = 'left';
  }
  if (p.doorOpen) {
    ctx.fillStyle = '#2a1d14';
    roundRect(ctx, d.x, d.y, d.w, d.h, 6);
    ctx.fill();
    fillPoly(ctx, [d.x, d.y + 1, d.x + d.w * 0.4, d.y + 7, d.x + d.w * 0.4, d.y + d.h - 5, d.x, d.y + d.h], p.door);
    outline(ctx, shade(p.door, -0.5), 1.5);
    return;
  }
  // A worn step at the foot of the door.
  ctx.fillStyle = 'rgba(120,110,100,0.85)';
  ctx.fillRect(d.x - 4, d.y + d.h - 2, d.w + 8, 4);
  ctx.fillStyle = p.door;
  roundRect(ctx, d.x, d.y, d.w, d.h, 6);
  ctx.fill();
  outline(ctx, shade(p.door, -0.5), 1.5);
  fillCircle(ctx, d.x + d.w - 7, d.y + d.h * 0.54, 2, '#f2d16b');
}

// Where a stilt house's windows and door sit, in the house's own box: shared by the drawer and the
// change planner, so a planned "the door was left open" is clicked exactly where it is painted.
export function houseParts(p) {
  const bodyH = p.h * (p.bodyShare ?? 0.55);
  const roofH = bodyH * 0.42;
  const wallH = bodyH - roofH;
  const doorW = Math.min(30, p.w * 0.22);
  const doorX = p.doorLeft ? 14 : p.w - doorW - 14;
  const windows = [];
  for (let i = 0; i < (p.windows ?? 2); i++) {
    const x = p.doorLeft ? doorX + doorW + 12 + i * 40 : 14 + i * 40;
    if (x + 30 <= p.w - 6) windows.push({ x, y: roofH + wallH * 0.22, w: 26, h: 22 });
  }
  return { roofH, bodyH, windows, door: { x: doorX, y: roofH + wallH * 0.3, w: doorW, h: wallH * 0.7 } };
}

function boardwalk(ctx, p, w, h) {
  if (p.style === 'stone') {
    // A stone quay: a flagged top and a coursed stone face down into the mud.
    ctx.fillStyle = '#b8b0a2';
    ctx.fillRect(0, 0, w, h * 0.45);
    for (let x = 0; x < w; x += 30) line(ctx, x, 0, x, h * 0.45, '#8f877a', 1);
    ctx.fillStyle = '#8a8276';
    ctx.fillRect(0, h * 0.45, w, h * 0.55);
    WALLS.stone(ctx, { wall: '#8a8276' }, 0, h * 0.45, w, h * 0.55);
    line(ctx, 0, h * 0.45, w, h * 0.45, '#5e574d', 2);
    return;
  }
  ctx.fillStyle = p.color;
  ctx.fillRect(0, 0, w, h * 0.45);
  ctx.strokeStyle = shade(p.color, -0.3);
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 14) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h * 0.45);
    ctx.stroke();
  }
  ctx.fillStyle = shade(p.color, -0.35);
  ctx.fillRect(0, h * 0.45, w, 4);
  for (let x = 20; x < w; x += 70) {
    ctx.fillStyle = '#5e4128';
    ctx.fillRect(x, h * 0.45, 8, h * 0.55);
  }
}

function ladder(ctx, p, w, h) {
  line(ctx, 3, 0, 3, h, '#6b4a2c', 4);
  line(ctx, w - 3, 0, w - 3, h, '#6b4a2c', 4);
  for (let y = 8; y < h; y += 13) line(ctx, 3, y, w - 3, y, '#8a6440', 3);
}

function stall(ctx, p, w, h) {
  const awningH = h * 0.32;
  line(ctx, 6, awningH, 6, h, '#5e4128', 4);
  line(ctx, w - 6, awningH, w - 6, h, '#5e4128', 4);
  const n = p.stripeCount ?? 7;
  if (p.rolled) {
    // The awning rolled up into a tube under the top rail.
    for (let i = 0; i < n; i++) fillPoly(ctx, [(i * w) / n, 0, ((i + 1) * w) / n, 0, ((i + 1) * w) / n, 12, (i * w) / n, 12], p.stripes[i % 2]);
    line(ctx, 0, 12, w, 12, '#5e4128', 2);
  }
  for (let i = 0; i < (p.rolled ? 0 : n); i++) {
    const x0 = (i * w) / n;
    fillPoly(ctx, [x0, 0, x0 + w / n, 0, x0 + w / n, awningH, x0, awningH], p.stripes[i % 2]);
    ctx.fillStyle = p.stripes[i % 2];
    ctx.beginPath();
    ctx.arc(x0 + w / (2 * n), awningH, w / (2 * n), 0, Math.PI);
    ctx.fill();
  }
  ctx.fillStyle = '#9a6b3f';
  ctx.fillRect(0, h * 0.68, w, h * 0.32);
  ctx.strokeStyle = '#6e4a28';
  ctx.strokeRect(0, h * 0.68, w, h * 0.32);
  // Fish laid out on the counter.
  for (let i = 0; i < (p.fish ?? 5); i++) fish(ctx, 10 + i * ((w - 30) / Math.max(1, (p.fish ?? 5) - 1)), h * 0.64, 13, p.fishColor ?? '#a9c4d6');
}

export function fish(ctx, x, y, len, color) {
  fillEllipse(ctx, x, y, len * 0.5, len * 0.22, color);
  fillPoly(ctx, [x + len * 0.45, y, x + len * 0.75, y - len * 0.22, x + len * 0.75, y + len * 0.22], shade(color, -0.2));
  fillCircle(ctx, x - len * 0.3, y - len * 0.04, 1.3, '#1d2b3a');
}

function sign(ctx, p, w, h) {
  ctx.fillStyle = p.color ?? '#f3e2b3';
  roundRect(ctx, 0, 0, w, h, 5);
  ctx.fill();
  outline(ctx, '#6e4a28', 2);
  ctx.fillStyle = p.ink ?? '#7a2d1c';
  ctx.font = `bold ${Math.round(h * 0.55)}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(p.text, w / 2, h / 2 + 1);
}

function laundry(ctx, p, w, h) {
  ctx.strokeStyle = '#4a3b2c';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(0, 2);
  ctx.quadraticCurveTo(w / 2, 14, w, 2);
  ctx.stroke();
  const items = p.items;
  items.forEach((color, i) => {
    const x = (w * (i + 0.7)) / (items.length + 0.4);
    const y = 4 + Math.sin(((i + 0.7) / (items.length + 0.4)) * Math.PI) * 10;
    // A shirt: body plus sleeves.
    fillPoly(ctx, [x - 9, y, x + 9, y, x + 13, y + 7, x + 8, y + 9, x + 8, y + 24, x - 8, y + 24, x - 8, y + 9, x - 13, y + 7], color);
    line(ctx, x - 3, y, x + 3, y, shade(color, -0.4), 2);
  });
}

function bunting(ctx, p, w, h) {
  ctx.strokeStyle = '#4a3b2c';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(w / 2, h * 0.7, w, 0);
  ctx.stroke();
  const n = p.count ?? 9;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const x = t * w;
    const y = 2 * (1 - t) * t * h * 0.7;
    fillPoly(ctx, [x - 6, y, x + 6, y, x, y + 14], p.colors[i % p.colors.length]);
  }
}

function flagpole(ctx, p, w, h) {
  line(ctx, 2, 0, 2, h, '#5b4a3a', 3);
  if (p.half) ctx.translate(0, h * 0.42);
  ctx.fillStyle = p.color;
  ctx.beginPath();
  ctx.moveTo(3, 2);
  ctx.quadraticCurveTo(w * 0.5, 0, w, h * 0.14);
  ctx.quadraticCurveTo(w * 0.5, h * 0.24, 3, h * 0.3);
  ctx.closePath();
  ctx.fill();
}

function flowerPot(ctx, p, w, h) {
  fillPoly(ctx, [w * 0.15, h * 0.55, w * 0.85, h * 0.55, w * 0.75, h, w * 0.25, h], '#c0623b');
  for (let i = 0; i < 4; i++) fillEllipse(ctx, w * (0.2 + i * 0.2), h * 0.4, w * 0.13, h * 0.2, '#4c9a4f');
  for (let i = 0; i < 3; i++) fillCircle(ctx, w * (0.25 + i * 0.25), h * 0.22, w * 0.11, p.color);
}

function person(ctx, p, w, h) {
  // Legs, body, arms, head and a wide straw hat.
  line(ctx, w * 0.4, h * 0.72, w * 0.36, h, '#3b3040', 4);
  line(ctx, w * 0.6, h * 0.72, w * 0.64, h, '#3b3040', 4);
  fillPoly(ctx, [w * 0.25, h * 0.35, w * 0.75, h * 0.35, w * 0.82, h * 0.75, w * 0.18, h * 0.75], p.shirt);
  line(ctx, w * 0.75, h * 0.4, w * 0.98, h * 0.58, p.shirt, 4);
  line(ctx, w * 0.25, h * 0.4, w * 0.08, h * 0.6, p.shirt, 4);
  fillCircle(ctx, w * 0.5, h * 0.24, w * 0.2, '#c98d62');
  if (p.hat) {
    fillEllipse(ctx, w * 0.5, h * 0.13, w * 0.52, h * 0.06, p.hat);
    fillPoly(ctx, [w * 0.3, h * 0.13, w * 0.5, 0, w * 0.7, h * 0.13], shade(p.hat, -0.12));
  } else fillEllipse(ctx, w * 0.5, h * 0.17, w * 0.21, h * 0.07, '#3a2a20');
  if (p.carry) fillEllipse(ctx, w * 0.98, h * 0.62, w * 0.22, h * 0.1, p.carry);
}

function cat(ctx, p, w, h) {
  fillEllipse(ctx, w * 0.45, h * 0.68, w * 0.32, h * 0.3, p.color);
  fillCircle(ctx, w * 0.72, h * 0.35, w * 0.2, p.color);
  fillPoly(ctx, [w * 0.58, h * 0.25, w * 0.62, 0, w * 0.72, h * 0.18], p.color);
  fillPoly(ctx, [w * 0.76, h * 0.18, w * 0.86, 0, w * 0.9, h * 0.26], p.color);
  ctx.strokeStyle = p.color;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(w * 0.15, h * 0.85);
  ctx.quadraticCurveTo(0, h * 0.5, w * 0.12, h * 0.3);
  ctx.stroke();
  fillCircle(ctx, w * 0.67, h * 0.33, 1.6, '#1d2b3a');
  fillCircle(ctx, w * 0.79, h * 0.33, 1.6, '#1d2b3a');
}

function bell(ctx, p, w, h) {
  line(ctx, w / 2, h * 0.3, w / 2, h, '#5e4128', 4);
  line(ctx, w * 0.1, h * 0.3, w * 0.9, h * 0.3, '#5e4128', 4);
  fillPoly(ctx, [w * 0.3, h * 0.55, w * 0.7, h * 0.55, w * 0.62, h * 0.33, w * 0.38, h * 0.33], p.color ?? '#d4a53c');
  fillCircle(ctx, w / 2, h * 0.58, 3, '#6b4a1c');
}

function lanternGlow(ctx, p, w, h) {
  if (p.lit !== false) fillCircle(ctx, w * 0.85, h * 0.45, w * 0.55, 'rgba(255,214,120,0.35)');
}

// A lamp on a post along the boardwalk; unlit it is a dark glass box.
function lantern(ctx, p, w, h) {
  line(ctx, w / 2, h * 0.3, w / 2, h, '#4a3b2c', 3);
  line(ctx, w / 2, h * 0.3, w * 0.85, h * 0.3, '#4a3b2c', 2);
  roundRect(ctx, w * 0.62, h * 0.3, w * 0.46, h * 0.28, 3);
  ctx.fillStyle = p.lit === false ? '#3a4652' : '#ffd36a';
  ctx.fill();
  outline(ctx, p.color ?? '#7a2d1c', 2);
}

stiltHouse.glow = chimneySmoke;
lantern.glow = lanternGlow;

export const STILT_VILLAGE = { stiltHouse, boardwalk, ladder, stall, sign, laundry, bunting, flagpole, flowerPot, person, cat, bell, lantern };
