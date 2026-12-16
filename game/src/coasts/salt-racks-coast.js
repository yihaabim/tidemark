// Coast III — the Salt-Fish Racks: fish drying on racks high and low, salt sacks and crates on the
// boardwalk, a long string of bunting, and a cat keeping watch from the lowest roof.
import { PAINT, hang, mudLanes, walkRow } from './coast-kit.js';
import { postWithBuoy, mudSmalls, withPostBuoys } from './mud-finds.js';

const SACKS = ['SALT', 'SEA SALT', 'FISH'];

export function dressSaltRacks(rng, houses) {
  const low = houses.reduce((a, b) => (b.y > a.y ? b : a));
  const walls = [
    { kind: 'cat', id: 'roofCat', label: 'the cat on the roof', x: Math.round(low.x + low.w * 0.25), y: low.y - 12, w: 26, h: 20, color: rng.pick(['#4a4a52', PAINT.orange]) },
    { kind: 'bunting', id: 'bunting', label: 'the long bunting', x: Math.round(houses[0].x + houses[0].w * 0.6), y: Math.round(Math.max(houses[0].y, houses[1].y) + 20), w: 280, h: 30, colors: [PAINT.red, PAINT.yellow, PAINT.blue, PAINT.green], count: 13 },
    hang.signOn(rng.pick(houses), rng.pick(['SALT HOUSE', 'DRY FISH', 'RACK 3']), rng),
    ...houses.flatMap((h) => hang.potsOn(h, rng, PAINT.yellow)),
  ];
  const walk = walkRow(rng, [
    { kind: 'dryingRack', id: 'rackHigh', label: 'the high rack', w: 130, h: 86, n: rng.int(5, 7) },
    { kind: 'crate', id: 'crate', label: 'the crate of fish', w: 56, h: 32, n: rng.int(3, 5) },
    { kind: 'person', id: 'carrier', label: 'the salt carrier', w: 30, h: 54, shirt: rng.pick([PAINT.orange, PAINT.blue]), hat: '#e9cf8a', carry: '#c9a15c' },
    { kind: 'sack', id: 'sack1', label: 'the first sack', w: 32, h: 30, text: rng.pick(SACKS) },
    { kind: 'sack', id: 'sack2', label: 'the second sack', w: 30, h: 26, text: 'SALT' },
  ]);
  const mud = mudLanes(rng,
    [
      { kind: 'dryingRack', id: 'rackLow', label: 'the mud rack', w: 140, h: 84, n: rng.int(4, 6) },
      { kind: 'boat', id: 'boat', label: 'the rack boat', w: rng.int(140, 160), h: 60, hull: rng.pick([PAINT.brick, PAINT.teal]), stripe: PAINT.yellow, eye: true },
      postWithBuoy(rng),
      { kind: 'basket', id: 'basket', label: 'the basket', w: 34, h: 26, fill: '#a9c4d6' },
    ],
    mudSmalls(rng, 4));
  return { walls, walk, mud: withPostBuoys(mud) };
}

dressSaltRacks.plan = { count: () => 3 };
