// How each coast builds: the wall finish, the roof shape and what the house stands on. Every style fills
// the same wall, roof and footing boxes, so windows, doors and the planner's click spots never move.
import { fillCircle, fillPoly, line, shade } from './shapes.js';

// A fixed scatter, so a pattern is the same in both pictures and on every visit.
const jitter = (i) => {
  const v = Math.sin(i * 12.9898) * 43758.5453;
  return v - Math.floor(v);
};

function strokeRows(ctx, x0, x1, ys, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (const y of ys) {
    ctx.moveTo(x0, y);
    ctx.lineTo(x1, y);
  }
  ctx.stroke();
}

function range(from, to, step) {
  const out = [];
  for (let v = from; v < to; v += step) out.push(v);
  return out;
}

export const WALLS = {
  planks(ctx, p, x, y, w, h) {
    strokeRows(ctx, x, x + w, range(y + 8, y + h, 9), shade(p.wall, -0.18));
  },
  stone(ctx, p, x, y, w, h) {
    const ink = shade(p.wall, -0.3);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.2;
    let row = 0;
    for (let yy = y; yy < y + h; yy += 11, row++) {
      let xx = x - jitter(row) * 14;
      let k = 0;
      while (xx < x + w) {
        const bw = 14 + jitter(row * 31 + k) * 12;
        ctx.fillStyle = shade(p.wall, (jitter(row * 7 + k) - 0.5) * 0.16);
        ctx.fillRect(Math.max(x, xx), yy, Math.min(bw, x + w - Math.max(x, xx)), Math.min(11, y + h - yy));
        ctx.strokeRect(Math.max(x, xx) + 0.5, yy + 0.5, Math.min(bw, x + w - Math.max(x, xx)) - 1, Math.min(11, y + h - yy) - 1);
        xx += bw;
        k++;
      }
    }
  },
  brick(ctx, p, x, y, w, h) {
    const mortar = shade(p.wall, 0.35);
    strokeRows(ctx, x, x + w, range(y + 6, y + h, 6), mortar);
    ctx.strokeStyle = mortar;
    ctx.beginPath();
    let row = 0;
    for (let yy = y; yy < y + h; yy += 6, row++) {
      for (let xx = x + (row % 2 ? 6 : 0); xx < x + w; xx += 12) {
        ctx.moveTo(xx, yy);
        ctx.lineTo(xx, Math.min(yy + 6, y + h));
      }
    }
    ctx.stroke();
  },
  tin(ctx, p, x, y, w, h) {
    for (let xx = x + 2; xx < x + w; xx += 5) {
      line(ctx, xx, y, xx, y + h, shade(p.wall, -0.16), 1.5);
      line(ctx, xx + 2, y, xx + 2, y + h, shade(p.wall, 0.18), 1);
    }
    for (let xx = x + 10; xx < x + w; xx += 34) for (const yy of [y + 4, y + h - 4]) fillCircle(ctx, xx, yy, 1.2, shade(p.wall, -0.45));
  },
  shingle(ctx, p, x, y, w, h) {
    ctx.strokeStyle = shade(p.wall, -0.22);
    ctx.lineWidth = 1;
    let row = 0;
    for (let yy = y + 7; yy < y + h + 4; yy += 7, row++) {
      ctx.beginPath();
      for (let xx = x + (row % 2 ? 4 : 0); xx < x + w; xx += 8) {
        ctx.moveTo(xx, yy - 7);
        ctx.arc(xx + 4, yy - 3, 4, Math.PI, 0, true);
      }
      ctx.stroke();
    }
  },
  timber(ctx, p, x, y, w, h) {
    const beam = '#4a3322';
    ctx.fillStyle = beam;
    ctx.fillRect(x, y, w, 4);
    ctx.fillRect(x, y + h - 4, w, 4);
    ctx.fillRect(x, y + h * 0.5 - 2, w, 4);
    for (let xx = x; xx <= x + w - 4; xx += (w - 4) / Math.max(2, Math.round(w / 45))) ctx.fillRect(xx, y, 4, h);
    line(ctx, x + 4, y + h * 0.5, x + w * 0.22, y + 4, beam, 3);
    line(ctx, x + w - 4, y + h * 0.5, x + w * 0.78, y + 4, beam, 3);
  },
  stucco(ctx, p, x, y, w, h) {
    for (let i = 0; i < 26; i++) fillCircle(ctx, x + jitter(i) * w, y + jitter(i + 99) * h, 1.2 + jitter(i + 7) * 1.6, shade(p.wall, (jitter(i + 3) - 0.5) * 0.2));
    // Dressed stone quoins up both corners.
    for (let yy = y; yy < y + h; yy += 10) {
      const wide = Math.round((yy - y) / 10) % 2 ? 12 : 8;
      ctx.fillStyle = shade(p.wall, -0.12);
      ctx.fillRect(x, yy, wide, 9);
      ctx.fillRect(x + w - wide, yy, wide, 9);
    }
  },
};

// Each roof fills the box from the ridge (y 0) to the eaves (y roofH), with a lip 6 px past each wall.
function roofOutline(shape, w, r) {
  switch (shape) {
    case 'hip': return [-6, r + 2, w * 0.2, 0, w * 0.8, 0, w + 6, r + 2];
    case 'leanTo': return [-6, r + 2, -6, r * 0.42, w + 6, r * 0.12, w + 6, r + 2];
    case 'mansard': return [-6, r + 2, w * 0.06, r * 0.36, w * 0.3, 0, w * 0.7, 0, w * 0.94, r * 0.36, w + 6, r + 2];
    case 'stepped': {
      const pts = [-2, r + 2];
      const steps = 4;
      for (let i = 0; i < steps; i++) {
        const xa = -2 + (i * (w / 2 - 8)) / steps;
        const ya = r + 2 - ((i + 1) * (r + 2)) / steps;
        pts.push(xa, ya + (r + 2) / steps, xa, ya);
      }
      pts.push(w / 2 - 8, 0, w / 2 + 8, 0);
      for (let i = steps - 1; i >= 0; i--) {
        const xa = w + 2 - (i * (w / 2 - 8)) / steps;
        const ya = r + 2 - ((i + 1) * (r + 2)) / steps;
        pts.push(xa, ya, xa, ya + (r + 2) / steps);
      }
      pts.push(w + 2, r + 2);
      return pts;
    }
    default: return [-6, r + 2, w / 2, 0, w + 6, r + 2];
  }
}

function tracePoly(ctx, pts) {
  ctx.beginPath();
  ctx.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
  ctx.closePath();
}

export function paintRoof(ctx, p, w, r) {
  const shape = p.style?.roof ?? 'gable';
  ctx.fillStyle = p.roof;
  if (shape === 'barrel') {
    ctx.beginPath();
    ctx.moveTo(-6, r + 2);
    ctx.bezierCurveTo(-6, -r * 0.25, w + 6, -r * 0.25, w + 6, r + 2);
    ctx.closePath();
  } else tracePoly(ctx, roofOutline(shape, w, r));
  ctx.fill();
  ctx.save();
  ctx.clip();
  const dark = shade(p.roof, -0.25);
  if (shape === 'barrel' || shape === 'leanTo') {
    // Corrugated iron: ribs running down the slope.
    for (let x = -4; x < w + 6; x += 6) {
      line(ctx, x, 0, x, r + 2, dark, 1.5);
      line(ctx, x + 2, 0, x + 2, r + 2, shade(p.roof, 0.15), 1);
    }
  } else if (shape === 'hip' || shape === 'mansard') {
    // Rows of round-ended clay tiles.
    ctx.strokeStyle = dark;
    ctx.lineWidth = 1;
    let row = 0;
    for (let y = 7; y < r + 6; y += 7, row++) {
      ctx.beginPath();
      for (let x = -6 + (row % 2 ? 5 : 0); x < w + 6; x += 10) {
        ctx.moveTo(x, y - 7);
        ctx.arc(x + 5, y - 2, 5, Math.PI, 0, true);
      }
      ctx.stroke();
    }
  } else {
    // Slates or shingles in staggered courses.
    ctx.strokeStyle = dark;
    ctx.lineWidth = 1;
    for (let y = 8; y < r + 2; y += 7) {
      ctx.beginPath();
      ctx.moveTo(-6, y);
      ctx.lineTo(w + 6, y);
      for (let x = (y % 14) - 2; x < w; x += 12) {
        ctx.moveTo(x, y);
        ctx.lineTo(x, y - 7);
      }
      ctx.stroke();
    }
  }
  // Light along the top edge, shade toward the eaves.
  const g = ctx.createLinearGradient(0, 0, 0, r + 2);
  g.addColorStop(0, 'rgba(255,255,255,0.18)');
  g.addColorStop(1, 'rgba(30,15,10,0.18)');
  ctx.fillStyle = g;
  ctx.fillRect(-8, -r, w + 16, r * 2 + 4);
  ctx.restore();
  line(ctx, -6, r + 2, w + 6, r + 2, shade(p.roof, -0.45), 3);
}

// What the house stands on, from the floor (y bodyH) down to the mud (y h).
export function paintFooting(ctx, p, w, bodyH, h) {
  const base = p.style?.base ?? 'stilts';
  const legH = h - bodyH;
  if (base === 'plinth' || base === 'rocks') {
    if (base === 'rocks') {
      const pts = [-4, h];
      for (let i = 0; i <= 8; i++) pts.push((i * (w + 8)) / 8 - 4, bodyH - 2 + jitter(i + w) * legH * 0.25);
      pts.push(w + 4, h);
      fillPoly(ctx, pts, '#7d7a72');
      for (let i = 0; i < 7; i++) {
        const x = 6 + jitter(i * 3 + w) * (w - 12);
        const y = bodyH + legH * (0.3 + jitter(i * 5) * 0.55);
        line(ctx, x, y, x + 10 + jitter(i) * 10, y + 4, '#5e5b55', 1.5);
      }
    } else {
      ctx.fillStyle = '#8f8a80';
      ctx.fillRect(2, bodyH - 2, w - 4, legH + 2);
      WALLS.stone(ctx, { wall: '#8f8a80' }, 2, bodyH - 2, w - 4, legH + 2);
    }
    ctx.fillStyle = 'rgba(60,110,70,0.5)';
    ctx.fillRect(0, h - legH * 0.3, w, legH * 0.3);
    return;
  }
  const color = '#6b4a2c';
  const thick = base === 'piles' ? 10 : 7;
  const n = Math.max(3, Math.round(w / 38));
  const xs = Array.from({ length: n }, (_, i) => 8 + (i * (w - 16 - thick)) / (n - 1));
  if (base === 'piles') {
    for (let i = 0; i + 1 < n; i++) {
      line(ctx, xs[i] + thick / 2, bodyH + 4, xs[i + 1] + thick / 2, h - legH * 0.3, '#5a3d24', 3);
      line(ctx, xs[i + 1] + thick / 2, bodyH + 4, xs[i] + thick / 2, h - legH * 0.3, '#5a3d24', 3);
    }
  } else {
    line(ctx, 10, bodyH + legH * 0.35, w - 10, bodyH + legH * 0.55, color, 3);
  }
  for (const x of xs) {
    ctx.fillStyle = color;
    ctx.fillRect(x, bodyH - 4, thick, legH + 4);
    ctx.fillStyle = 'rgba(60,110,70,0.55)';
    ctx.fillRect(x, h - legH * 0.35, thick, legH * 0.35);
  }
}
