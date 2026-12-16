// The finish laid over each picture once it is drawn: a warm wash of light from the upper corner and a soft
// darkening towards the frame, so the flat shapes sit in one light. Both pictures of a tide get the same
// finish at the same places, so it never adds a change of its own.

function lightWash(ctx, w, h) {
  const g = ctx.createRadialGradient(w * 0.78, h * 0.08, 0, w * 0.78, h * 0.08, Math.hypot(w, h) * 0.75);
  g.addColorStop(0, 'rgba(255,236,190,0.16)');
  g.addColorStop(0.5, 'rgba(255,236,190,0.05)');
  g.addColorStop(1, 'rgba(255,236,190,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

function edgeShade(ctx, w, h) {
  const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.42, w / 2, h / 2, Math.hypot(w, h) * 0.56);
  g.addColorStop(0, 'rgba(40,24,10,0)');
  g.addColorStop(1, 'rgba(40,24,10,0.2)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

// Finishes a picture canvas in its own device pixels.
export function finishPicture(canvas) {
  const ctx = canvas.getContext('2d');
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  lightWash(ctx, canvas.width, canvas.height);
  edgeShade(ctx, canvas.width, canvas.height);
  ctx.restore();
}
