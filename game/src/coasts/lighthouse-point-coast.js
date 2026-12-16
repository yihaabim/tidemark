// Coast VIII — Lighthouse Point: the striped light stands on the point at the left of the row, its
// keeper's lamps and bell on the boardwalk, crab pots stacked for the morning, and boats laid up below.
import { PAINT, GROUND, hang, mudLanes, walkRow } from './coast-kit.js';
import { postWithBuoy, mudSmalls, withPostBuoys } from './mud-finds.js';

export function dressLighthousePoint(rng, houses, { night, hourKey }) {
  const lit = night || hourKey === 'dusk';
  const walls = [
    { kind: 'lighthouse', id: 'lighthouse', label: 'the lighthouse', x: 14, y: GROUND.houseFoot - 300, w: 84, h: 300, color: rng.pick([PAINT.red, PAINT.navy, PAINT.teal]), bands: rng.int(3, 4), lit },
    hang.signOn(rng.pick(houses), rng.pick(['POINT LIGHT', 'KEEP OFF ROCKS', 'PILOTS']), rng),
    ...houses.flatMap((h) => hang.potsOn(h, rng)),
  ];
  const walk = walkRow(rng, [
    { kind: 'lantern', id: 'lamp1', label: 'the near lamp', w: 42, h: 92, y: 228, lit: lit || rng.next() < 0.5, color: PAINT.navy },
    { kind: 'lantern', id: 'lamp2', label: 'the far lamp', w: 42, h: 92, y: 228, lit: lit || rng.next() < 0.5, color: PAINT.brick },
    { kind: 'bell', id: 'bell', label: 'the fog bell', w: 40, h: 52 },
    { kind: 'person', id: 'keeper', label: 'the lighthouse keeper', w: 30, h: 54, shirt: rng.pick([PAINT.navy, PAINT.teal]), hat: '#e9cf8a' },
    { kind: 'crabPot', id: 'pot1', label: 'the bottom crab pot', w: 34, h: 28, color: rng.pick([PAINT.amber, PAINT.coral]) },
    { kind: 'ropeCoil', id: 'rope', label: 'the rope coil', w: 36, h: 24 },
  ]);
  const mud = mudLanes(rng,
    [
      { kind: 'boat', id: 'pilot', label: 'the pilot boat', w: rng.int(150, 172), h: 60, hull: rng.pick([PAINT.red, PAINT.navy]), stripe: PAINT.white, cabin: PAINT.cream, eye: true },
      { kind: 'boat', id: 'yawl', label: 'the yawl', w: rng.int(120, 136), h: 88, hull: rng.pick([PAINT.teal, PAINT.chestnut]), stripe: PAINT.cream, sail: rng.pick([PAINT.cream, PAINT.coral]), eye: false },
      postWithBuoy(rng),
    ],
    mudSmalls(rng, 3));
  return { walls, walk, mud: withPostBuoys(mud) };
}

dressLighthousePoint.plan = { count: () => 3, reserve: 108 };
