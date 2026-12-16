// Three coasts hide their changes in their own weather. Each twist is one veil laid over both pictures
// alike, so it never makes a change unfair: it only decides what you can see, and when.
//   Lantern Pier:      LAMPLIGHT — after dark only its lit lamps and your own lantern show the pier.
//   Smokehouse Row:    KILN SMOKE — banks of smoke drift across the rooftops and clear again.
//   Lighthouse Point:  SEA FOG — fog lies over the point; the lighthouse beam sweeps it clear.
import { SCENE_W, SCENE_H } from './config.js';

export const COAST_TWISTS = {
  'lantern-pier': { name: 'LAMPLIGHT', says: 'after dark only the lamps and your lantern light the pier', hours: ['dusk', 'night'] },
  'smokehouse-row': { name: 'KILN SMOKE', says: 'smoke from the kilns drifts across the rooftops' },
  'lighthouse-point': { name: 'SEA FOG', says: 'fog hides the point until the lighthouse beam sweeps it' },
};

export function twistOf(set) {
  const twist = COAST_TWISTS[set.coast.id];
  return twist && (!twist.hours || twist.hours.includes(set.hourKey)) ? twist : null;
}

let veil = null;

function veilCanvas() {
  if (!veil) {
    veil = document.createElement('canvas');
    veil.width = SCENE_W;
    veil.height = SCENE_H;
  }
  const v = veil.getContext('2d');
  v.globalCompositeOperation = 'source-over';
  v.clearRect(0, 0, SCENE_W, SCENE_H);
  return v;
}

function clearHole(v, x, y, r, strength = 1) {
  const g = v.createRadialGradient(x, y, r * 0.35, x, y, r);
  g.addColorStop(0, `rgba(0,0,0,${strength})`);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  v.fillStyle = g;
  v.beginPath();
  v.arc(x, y, r, 0, Math.PI * 2);
  v.fill();
}

// Where the lamp of each lit lantern hangs, in scene space (see the lantern drawer).
function litLamps(props) {
  return props.filter((p) => p.kind === 'lantern' && p.lit !== false && !p.hidden).map((p) => ({ x: p.x + p.w * 0.85, y: p.y + p.h * 0.45 }));
}

function lamplight(v, props, cursor) {
  v.fillStyle = 'rgba(8,12,34,0.74)';
  v.fillRect(0, 0, SCENE_W, SCENE_H);
  v.globalCompositeOperation = 'destination-out';
  for (const lamp of litLamps(props)) clearHole(v, lamp.x, lamp.y, 95, 0.9);
  if (cursor) clearHole(v, cursor.x, cursor.y, 90);
}

function kilnSmoke(v, time) {
  for (let i = 0; i < 5; i++) {
    const speed = 14 + i * 5;
    const x = ((i * 173 + time * speed) % (SCENE_W + 360)) - 180;
    const y = 70 + ((i * 61) % 190);
    const g = v.createRadialGradient(x, y, 10, x, y, 150);
    g.addColorStop(0, 'rgba(206,204,198,0.8)');
    g.addColorStop(1, 'rgba(206,204,198,0)');
    v.fillStyle = g;
    v.beginPath();
    v.ellipse(x, y, 170, 70, 0, 0, Math.PI * 2);
    v.fill();
  }
}

function seaFog(v, props, cursor, time) {
  v.fillStyle = 'rgba(214,222,232,0.5)';
  v.fillRect(0, 0, SCENE_W, SCENE_H);
  for (let i = 0; i < 6; i++) {
    const x = ((i * 131 + time * (8 + i * 3)) % (SCENE_W + 300)) - 150;
    const y = 60 + i * 80;
    v.fillStyle = 'rgba(236,240,245,0.28)';
    v.beginPath();
    v.ellipse(x, y, 150, 34, 0, 0, Math.PI * 2);
    v.fill();
  }
  v.globalCompositeOperation = 'destination-out';
  const tower = props.find((p) => p.kind === 'lighthouse');
  if (tower) {
    const lx = tower.x + tower.w / 2;
    const ly = tower.y + tower.h * 0.12;
    const angle = 0.35 + 0.75 * Math.sin(time * 0.55);
    for (const [spread, alpha] of [[0.34, 0.55], [0.2, 0.95]]) {
      v.fillStyle = `rgba(0,0,0,${alpha})`;
      v.beginPath();
      v.moveTo(lx, ly);
      v.lineTo(lx + Math.cos(angle - spread) * 900, ly + Math.sin(angle - spread) * 900);
      v.lineTo(lx + Math.cos(angle + spread) * 900, ly + Math.sin(angle + spread) * 900);
      v.closePath();
      v.fill();
    }
    clearHole(v, lx, ly, 60);
  }
  if (cursor) clearHole(v, cursor.x, cursor.y, 85);
}

// Lays the coast's veil over one picture, in scene space; nothing on coasts without a twist.
export function drawTwist(ctx, hunt, props, cursor, time) {
  const twist = twistOf(hunt.set);
  if (!twist) return;
  const v = veilCanvas();
  const id = hunt.set.coast.id;
  if (id === 'lantern-pier') lamplight(v, props, cursor);
  else if (id === 'smokehouse-row') kilnSmoke(v, time);
  else seaFog(v, props, cursor, time);
  ctx.drawImage(veil, 0, 0);
}
