// Plans a tide's changes: gathers every candidate the village allows, keeps the kinds this tide hunts,
// then picks — first one of each kind new to this tide, then enough mud changes for the tide to bite,
// then the rest — each pick passing the fairness rules. A tide that cannot be planned fairly throws.
import { createRng } from './rng.js';
import { candidatesFor } from './change-candidates.js';
import { applyDifferences, differenceSpots } from './difference-kinds.js';
import { fairnessProblem, zoneOfChange, quotas } from './fair-change-rules.js';
import { shuffle } from './coasts/row-packer.js';
import { TIDES_PER_COAST } from './tide-atlas.js';

const overlaps = (a, b, pad = 4) => a.x < b.x + b.w + pad && b.x < a.x + a.w + pad && a.y < b.y + b.h + pad && b.y < a.y + a.h + pad;

const MUD_ADDS = [
  { kind: 'crab', w: 26, h: 17, color: '#e0533d', text: 'a crab crept out of the mud' },
  { kind: 'bucket', w: 22, h: 24, color: '#e0533d', text: 'a red bucket turned up on the mud' },
  { kind: 'starfish', w: 22, h: 22, text: 'a starfish washed up' },
  { kind: 'buoy', w: 22, h: 22, color: '#f6d35b', text: 'a yellow buoy settled on the mud' },
];

// Things that can appear from nowhere: on the mud, in the sky, or on a bare window sill.
function addCandidates(props, rng) {
  const solid = props.filter((p) => p.id && p.kind !== 'mooringPost');
  const free = (box) => !solid.some((p) => overlaps(p, box));
  const out = [];
  for (const thing of shuffle(MUD_ADDS, rng)) {
    for (let tries = 0; tries < 12; tries++) {
      const box = { x: rng.int(14, 560), y: 478 - thing.h - rng.int(0, 6), w: thing.w, h: thing.h };
      if (!free(box)) continue;
      const { text, ...look } = thing;
      out.push({ kind: 'added', add: { ...look, ...box }, text });
      break;
    }
  }
  for (let tries = 0; tries < 12; tries++) {
    const box = { x: rng.int(30, 550), y: rng.int(44, 120), w: 22, h: 10 };
    if (!free(box)) continue;
    out.push({ kind: 'added', add: { kind: 'gull', ...box }, text: 'an extra gull joined the sky' });
    break;
  }
  return out;
}

// How big the thing a change touches is, in pixels across: a flower pot is fine work, a hull is not.
function sizeOf(c, byId) {
  if (c.add) return Math.sqrt(c.add.w * c.add.h);
  const ids = c.targets ?? [c.target];
  const sizes = ids.map((id) => byId[id]).filter(Boolean).map((p) => Math.sqrt(p.w * p.h * (p.scale ?? 1) ** 2));
  const size = sizes.length ? Math.max(...sizes) : 60;
  // Parts of a big thing (a window, a door number, a bow plate) are as fine as the part, not the whole.
  return ['counted', 'numbered', 'opened', 'lit', 'reworded', 'missing', 'extra', 'tilted'].includes(c.kind) ? Math.min(size, 40) : size;
}

function withSpots(props, candidate) {
  const probe = { ...candidate, id: 'probe' };
  const right = applyDifferences(props, [probe]);
  return { ...candidate, spots: differenceSpots(props, right, probe) };
}

export function planChanges(tide, props) {
  const rng = createRng(tide.seed * 31 + 7);
  const byId = Object.fromEntries(props.filter((p) => p.id).map((p) => [p.id, p]));
  // How fine the changes get: a coast's first tide picks freely, its last prefers the smallest things.
  const fineness = (tide.inCoast - 1) / (TIDES_PER_COAST - 1);
  const pool = shuffle([...candidatesFor(props, rng), ...addCandidates(props, rng)], rng)
    .filter((c) => tide.kinds.includes(c.kind))
    .map((c) => ({ c: withSpots(props, c), key: fineness * sizeOf(c, byId) + (1 - fineness) * rng.next() * 120 }))
    .sort((a, b) => a.key - b.key)
    .map(({ c }) => c);
  const need = tide.changeCount;
  const q = quotas(need, tide.kinds.length);
  const chosen = [];
  const perKind = {};
  const take = (c) => {
    chosen.push(c);
    perKind[c.kind] = (perKind[c.kind] ?? 0) + 1;
  };
  const allowed = (c) => !chosen.includes(c)
    && (perKind[c.kind] ?? 0) < q.perKindAtMost
    && !(zoneOfChange(c) === 'sky' && chosen.filter((x) => zoneOfChange(x) === 'sky').length >= q.skyAtMost)
    && !fairnessProblem(c, chosen);
  for (const kind of tide.newKinds) {
    const c = pool.find((x) => x.kind === kind && allowed(x));
    if (c && chosen.length < need) take(c);
  }
  for (const c of pool) {
    if (chosen.filter((x) => zoneOfChange(x) === 'mud').length >= q.mudAtLeast || chosen.length >= need) break;
    if (zoneOfChange(c) === 'mud' && allowed(c)) take(c);
  }
  // The rest round-robin: always the kind used least so far, so a tide shows as many kinds as it hunts.
  while (chosen.length < need) {
    const byUse = [...tide.kinds].sort((a, b) => (perKind[a] ?? 0) - (perKind[b] ?? 0));
    const next = byUse.map((k) => pool.find((c) => c.kind === k && allowed(c))).find(Boolean);
    if (!next) break;
    take(next);
  }
  if (chosen.length < need) throw new Error(`${tide.id}: only ${chosen.length} of ${need} changes could be planned fairly`);
  return chosen.map((c, i) => ({ ...c, id: `${tide.id}-c${i + 1}` }));
}
