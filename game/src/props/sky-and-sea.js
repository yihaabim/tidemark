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
  GROUNDS[p.ground]?.(ctx, w, h);
}

// A fixed scatter, the same in both pictures.
const scatter = (i) => {
  const v = Math.sin(i * 78.233) * 43758.5453;
  return v - Math.floor(v);
};

// What the ebb leaves bare on each kind of shore, over the base mud.
const GROUNDS = {
  sand(ctx, w, h) {
    ctx.fillStyle = 'rgba(246,224,170,0.42)';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) fillCircle(ctx, scatter(i) * w, scatter(i + 500) * h, 1.2, 'rgba(150,110,60,0.35)');
  },
  shingle(ctx, w, h) {
    for (let i = 0; i < 260; i++) {
      const tone = 110 + Math.round(scatter(i + 900) * 70);
      fillEllipse(ctx, scatter(i) * w, scatter(i + 300) * h, 2 + scatter(i + 50) * 3, 1.5 + scatter(i + 70) * 2, `rgba(${tone},${tone - 6},${tone - 14},0.75)`);
    }
  },
  rock(ctx, w, h) {
    for (let i = 0; i < 9; i++) {
      const x = scatter(i + 11) * w;
      const y = h * (0.2 + scatter(i + 23) * 0.75);
      const r = 14 + scatter(i + 37) * 26;
      fillEllipse(ctx, x, y + r * 0.25, r * 1.2, r * 0.45, 'rgba(40,40,40,0.18)');
      fillPoly(ctx, [x - r, y + r * 0.3, x - r * 0.6, y - r * 0.4, x + r * 0.1, y - r * 0.55, x + r * 0.8, y - r * 0.2, x + r * 1.1, y + r * 0.3], '#7f7b72');
      line(ctx, x - r * 0.5, y - r * 0.1, x + r * 0.4, y - r * 0.25, '#a19c92', 2);
      for (let k = 0; k < 4; k++) fillCircle(ctx, x - r * 0.6 + k * r * 0.4, y + r * 0.15, 1.6, '#e8e2d2');
    }
  },
};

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


// Each coast's own skyline across the water, painted in the haze of the far hills: what tells one coast
// from another at a glance. Never changed between the two pictures.
const SKYLINES = {
  'stilt-market'(ctx, w, base, ink) {
    for (const [x, r] of [[0.12, 30], [0.83, 22]]) {
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.ellipse(x * w, base, r, 7, 0, Math.PI, 0);
      ctx.fill();
      line(ctx, x * w, base - 5, x * w + 3, base - 26, ink, 2);
      for (let k = -2; k <= 2; k++) line(ctx, x * w + 3, base - 26, x * w + 3 + k * 6, base - 23 + Math.abs(k) * 3, ink, 2);
    }
  },
  boatyard(ctx, w, base, ink) {
    for (const x of [0.08, 0.78]) {
      line(ctx, x * w, base, x * w, base - 46, ink, 3);
      line(ctx, x * w - 8, base - 44, x * w + 40, base - 44, ink, 3);
      line(ctx, x * w + 34, base - 44, x * w + 34, base - 24, ink, 1);
    }
    fillPoly(ctx, [w * 0.84, base, w * 0.98, base, w * 0.96, base - 9, w * 0.86, base - 9], ink);
  },
  'salt-racks'(ctx, w, base, ink) {
    const x = w * 0.86;
    fillPoly(ctx, [x - 8, base, x + 8, base, x + 5, base - 30, x - 5, base - 30], ink);
    for (let a = 0; a < 4; a++) {
      const t = a * (Math.PI / 2) + 0.4;
      line(ctx, x, base - 30, x + Math.cos(t) * 22, base - 30 + Math.sin(t) * 22, ink, 3);
    }
  },
  'lantern-pier'(ctx, w, base, ink) {
    line(ctx, w * 0.55, base - 6, w, base - 6, ink, 3);
    for (let x = w * 0.58; x < w; x += 26) {
      line(ctx, x, base, x, base - 6, ink, 2);
      line(ctx, x, base - 6, x, base - 20, ink, 1.5);
      fillCircle(ctx, x, base - 21, 2.5, '#ffd36a');
    }
  },
  'oyster-beds'(ctx, w, base, ink) {
    for (let row = 0; row < 2; row++) {
      for (let x = 10 + row * 7; x < w; x += 15 + row * 4) if ((x * 7) % 5 > 1) line(ctx, x, base + row * 4, x, base - 10 + row * 4, ink, 1.5);
    }
  },
  'ferry-slip'(ctx, w, base, ink) {
    let x = w * 0.58;
    for (const [bw, bh] of [[18, 14], [14, 20], [22, 12], [16, 17], [20, 15]]) {
      fillPoly(ctx, [x, base, x, base - bh, x + bw / 2, base - bh - 7, x + bw, base - bh, x + bw, base], ink);
      x += bw + 2;
    }
    fillPoly(ctx, [x + 2, base, x + 2, base - 22, x + 7, base - 40, x + 12, base - 22, x + 12, base], ink);
  },
  'smokehouse-row'(ctx, w, base, ink) {
    for (const [x, h] of [[0.06, 40], [0.11, 30], [0.9, 36]]) {
      ctx.fillStyle = ink;
      ctx.fillRect(x * w, base - h, 8, h);
      for (let i = 0; i < 3; i++) fillCircle(ctx, x * w + 6 + i * 7, base - h - 6 - i * 7, 4 + i * 2, 'rgba(235,235,235,0.45)');
    }
  },
  'lighthouse-point'(ctx, w, base, ink) {
    fillPoly(ctx, [w * 0.62, base, w * 0.7, base - 22, w * 0.8, base - 30, w * 0.92, base - 26, w, base - 34, w, base], ink);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    for (const x of [0.66, 0.75, 0.88]) ctx.fillRect(x * w, base - 3, 14, 2);
  },
};

function skyline(ctx, p, w, h) {
  SKYLINES[p.coast]?.(ctx, w, h, p.color);
}

// Small marks the ebb leaves on the mud: worm casts, a trail of footprints, a bank of wrack weed.
function wormCast(ctx, p, w, h) {
  const c = p.color ?? 'rgba(90,62,38,0.55)';
  for (let i = 0; i < 3; i++) {
    ctx.strokeStyle = c;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(w / 2 + (i - 1) * 2, h - 2 - i * 2.2, w / 2 - i * 1.5, Math.PI, 0);
    ctx.stroke();
  }
}

function footprints(ctx, p, w, h) {
  const n = Math.max(3, Math.round(w / 16));
  for (let i = 0; i < n; i++) {
    const x = (i * w) / n + 4;
    const y = h / 2 + (i % 2 ? -4 : 4) + (p.slope ?? 0) * i;
    fillEllipse(ctx, x, y, 3.2, 2, 'rgba(80,55,32,0.38)', 0.3);
  }
}

function wrack(ctx, p, w, h) {
  for (let i = 0; i < 9; i++) {
    const x = (i * w) / 8;
    fillEllipse(ctx, x, h * 0.6 + Math.sin(i * 1.7) * h * 0.2, w * 0.09, h * 0.28, i % 2 ? '#5f6b2e' : '#73772f', Math.sin(i) * 0.6);
  }
  for (let i = 0; i < 5; i++) fillCircle(ctx, (i * w) / 4 + 3, h * 0.45, 1.8, '#a3933f');
}

export const SKY_AND_SEA = { skyline, wormCast, footprints, wrack, sky, sun, cloud, gull, kite, hills, sea, sailboatFar, mudflat, puddle, pebble, shell, seaweed, starfish };
