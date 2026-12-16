// The rules that keep a planned change fair: one change per prop, no two changes sharing a click
// circle, every change dry when the tide starts, and a share of changes down on the mud where the
// tide bites first. The planner asks fairnessProblem before it accepts a change.
export const ZONES = {
  sky: (s) => s.y < 205,
  village: (s) => s.y >= 205 && s.y <= 360,
  mud: (s) => s.y > 360,
};

export const RULES = {
  driestStartY: 482,
  edge: 10,
  closeness: 0.9,
  mudShare: 0.3,
  skyShare: 0.25,
};

const targetsOf = (c) => c.targets ?? (c.target ? [c.target] : []);

export function fairnessProblem(candidate, chosen) {
  for (const s of candidate.spots) {
    if (s.y > RULES.driestStartY) return 'starts under the first rung';
    if (s.x < RULES.edge || s.x > 600 - RULES.edge || s.y < RULES.edge) return 'off the picture';
  }
  for (const c of chosen) {
    if (targetsOf(c).some((t) => targetsOf(candidate).includes(t))) return 'one change per prop';
    for (const a of c.spots) {
      for (const b of candidate.spots) {
        if (Math.hypot(a.x - b.x, a.y - b.y) < (a.r + b.r) * RULES.closeness) return 'click circles overlap';
      }
    }
  }
  return null;
}

export function zoneOfChange(c) {
  const s = c.spots[0];
  return Object.keys(ZONES).find((z) => ZONES[z](s));
}

export function quotas(count, kindCount) {
  return {
    mudAtLeast: Math.ceil(count * RULES.mudShare),
    skyAtMost: Math.ceil(count * RULES.skyShare),
    perKindAtMost: Math.max(2, Math.ceil(count / kindCount) + 1),
  };
}
