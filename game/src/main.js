// Boots TIDEMARK: fits the 1280 x 800 view to the window, runs the frame loop, and hands screenshot
// requests (?shot=...) to the shot stager.
import { VIEW_W, VIEW_H } from './config.js';
import { createFlow, tickFlow, pointerMove, pointerClick, keyAction } from './screen-flow.js';
import { paintFrame } from './frame-painter.js';
import { bindInput } from './input.js';
import { stageShot } from './shot-stager.js';
import { easeShownLevel } from './tide-clock.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');
const fit = { scale: 1, ox: 0, oy: 0, dpr: 1 };

function resize() {
  fit.dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = window.innerWidth;
  const h = window.innerHeight;
  canvas.width = Math.round(w * fit.dpr);
  canvas.height = Math.round(h * fit.dpr);
  fit.scale = Math.min(w / VIEW_W, h / VIEW_H);
  fit.ox = (w - VIEW_W * fit.scale) / 2;
  fit.oy = (h - VIEW_H * fit.scale) / 2;
}

function begin() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#efd9ac';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(fit.scale * fit.dpr, 0, 0, fit.scale * fit.dpr, fit.ox * fit.dpr, fit.oy * fit.dpr);
}

const toView = (cx, cy) => ({ x: (cx - fit.ox) / fit.scale, y: (cy - fit.oy) / fit.scale });

resize();
window.addEventListener('resize', resize);
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

if (shot) {
  const { flow, view } = stageShot(shot);
  begin();
  paintFrame(ctx, flow, { ...view, pictureScale: fit.scale * fit.dpr });
  window.__shotReady = true;
} else {
  const flow = createFlow();
  bindInput(canvas, toView, {
    move: (x, y) => pointerMove(flow, x, y),
    click: (x, y) => pointerClick(flow, x, y),
    action: (a, fast) => keyAction(flow, a, fast),
  });
  let last = performance.now();
  let time = 0;
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    time += dt;
    tickFlow(flow, dt);
    if (flow.hunt) easeShownLevel(flow.hunt.tide, dt);
    begin();
    paintFrame(ctx, flow, { time, cursor: flow.cursor, pictureScale: fit.scale * fit.dpr });
    if (status.textContent !== flow.status) status.textContent = flow.status;
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
