// Coast VII — Smokehouse Row: every chimney on the row is smoking kippers, fish hang on the racks,
// barrows carry the oak chips, and the day's washing hangs between two houses.
import { PAINT, hang, mudLanes, walkRow } from './coast-kit.js';
import { postWithBuoy, mudSmalls, withPostBuoys } from './mud-finds.js';

export function dressSmokehouseRow(rng, houses) {
  const [a, b] = houses;
  const line = hang.between(a, b);
  const walls = [
    { kind: 'laundry', id: 'laundry', label: 'the washing line', x: Math.round(line.x0), y: Math.round(Math.max(a.y, b.y) + 30), w: Math.round(line.x1 - line.x0), h: 40, items: [PAINT.white, PAINT.sky, PAINT.coral, PAINT.yellow].slice(0, rng.int(3, 4)) },
    hang.signOn(rng.pick(houses), rng.pick(['SMOKEHOUSE', 'KIPPERS', 'SMOKED EEL']), rng),
    ...houses.flatMap((h) => hang.potsOn(h, rng)),
  ];
  const walk = walkRow(rng, [
    { kind: 'dryingRack', id: 'rack', label: 'the kipper rack', w: 92, h: 70, n: rng.int(4, 6) },
    { kind: 'wheelbarrow', id: 'barrow', label: 'the chip barrow', w: 54, h: 34, color: rng.pick([PAINT.brick, PAINT.navy]), load: '#a7774a' },
    { kind: 'sack', id: 'sack', label: 'the oak-chip sack', w: 30, h: 34, text: 'OAK' },
    { kind: 'barrel', id: 'barrel', label: 'the brine barrel', w: 30, h: 40 },
    { kind: 'person', id: 'smoker', label: 'the smoker', w: 30, h: 54, shirt: rng.pick([PAINT.brown, PAINT.slate, PAINT.green]), hat: '#e9cf8a' },
    { kind: 'cat', id: 'cat', label: 'the smokehouse cat', w: 26, h: 20, color: rng.pick([PAINT.orange, '#4a4a52']) },
  ]);
  const mud = mudLanes(rng,
    [
      { kind: 'boat', id: 'smack', label: 'the fishing smack', w: rng.int(150, 176), h: 60, hull: rng.pick([PAINT.teal, PAINT.chestnut]), stripe: PAINT.yellow, cabin: PAINT.cream, eye: true },
      { kind: 'crabPot', id: 'mudpot', label: 'the crab pot on the mud', w: 32, h: 26, color: rng.pick([PAINT.amber, PAINT.coral]) },
      postWithBuoy(rng),
    ],
    mudSmalls(rng, 4));
  return { walls, walk, mud: withPostBuoys(mud) };
}

dressSmokehouseRow.plan = { count: () => 4, smoke: 0.75 };
