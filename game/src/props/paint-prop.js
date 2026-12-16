// Paints one prop of a scene: looks up its drawer by kind and applies its tilt, flip and size change.
// A prop's box is (x, y, w, h); a resized prop grows from the middle of its bottom edge.
import { SKY_AND_SEA } from './sky-and-sea.js';
import { STILT_VILLAGE } from './stilt-village.js';
import { MUDFLAT_GEAR } from './mudflat-gear.js';
import { HARBOUR_WORKS } from './harbour-works.js';
import { HILL_TOWN } from './hill-town.js';

const DRAWERS = { ...SKY_AND_SEA, ...STILT_VILLAGE, ...MUDFLAT_GEAR, ...HARBOUR_WORKS, ...HILL_TOWN };

// Backdrop kinds and thin line work are painted bare; every other prop gets a hand-inked outline.
const BARE = new Set(['hillTown', 'stars', 'wormCast', 'footprints', 'skyline', 'sky', 'sun', 'gull', 'hills', 'sea', 'sailboatFar', 'mudflat', 'puddle', 'pebble', 'seaweed', 'bunting', 'net']);
// Things that stand on the boardwalk or the mud cast a soft shadow at their foot.
const GROUNDED = new Set(['boat', 'crab', 'bucket', 'barrel', 'crate', 'basket', 'anchor', 'sack', 'ropeCoil', 'crabPot', 'wheelbarrow', 'person', 'cat', 'stall', 'bollard', 'oysterTrestle', 'mooringPost', 'starfish', 'buoy', 'flowerPot', 'bell', 'lantern', 'flagpole', 'dryingRack']);
const INK = 'rgba(42,30,34,0.82)';
const INK_WIDTH = 1.6;
const scratch = { art: null, ink: null };

function canvasFor(key, w, h) {
  let c = scratch[key];
  if (!c) c = scratch[key] = document.createElement('canvas');
  if (c.width < w || c.height < h) {
    c.width = Math.max(c.width, w);
    c.height = Math.max(c.height, h);
  }
  return c;
}

function drawPlaced(ctx, prop, layer = 'all') {
  const s = prop.scale ?? 1;
  ctx.translate(prop.x + prop.w / 2, prop.y + prop.h);
  if (prop.tilt) ctx.rotate(prop.tilt);
  ctx.scale(prop.flip ? -s : s, s);
  ctx.translate(-prop.w / 2, -prop.h);
  const draw = DRAWERS[prop.kind];
  if (draw.glow && layer !== 'paint') draw.glow(ctx, prop, prop.w, prop.h);
  if (layer !== 'glow') draw(ctx, prop, prop.w, prop.h);
}

// Paints the prop off-screen, stamps its silhouette in ink a little way out on every side, then lays the
// prop over it: one outline that follows every drawer's shapes, at whatever size the picture is painted.
function paintInked(ctx, prop) {
  const m = ctx.getTransform();
  const k = Math.hypot(m.a, m.b);
  const s = prop.scale ?? 1;
  const pad = Math.max(28, Math.max(prop.w, prop.h) * s * 0.35);
  const bx = prop.x + prop.w / 2 - (prop.w * s) / 2 - pad;
  const by = prop.y + prop.h - prop.h * s - pad;
  const pw = Math.ceil((prop.w * s + pad * 2) * k);
  const ph = Math.ceil((prop.h * s + pad * 2) * k);
  const art = canvasFor('art', pw, ph);
  const a = art.getContext('2d');
  a.setTransform(1, 0, 0, 1, 0, 0);
  a.clearRect(0, 0, pw, ph);
  a.setTransform(k, 0, 0, k, -bx * k, -by * k);
  drawPlaced(a, prop, 'paint');
  const ink = canvasFor('ink', pw, ph);
  const n = ink.getContext('2d');
  n.setTransform(1, 0, 0, 1, 0, 0);
  n.globalCompositeOperation = 'source-over';
  n.clearRect(0, 0, pw, ph);
  n.drawImage(art, 0, 0, pw, ph, 0, 0, pw, ph);
  n.globalCompositeOperation = 'source-in';
  n.fillStyle = INK;
  n.fillRect(0, 0, pw, ph);
  n.globalCompositeOperation = 'source-over';
  const r = Math.max(0.6, INK_WIDTH * k);
  const ox = m.e + bx * k;
  const oy = m.f + by * k;
  if (GROUNDED.has(prop.kind)) {
    const s2 = prop.scale ?? 1;
    ctx.save();
    ctx.fillStyle = 'rgba(40,25,15,0.2)';
    ctx.beginPath();
    ctx.ellipse(prop.x + prop.w / 2, prop.y + prop.h - 1, Math.max(6, prop.w * s2 * 0.46), Math.max(2.5, Math.min(6, prop.h * s2 * 0.08)), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  if (DRAWERS[prop.kind].glow) {
    ctx.save();
    drawPlaced(ctx, prop, 'glow');
    ctx.restore();
  }
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  for (let i = 0; i < 8; i++) {
    const t = (i * Math.PI) / 4;
    ctx.drawImage(ink, 0, 0, pw, ph, ox + Math.cos(t) * r, oy + Math.sin(t) * r, pw, ph);
  }
  ctx.drawImage(art, 0, 0, pw, ph, ox, oy, pw, ph);
  ctx.restore();
}

export function paintProp(ctx, prop) {
  if (prop.hidden) return;
  if (!DRAWERS[prop.kind]) throw new Error(`no drawer for prop kind ${prop.kind}`);
  if (!BARE.has(prop.kind) && typeof document !== 'undefined') {
    paintInked(ctx, prop);
    return;
  }
  ctx.save();
  drawPlaced(ctx, prop);
  ctx.restore();
}

// The centre of a prop's box as it is drawn, size change included.
export function propCentre(prop) {
  const s = prop.scale ?? 1;
  return { x: prop.x + prop.w / 2, y: prop.y + prop.h - (prop.h * s) / 2, r: Math.max(prop.w, prop.h) * s * 0.5 };
}

export function paintScene(ctx, props) {
  for (const prop of props) paintProp(ctx, prop);
}
