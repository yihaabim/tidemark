// What every coast dresser shares: where the ground lines run, and helpers that hang signs and pots on
// houses and scatter the mud's two lanes (boats high, small finds low) without overlaps.
import { PAINT } from '../colour-names.js';
import { houseParts } from '../props/stilt-village.js';
import { packRow, shuffle } from './row-packer.js';

export const GROUND = { houseFoot: 400, walkTop: 318 };

// Shared helpers the coast dressers use to hang things on the houses.
export const hang = {
  signOn(house, text, rng) {
    const w = Math.min(118, house.w - 34);
    const parts = houseParts(house);
    const x = house.doorLeft ? house.x + house.w - w - 10 : house.x + 10;
    return { kind: 'sign', id: `sign-${house.id}`, label: `the sign on ${house.label}`, x, y: Math.round(house.y + (parts.windows[0] ? parts.windows[0].y + parts.windows[0].h + 6 : parts.bodyH - 52)), w, h: 22, text, color: rng.pick(['#f3e2b3', '#fbf4e4', '#e9d6a8']) };
  },
  potsOn(house, rng, colour) {
    return houseParts(house).windows.filter(() => rng.next() < 0.5).map((win, i) => ({
      kind: 'flowerPot', id: `pot-${house.id}-${i}`, label: `a flower pot on ${house.label}`,
      x: Math.round(house.x + win.x + 1), y: Math.round(house.y + win.y + 4), w: 24, h: 20, color: colour ?? rng.pick([PAINT.red, PAINT.pink, PAINT.violet, PAINT.yellow]),
    }));
  },
  between(a, b) {
    return { x0: a.x + a.w * 0.55, x1: b.x + b.w * 0.45 };
  },
};


// The mud: a high lane (boats, racks, the mooring post) and a low lane of small things, each packed
// across the picture. High-lane props end by y 448;
// the low lane sits beneath them, so its finds go under first, by rung 2.
export function mudLanes(rng, high, low) {
  const placedHigh = packRow(shuffle(high, rng), 8, 592, rng);
  for (const p of placedHigh) p.y = p.y ?? 448 - p.h - rng.int(0, 16);
  const placedLow = packRow(shuffle(low, rng), 8, 592, rng);
  for (const p of placedLow) p.y = 480 - p.h - rng.int(0, 8);
  return [...placedHigh, ...placedLow];
}

export function walkRow(rng, items) {
  const placed = packRow(shuffle(items, rng), 6, 594, rng);
  for (const p of placed) p.y = p.y ?? 320 - p.h;
  return placed;
}

export { packRow, shuffle, PAINT };
