// Coast V — the Oyster Beds: trestles of oyster bags out on the mud, a picker wading between them, and
// barrows and crab pots waiting on the boardwalk for the catch.
import { PAINT, hang, mudLanes, walkRow } from './coast-kit.js';
import { postWithBuoy, mudSmalls, withPostBuoys } from './mud-finds.js';

export function dressOysterBeds(rng, houses) {
  const walls = [
    hang.signOn(rng.pick(houses), rng.pick(['OYSTERS', 'SHUCKED DAILY', 'BED 7']), rng),
    { kind: 'bunting', id: 'bunting', label: 'the bunting', x: Math.round(houses[0].x + houses[0].w * 0.4), y: Math.round(houses[1].y + 16), w: 180, h: 28, colors: [PAINT.teal, PAINT.cream, PAINT.coral, PAINT.yellow], count: 9 },
    ...houses.flatMap((h) => hang.potsOn(h, rng)),
  ];
  const walk = walkRow(rng, [
    { kind: 'wheelbarrow', id: 'barrow', label: 'the oyster barrow', w: 56, h: 36, color: rng.pick([PAINT.green, PAINT.red, PAINT.sky]), load: '#8a8f86' },
    { kind: 'crabPot', id: 'pot1', label: 'the near crab pot', w: 34, h: 28, color: rng.pick([PAINT.amber, PAINT.teal]) },
    { kind: 'crabPot', id: 'pot2', label: 'the far crab pot', w: 30, h: 26, color: rng.pick([PAINT.coral, PAINT.slate]) },
    { kind: 'sack', id: 'sack', label: 'the oyster sack', w: 30, h: 34, text: 'OYSTERS' },
    { kind: 'person', id: 'shucker', label: 'the shucker', w: 30, h: 54, shirt: rng.pick([PAINT.coral, PAINT.teal, PAINT.yellow]), hat: '#e9cf8a' },
    { kind: 'basket', id: 'basket', label: 'the shell basket', w: 34, h: 26 },
  ]);
  const mud = mudLanes(rng,
    [
      { kind: 'oysterTrestle', id: 'trestle1', label: 'the near trestle', w: rng.int(96, 116), h: 44, bags: rng.int(3, 4), color: PAINT.teal },
      { kind: 'oysterTrestle', id: 'trestle2', label: 'the far trestle', w: rng.int(84, 100), h: 40, bags: rng.int(2, 3), color: PAINT.green },
      { kind: 'person', id: 'picker', label: 'the oyster picker', w: 30, h: 56, shirt: rng.pick([PAINT.orange, PAINT.red]), hat: null },
      { kind: 'boat', id: 'punt', label: 'the oyster punt', w: rng.int(104, 120), h: 44, hull: rng.pick([PAINT.slate, PAINT.chestnut]), stripe: PAINT.cream, eye: false },
      postWithBuoy(rng),
    ],
    mudSmalls(rng, 3));
  return { walls, walk, mud: withPostBuoys(mud) };
}

dressOysterBeds.plan = { count: (rng) => rng.int(3, 4) };
