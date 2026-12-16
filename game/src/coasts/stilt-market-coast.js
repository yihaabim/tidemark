// Coast I — the Stilt Market: fish stalls and shoppers on the boardwalk, laundry and bunting strung
// between the houses, pots on the sills, and the morning's catch left lying on the mud.
import { PAINT, hang, mudLanes, walkRow } from './coast-kit.js';
import { postWithBuoy, mudSmalls, withPostBuoys } from './mud-finds.js';

const SIGNS = ['FRESH CATCH', 'FISH MARKET', 'CRAB & CO', 'OYSTERS'];

export function dressStiltMarket(rng, houses) {
  const [a, b] = houses;
  const span = hang.between(a, b);
  const walls = [
    { kind: 'bunting', id: 'bunting', label: 'the bunting', x: Math.round(houses[1].x - 20), y: Math.round(houses[1].y + 10), w: 180, h: 30, colors: [PAINT.red, PAINT.yellow, PAINT.blue, PAINT.white], count: 9 },
    { kind: 'laundry', id: 'laundry', label: 'the washing line', x: Math.round(span.x0), y: Math.round(Math.max(a.y, b.y) + 50), w: Math.round(span.x1 - span.x0), h: 34, items: [PAINT.red, PAINT.white, PAINT.blue, PAINT.amber] },
    hang.signOn(rng.pick(houses), rng.pick(SIGNS), rng),
    ...houses.flatMap((h) => hang.potsOn(h, rng)),
  ];
  const walk = walkRow(rng, [
    { kind: 'stall', id: 'stall1', label: 'the red fish stall', w: 120, h: 62, stripes: [PAINT.red, '#fbf4e4'], fish: rng.int(4, 6) },
    { kind: 'stall', id: 'stall2', label: 'the blue fish stall', w: 116, h: 62, stripes: [PAINT.blue, PAINT.yellow], fish: rng.int(3, 5), fishColor: '#e7a36b' },
    { kind: 'person', id: 'seller', label: 'the fish seller', w: 30, h: 52, shirt: rng.pick([PAINT.blue, PAINT.teal, PAINT.navy]), hat: '#e9cf8a' },
    { kind: 'person', id: 'buyer', label: 'the shopper', w: 30, h: 54, shirt: rng.pick([PAINT.red, PAINT.pink, PAINT.violet]), hat: '#e9cf8a', carry: '#c9a15c' },
    { kind: 'cat', id: 'cat', label: 'the market cat', w: 26, h: 20, color: rng.pick([PAINT.orange, '#4a4a52', '#f2e6cf']) },
  ]);
  const mud = mudLanes(rng,
    [
      { kind: 'boat', id: 'boat1', label: 'the market boat', w: rng.int(140, 170), h: 60, hull: rng.pick([PAINT.teal, PAINT.green, PAINT.blue]), stripe: PAINT.yellow, cabin: PAINT.cream, eye: true },
      postWithBuoy(rng),
      { kind: 'basket', id: 'basket1', label: 'the fish basket', w: 36, h: 28, fill: '#a9c4d6' },
    ],
    mudSmalls(rng, 5));
  return { walls, walk, mud: withPostBuoys(mud) };
}
