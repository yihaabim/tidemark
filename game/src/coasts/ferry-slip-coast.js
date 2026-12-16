// Coast VI — the Ferry Slip: the island ferry waits on the mud with its wheelhouse and bow number,
// passengers stand by the bollards with their bags, and the ticket house flies the line's flag.
import { PAINT, hang, mudLanes, walkRow } from './coast-kit.js';
import { postWithBuoy, mudSmalls, withPostBuoys } from './mud-finds.js';

export function dressFerrySlip(rng, houses) {
  const office = houses.reduce((a, b) => (b.w > a.w ? b : a));
  office.label = 'the ticket house';
  const walls = [
    { kind: 'flagpole', id: 'flag', label: 'the ferry flag', x: Math.round(office.x + office.w * 0.4), y: office.y - 44, w: 42, h: 52, color: rng.pick([PAINT.navy, PAINT.red, PAINT.green]) },
    hang.signOn(office, rng.pick(['FERRY', 'TICKETS', 'SLIP 2']), rng),
    ...houses.filter((h) => h !== office).flatMap((h) => hang.potsOn(h, rng)),
  ];
  const walk = walkRow(rng, [
    { kind: 'bollard', id: 'bollard1', label: 'the first bollard', w: 26, h: 34, color: '#2f3b46', rope: true },
    { kind: 'bollard', id: 'bollard2', label: 'the second bollard', w: 26, h: 34, color: rng.pick(['#2f3b46', PAINT.brick]) },
    { kind: 'person', id: 'passenger1', label: 'the passenger in front', w: 30, h: 54, shirt: rng.pick([PAINT.violet, PAINT.sky]), hat: '#e9cf8a', carry: PAINT.brown },
    { kind: 'person', id: 'passenger2', label: 'the passenger behind', w: 28, h: 52, shirt: rng.pick([PAINT.coral, PAINT.mint]), hat: null },
    { kind: 'crate', id: 'crate', label: 'the cargo crate', w: 52, h: 30, n: rng.int(3, 5) },
    { kind: 'barrel', id: 'barrel', label: 'the water barrel', w: 30, h: 38 },
  ]);
  const mud = mudLanes(rng,
    [
      { kind: 'boat', id: 'ferry', label: 'the ferry', w: rng.int(200, 226), h: 70, hull: rng.pick([PAINT.navy, PAINT.brick]), stripe: PAINT.cream, cabin: PAINT.white, eye: false },
      { kind: 'boat', id: 'rowboat', label: 'the rowing boat', w: rng.int(100, 116), h: 44, hull: rng.pick([PAINT.yellow, PAINT.mint]), stripe: PAINT.white, eye: true },
      postWithBuoy(rng),
    ],
    mudSmalls(rng, 4));
  return { walls, walk, mud: withPostBuoys(mud) };
}

dressFerrySlip.plan = { wideAt: (rng) => rng.int(0, 2), count: () => 3 };
