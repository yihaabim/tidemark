// Paints one prop of a scene: looks up its drawer by kind and applies its flip and size change.
// A prop's box is (x, y, w, h); a resized prop grows from the middle of its bottom edge.
import { SKY_AND_SEA } from './sky-and-sea.js';
import { STILT_VILLAGE } from './stilt-village.js';
import { MUDFLAT_GEAR } from './mudflat-gear.js';

const DRAWERS = { ...SKY_AND_SEA, ...STILT_VILLAGE, ...MUDFLAT_GEAR };

export function paintProp(ctx, prop) {
  if (prop.hidden) return;
  const draw = DRAWERS[prop.kind];
  if (!draw) throw new Error(`no drawer for prop kind ${prop.kind}`);
  const s = prop.scale ?? 1;
  ctx.save();
  ctx.translate(prop.x + prop.w / 2, prop.y + prop.h);
  ctx.scale(prop.flip ? -s : s, s);
  ctx.translate(-prop.w / 2, -prop.h);
  draw(ctx, prop, prop.w, prop.h);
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
