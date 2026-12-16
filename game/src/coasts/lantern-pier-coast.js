// Coast IV — Lantern Pier: the evening coast. Lamps on posts along the boardwalk, some windows lit
// and some dark, a bell for the last boat, and sailboats settling on the mud as the light goes.
import { PAINT, hang, mudLanes, walkRow } from './coast-kit.js';
import { postWithBuoy, mudSmalls, withPostBuoys } from './mud-finds.js';

export function dressLanternPier(rng, houses, { night }) {
  const walls = [
    { kind: 'bunting', id: 'bunting', label: 'the bunting', x: Math.round(houses[0].x + houses[0].w * 0.5), y: Math.round(houses[1].y + 14), w: 200, h: 30, colors: [PAINT.amber, PAINT.red, PAINT.cream, PAINT.violet], count: 10 },
    hang.signOn(rng.pick(houses), rng.pick(['LANTERN PIER', 'LAST BOAT', 'PIER INN']), rng),
    ...houses.flatMap((h) => hang.potsOn(h, rng)),
  ];
  const lamps = Array.from({ length: 3 }, (_, i) => ({ kind: 'lantern', id: `lamp${i + 1}`, label: ['the first lamp', 'the middle lamp', 'the far lamp'][i], w: 42, h: 92, y: 228, lit: night || rng.next() < 0.5, color: rng.pick([PAINT.brick, PAINT.navy]) }));
  const walk = walkRow(rng, [
    ...lamps,
    { kind: 'bell', id: 'bell', label: 'the pier bell', w: 40, h: 52 },
    { kind: 'person', id: 'keeper', label: 'the lamp keeper', w: 30, h: 54, shirt: rng.pick([PAINT.navy, PAINT.brick]), hat: '#e9cf8a' },
    { kind: 'cat', id: 'cat', label: 'the pier cat', w: 26, h: 20, color: rng.pick(['#4a4a52', PAINT.cream]) },
  ]);
  const mud = mudLanes(rng,
    [
      { kind: 'boat', id: 'sailboat', label: 'the sailboat', w: rng.int(130, 150), h: 92, hull: rng.pick([PAINT.navy, PAINT.teal]), stripe: PAINT.cream, sail: rng.pick([PAINT.cream, PAINT.coral]), eye: true },
      { kind: 'boat', id: 'dinghy', label: 'the dinghy', w: rng.int(96, 116), h: 48, hull: rng.pick([PAINT.red, PAINT.yellow]), stripe: PAINT.white, eye: true },
      postWithBuoy(rng),
    ],
    mudSmalls(rng, 4));
  return { walls, walk, mud: withPostBuoys(mud) };
}
