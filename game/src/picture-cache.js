// Paints a tide's two pictures once into off-screen canvases; each frame then only copies them.
import { SCENE_W, SCENE_H } from './config.js';
import { paintScene } from './props/paint-prop.js';
import { finishPicture } from './picture-finish.js';

function paintToCanvas(props, scale) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(SCENE_W * scale);
  canvas.height = Math.round(SCENE_H * scale);
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);
  ctx.beginPath();
  ctx.rect(0, 0, SCENE_W, SCENE_H);
  ctx.clip();
  paintScene(ctx, props);
  finishPicture(canvas);
  return canvas;
}

const cache = new Map();

export function cachedPictures(twin, scale) {
  const key = `${twin.set.id}@${scale}`;
  if (!cache.has(key)) cache.set(key, { left: paintToCanvas(twin.leftProps, scale), right: paintToCanvas(twin.rightProps, scale) });
  return cache.get(key);
}

// The atlas thumbnails: only the left picture, painted once at the small size the atlas shows it.
const thumbs = new Map();

export function cachedThumb(twin, scale) {
  const key = `${twin.set.id}@${scale}`;
  if (!thumbs.has(key)) thumbs.set(key, paintToCanvas(twin.leftProps, scale));
  return thumbs.get(key);
}
