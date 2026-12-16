// Coast II — the Mudflat Boatyard: a big boat shed flying the yard flag, a kite over the yard, nets,
// barrels and rope on the boardwalk, and two hulls waiting on the mud.
import { PAINT, hang, mudLanes, walkRow } from './coast-kit.js';
import { postWithBuoy, mudSmalls, withPostBuoys } from './mud-finds.js';

export function dressBoatyard(rng, houses) {
  const shed = houses.reduce((a, b) => (b.w > a.w ? b : a));
  shed.label = 'the boat shed';
  const sky = [
    { kind: 'kite', id: 'kite', label: 'the kite', x: rng.int(240, 520), y: rng.int(20, 40), w: 30, h: 54, color: rng.pick([PAINT.red, PAINT.violet, PAINT.orange]), tail: PAINT.yellow },
  ];
  const walls = [
    { kind: 'flagpole', id: 'flag', label: 'the yard flag', x: Math.round(shed.x + shed.w * 0.42), y: shed.y - 44, w: 42, h: 52, color: rng.pick([PAINT.blue, PAINT.green, PAINT.red]) },
    hang.signOn(shed, 'BOATYARD', rng),
    { kind: 'bunting', id: 'bunting', label: 'the bunting', x: Math.round(houses[houses.length - 2].x + 20), y: Math.round(houses[houses.length - 2].y + 12), w: 170, h: 30, colors: [PAINT.yellow, PAINT.red, PAINT.white, PAINT.blue], count: 9 },
    ...houses.filter((h) => h !== shed).flatMap((h) => hang.potsOn(h, rng)),
  ];
  const walk = walkRow(rng, [
    { kind: 'net', id: 'net', label: 'the drying net', w: 90, h: 84, floats: rng.int(3, 5) },
    { kind: 'person', id: 'mender', label: 'the net-mender', w: 30, h: 54, shirt: rng.pick([PAINT.green, PAINT.teal, PAINT.red]), hat: '#e9cf8a' },
    { kind: 'ropeCoil', id: 'rope', label: 'the rope coil', w: 36, h: 24 },
    { kind: 'crate', id: 'crate', label: 'the fish crate', w: 54, h: 32, n: rng.int(3, 5) },
    { kind: 'barrel', id: 'barrel1', label: 'the near barrel', w: 30, h: 40 },
    { kind: 'barrel', id: 'barrel2', label: 'the far barrel', w: 28, h: 34, color: PAINT.chestnut },
  ]);
  const mud = mudLanes(rng,
    [
      { kind: 'boat', id: 'boatA', label: 'the big boat', w: rng.int(160, 190), h: 62, hull: rng.pick([PAINT.teal, PAINT.navy]), stripe: PAINT.yellow, cabin: PAINT.cream, eye: true },
      { kind: 'boat', id: 'boatB', label: 'the small boat', w: rng.int(110, 130), h: 52, hull: rng.pick([PAINT.orange, PAINT.red]), stripe: PAINT.white, eye: true },
      postWithBuoy(rng),
    ],
    mudSmalls(rng, 4));
  return { sky, walls, walk, mud: withPostBuoys(mud) };
}

dressBoatyard.plan = { wideAt: (rng) => rng.int(0, 2), count: () => 3 };
