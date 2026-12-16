// Lays a row of props side by side between two x limits with seeded, uneven gaps, so no two overlap.
// Props that do not fit are left out (the planner then simply has fewer to choose from).
export function packRow(items, x0, x1, rng) {
  const kept = [];
  let width = 0;
  for (const item of items) {
    if (width + item.w + 6 * (kept.length + 1) > x1 - x0) continue;
    kept.push(item);
    width += item.w;
  }
  const free = x1 - x0 - width;
  const weights = kept.map(() => rng.range(0.6, 1.4)).concat([rng.range(0.3, 0.8)]);
  const total = weights.reduce((a, b) => a + b, 0);
  let x = x0 + (free * weights[weights.length - 1]) / total / 2;
  kept.forEach((item, i) => {
    item.x = Math.round(x);
    x += item.w + (free * weights[i]) / total;
  });
  return kept;
}

export function shuffle(list, rng) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng.next() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
