// The seven kinds of change a right-hand picture can hide, and how each one rewrites the left picture.
// A difference names its kind, the prop it touches and a line of narration for the found log.
import { propCentre } from './props/paint-prop.js';

export const KIND_LABELS = {
  recoloured: 'RECOLOURED',
  removed: 'REMOVED',
  added: 'ADDED',
  moved: 'MOVED',
  flipped: 'FLIPPED',
  resized: 'RESIZED',
  counted: 'COUNT CHANGED',
};

const REWRITE = {
  recoloured: (prop, d) => Object.assign(prop, d.set),
  counted: (prop, d) => Object.assign(prop, d.set),
  removed: (prop) => { prop.hidden = true; },
  moved: (prop, d) => { prop.x += d.dx ?? 0; prop.y += d.dy ?? 0; },
  flipped: (prop) => { prop.flip = !prop.flip; },
  resized: (prop, d) => { prop.scale = (prop.scale ?? 1) * d.scale; },
};

function cloneProp(prop) {
  const copy = { ...prop };
  for (const key of Object.keys(copy)) if (Array.isArray(copy[key])) copy[key] = [...copy[key]];
  return copy;
}

// The right-hand picture: the left one with every difference applied.
export function applyDifferences(props, differences) {
  const right = props.map(cloneProp);
  const byId = new Map(right.filter((p) => p.id).map((p) => [p.id, p]));
  for (const d of differences) {
    if (d.kind === 'added') {
      const index = d.before ? right.findIndex((p) => p.id === d.before) : right.length;
      right.splice(index < 0 ? right.length : index, 0, { ...d.add, id: d.id });
      continue;
    }
    const prop = byId.get(d.target);
    if (!prop) throw new Error(`difference ${d.id} targets missing prop ${d.target}`);
    REWRITE[d.kind](prop, d);
  }
  return right;
}

const clampRadius = (r) => Math.max(18, Math.min(44, r + 8));

// Where a click finds each difference: one spot, or two for a moved prop (where it was and where it went).
export function differenceSpots(leftProps, rightProps, d) {
  if (d.hit) return [{ x: d.hit.x, y: d.hit.y, r: d.hit.r }];
  const find = (list, id) => list.find((p) => p.id === id);
  if (d.kind === 'added') {
    const c = propCentre(find(rightProps, d.id));
    return [{ x: c.x, y: c.y, r: clampRadius(c.r) }];
  }
  const after = propCentre(find(rightProps, d.target));
  const spots = [{ x: after.x, y: after.y, r: clampRadius(after.r) }];
  if (d.kind === 'moved' || d.kind === 'removed') {
    const before = propCentre(find(leftProps, d.target));
    if (d.kind === 'removed') return [{ x: before.x, y: before.y, r: clampRadius(before.r) }];
    spots.push({ x: before.x, y: before.y, r: clampRadius(before.r) });
  }
  return spots;
}
