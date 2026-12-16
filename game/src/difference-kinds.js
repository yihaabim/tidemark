// How each of the 18 kinds of change rewrites the left picture into the right one, and where a click
// finds it. A difference names its kind, the prop(s) it touches and a line of narration for the log.
import { propCentre } from './props/paint-prop.js';

export { KIND_LABELS } from './change-codex.js';

const REWRITE = {
  recoloured: (prop, d) => Object.assign(prop, d.set),
  counted: (prop, d) => Object.assign(prop, d.set),
  removed: (prop) => { prop.hidden = true; },
  moved: (prop, d) => { prop.x += d.dx ?? 0; prop.y += d.dy ?? 0; },
  flipped: (prop) => { prop.flip = !prop.flip; },
  resized: (prop, d) => { prop.scale = (prop.scale ?? 1) * d.scale; },
  reworded: (prop, d) => Object.assign(prop, d.set),
  lit: (prop, d) => Object.assign(prop, d.set),
  opened: (prop, d) => Object.assign(prop, d.set),
  patterned: (prop, d) => Object.assign(prop, d.set),
  tilted: (prop, d) => Object.assign(prop, d.set),
  numbered: (prop, d) => Object.assign(prop, d.set),
  missing: (prop, d) => Object.assign(prop, d.set),
  extra: (prop, d) => Object.assign(prop, d.set),
  raised: (prop, d) => Object.assign(prop, d.set),
};

// Two props trade places: each stands where the other stood, feet on the same line.
function trade(byId, d) {
  const [a, b] = d.targets.map((id) => byId.get(id));
  if (!a || !b) throw new Error(`difference ${d.id} moves a missing prop`);
  const at = (p) => ({ cx: p.x + p.w / 2, foot: p.y + p.h });
  const [pa, pb] = [at(a), at(b)];
  a.x = Math.round(pb.cx - a.w / 2);
  a.y = Math.round(pb.foot - a.h);
  b.x = Math.round(pa.cx - b.w / 2);
  b.y = Math.round(pa.foot - b.h);
}

// Two props trade one property (a shirt, a hull colour): both places count as the find.
function swap(byId, d) {
  const [a, b] = d.targets.map((id) => byId.get(id));
  if (!a || !b) throw new Error(`difference ${d.id} swaps a missing prop`);
  const keep = a[d.key];
  a[d.key] = b[d.key];
  b[d.key] = keep;
}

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
    if (d.kind === 'swapped') {
      swap(byId, d);
      continue;
    }
    if (d.kind === 'relocated') {
      trade(byId, d);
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
  if (d.hits) return d.hits.map((h) => ({ x: h.x, y: h.y, r: h.r }));
  if (d.hit) return [{ x: d.hit.x, y: d.hit.y, r: d.hit.r }];
  const find = (list, id) => list.find((p) => p.id === id);
  if (d.kind === 'swapped' || d.kind === 'relocated') return d.targets.map((id) => {
    const c = propCentre(find(rightProps, id));
    return { x: c.x, y: c.y, r: clampRadius(c.r) };
  });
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
