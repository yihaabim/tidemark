// The town across the bay: terraces of small houses climbing the far hill, each coast built its own way
// (stacked gables round a spire at the Ferry Slip, whitewashed cubes and windmills by the salt pans,
// dark smoke-sheds and tall stacks on Smokehouse Row). Painted in the haze of distance, with lit windows
// after dusk. Pure backdrop: it is never one of the changes, and both pictures carry the same town.
import { fillCircle, fillPoly, line, shade } from './shapes.js';
import { createRng } from '../rng.js';

// Per coast: where the town's peak sits (fraction of the width), how wide it spreads, how many terraces,
// the roof it builds, the wall and roof paints, its landmark, and how much of the hill is trees.
export const HILL_TOWNS = {
  'stilt-market': { peak: 0.3, span: 0.9, rows: 6, roof: 'thatch', walls: ['#d9b47c', '#c99a62', '#e0c08e', '#b8875a'], roofs: ['#8a6438', '#9b7444', '#7a5630'], mark: 'palms', trees: 0.35 },
  boatyard: { peak: 0.62, span: 0.85, rows: 6, roof: 'leanTo', walls: ['#a9b2b8', '#c2c8c4', '#9aa4ae', '#b9a896'], roofs: ['#6c7a86', '#7f8a8e', '#8a5a48'], mark: 'sheds', trees: 0.15 },
  'salt-racks': { peak: 0.45, span: 1.0, rows: 7, roof: 'flat', walls: ['#f4efe2', '#ebe4d2', '#f7f2e8', '#e2dccb'], roofs: ['#d8cfba', '#c9bfa8'], mark: 'windmill', trees: 0.08 },
  'lantern-pier': { peak: 0.5, span: 1.2, rows: 7, roof: 'gable', walls: ['#b86a4e', '#a85c46', '#c47b58', '#9c5a48'], roofs: ['#4c4658', '#5a4a52', '#3e4256'], mark: 'spire', trees: 0.1 },
  'oyster-beds': { peak: 0.72, span: 0.8, rows: 5, roof: 'hip', walls: ['#e8e0cc', '#d8cdb6', '#c9d2c6'], roofs: ['#6c7470', '#7c6c5c', '#5e6a72'], mark: 'trees', trees: 0.45 },
  'ferry-slip': { peak: 0.38, span: 1.35, rows: 8, roof: 'gable', walls: ['#f2c86a', '#e88a6a', '#8cc4d8', '#f4e6c8', '#b8d48a', '#e6a8b8', '#c8b4e0'], roofs: ['#c0583c', '#a84a3a', '#d0704a', '#7a4a40'], mark: 'spire', trees: 0.12 },
  'smokehouse-row': { peak: 0.2, span: 0.95, rows: 6, roof: 'gable', walls: ['#6a5448', '#7a6252', '#5c4c44', '#8a7260'], roofs: ['#3c3436', '#4a3e3c', '#2e2a2e'], mark: 'stacks', trees: 0.2 },
  'lighthouse-point': { peak: 0.25, span: 0.7, rows: 4, roof: 'hip', walls: ['#c9c4b8', '#b8b2a6', '#d6d0c2'], roofs: ['#5a5e66', '#4e545c'], mark: 'chapel', trees: 0.3 },
};

function mix(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `#${pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, '0')).join('')}`;
}

const EDGE = 'rgba(30,24,34,0.45)';

function roofOf(ctx, style, x, y, w, h, colour) {
  if (style === 'flat') {
    ctx.fillStyle = colour;
    ctx.fillRect(x - 1, y - 3, w + 2, 3);
  } else if (style === 'leanTo') {
    fillPoly(ctx, [x - 2, y, x + w + 2, y, x + w + 2, y - h * 0.35, x - 2, y - h * 0.15], colour);
  } else if (style === 'hip') {
    fillPoly(ctx, [x - 2, y, x + w + 2, y, x + w * 0.72, y - h * 0.38, x + w * 0.28, y - h * 0.38], colour);
  } else if (style === 'thatch') {
    fillPoly(ctx, [x - 4, y + 1, x + w + 4, y + 1, x + w / 2, y - h * 0.7], colour);
    line(ctx, x - 2, y - 1, x + w + 2, y - 1, shade(colour, -0.25), 1);
  } else {
    fillPoly(ctx, [x - 2, y, x + w + 2, y, x + w / 2, y - Math.min(h * 0.55, w * 0.6)], colour);
  }
}

function landmark(ctx, kind, x, base, haze, ink, lit) {
  if (kind === 'spire') {
    ctx.fillStyle = mix('#e8e0d0', haze, 0.3);
    ctx.fillRect(x - 7, base - 46, 14, 46);
    fillPoly(ctx, [x - 9, base - 46, x + 9, base - 46, x, base - 78], mix('#5a6470', haze, 0.3));
    fillCircle(ctx, x, base - 36, 3.2, lit ? '#ffe39a' : mix('#3a3a48', haze, 0.3));
    line(ctx, x, base - 78, x, base - 86, ink, 1);
  } else if (kind === 'windmill') {
    fillPoly(ctx, [x - 7, base, x + 7, base, x + 4, base - 30, x - 4, base - 30], mix('#f2ece0', haze, 0.25));
    for (let a = 0; a < 4; a++) {
      const t = a * (Math.PI / 2) + 0.5;
      line(ctx, x, base - 30, x + Math.cos(t) * 20, base - 30 + Math.sin(t) * 20, mix('#6a5a4a', haze, 0.3), 2.5);
    }
  } else if (kind === 'stacks') {
    for (const dx of [-10, 6]) {
      ctx.fillStyle = mix('#5a3e34', haze, 0.3);
      ctx.fillRect(x + dx, base - 44, 6, 44);
      for (let i = 0; i < 3; i++) fillCircle(ctx, x + dx + 5 + i * 6, base - 50 - i * 6, 3 + i * 1.6, 'rgba(225,225,225,0.4)');
    }
  } else if (kind === 'chapel') {
    ctx.fillStyle = mix('#d8d2c4', haze, 0.3);
    ctx.fillRect(x - 10, base - 18, 20, 18);
    fillPoly(ctx, [x - 12, base - 18, x + 12, base - 18, x, base - 30], mix('#4e545c', haze, 0.3));
    ctx.fillRect(x - 3, base - 40, 6, 12);
    line(ctx, x - 4, base - 44, x + 4, base - 44, ink, 1);
    line(ctx, x, base - 48, x, base - 40, ink, 1);
  }
}

function tree(ctx, kind, x, base, colour) {
  if (kind === 'palms') {
    line(ctx, x, base, x + 2, base - 20, shade(colour, -0.2), 1.6);
    for (let k = -2; k <= 2; k++) line(ctx, x + 2, base - 20, x + 2 + k * 5, base - 17 + Math.abs(k) * 2.5, colour, 1.6);
  } else {
    fillCircle(ctx, x, base - 7, 7, colour);
    fillCircle(ctx, x + 5, base - 11, 5, shade(colour, 0.08));
  }
}

// p: { coast, seed, haze (far-hill colour), ground (near-hill colour), lit (0..1 share of lit windows),
// sun: {x, y, w, h} to leave clear }. Drawn in scene coordinates from the top-left of the picture.
function hillTown(ctx, p, w) {
  const town = HILL_TOWNS[p.coast];
  if (!town) return;
  const rng = createRng(p.seed);
  const step = 19;
  const peakX = (town.peak + rng.range(-0.05, 0.05)) * w;
  const ink = 'rgba(30,24,34,0.55)';
  const clearsSun = (x0, x1, top) => !p.sun || x1 < p.sun.x - 6 || x0 > p.sun.x + p.sun.w + 6 || top > p.sun.y + p.sun.h + 4;
  const markRow = Math.min(town.rows - 1, 2);
  for (let k = town.rows - 1; k >= 0; k--) {
    const base = 194 - k * step;
    const half = ((town.span * w) / 2) * Math.pow(1 - k / (town.rows + 0.6), 0.75);
    const x0 = Math.max(-10, peakX - half);
    const x1 = Math.min(w + 10, peakX + half);
    const haze = 0.16 + k * 0.06;
    // The slope this terrace stands on.
    fillPoly(ctx, [x0 - 30, 200, x0 + 6, base - 2, x1 - 6, base - 2, x1 + 30, 200], mix(p.ground, p.haze, haze * 0.8));
    let x = x0 + rng.range(0, 8);
    const depth = 1 - k * 0.055;
    while (x < x1 - 10) {
      const bw = Math.round(rng.range(14, 28) * depth);
      if (rng.next() < town.trees) {
        tree(ctx, town.mark === 'palms' ? 'palms' : 'round', x + bw / 2, base, mix('#4f7a52', p.haze, haze));
        x += bw * 0.8;
        continue;
      }
      const bh = Math.round(rng.range(16, 28) * depth);
      if (!clearsSun(x, x + bw, base - bh * 1.6)) {
        x += bw + 2;
        continue;
      }
      const wall = mix(rng.pick(town.walls), p.haze, haze);
      const roof = mix(rng.pick(town.roofs), p.haze, haze);
      ctx.fillStyle = wall;
      ctx.fillRect(x, base - bh, bw, bh);
      ctx.fillStyle = shade(wall, -0.18);
      ctx.fillRect(x + bw - 3, base - bh, 3, bh);
      roofOf(ctx, town.roof, x, base - bh, bw, bh, roof);
      if (town.mark === 'stacks' && rng.next() < 0.3) {
        ctx.fillStyle = shade(roof, -0.1);
        ctx.fillRect(x + bw * 0.6, base - bh - 12, 3, 9);
      }
      // Windows: a row or two of small panes, lit after dusk.
      const cols = Math.max(1, Math.floor((bw - 4) / 7));
      const rows = bh > 22 ? 2 : 1;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const wx = x + 3 + c * ((bw - 6) / cols) + ((bw - 6) / cols - 3) / 2;
          const wy = base - bh + 4 + r * 9;
          ctx.fillStyle = rng.next() < p.lit ? '#ffd98a' : mix('#2e2a3a', p.haze, haze * 0.7);
          ctx.fillRect(Math.round(wx), wy, 3, 4);
        }
      }
      ctx.strokeStyle = EDGE;
      ctx.lineWidth = 0.7;
      ctx.strokeRect(x + 0.35, base - bh + 0.35, bw - 0.7, bh - 0.7);
      x += bw + rng.range(0, 3);
    }
    if (k === markRow && town.mark !== 'palms' && town.mark !== 'trees' && town.mark !== 'sheds') {
      const mx = peakX + rng.range(-20, 20);
      if (clearsSun(mx - 12, mx + 12, base - 90)) landmark(ctx, town.mark, mx, base, p.haze, ink, p.lit > 0.2);
    }
  }
}

// Stars in an evening or night sky, seeded so both pictures share them.
function stars(ctx, p, w, h) {
  const rng = createRng(p.seed);
  for (let i = 0; i < p.count; i++) {
    const x = rng.range(4, w - 4);
    const y = rng.range(4, h);
    const r = rng.next() < 0.15 ? 1.6 : 0.9;
    fillCircle(ctx, x, y, r, `rgba(255,248,220,${(0.35 + rng.next() * 0.5) * (1 - y / (h * 1.3))})`);
  }
}

export const HILL_TOWN = { hillTown, stars };
