// The small things every ebb leaves on the mud — crabs, buckets, buoys, starfish, an anchor — and the
// mooring post with its buoy, shared by all four coasts.
import { PAINT, shuffle } from './coast-kit.js';

const SMALLS = [
  (rng, i) => ({ kind: 'crab', id: `crab${i}`, label: 'a red crab', w: 28, h: 18, color: PAINT.red }),
  (rng, i) => ({ kind: 'crab', id: `crabB${i}`, label: 'an orange crab', w: 26, h: 17, color: PAINT.orange }),
  (rng, i) => {
    const yellow = rng.next() < 0.5;
    return { kind: 'bucket', id: `bucket${i}`, label: yellow ? 'the yellow bucket' : 'the blue bucket', w: 22, h: 24, color: yellow ? PAINT.yellow : PAINT.blue };
  },
  (rng, i) => ({ kind: 'starfish', id: `star${i}`, label: 'a starfish', w: 22, h: 22 }),
  (rng, i) => ({ kind: 'buoy', id: `buoy${i}`, label: 'a buoy on the mud', w: 24, h: 24, color: rng.pick([PAINT.red, PAINT.amber, PAINT.white]) }),
  (rng, i) => ({ kind: 'anchor', id: `anchor${i}`, label: 'the anchor', w: 32, h: 38 }),
];

export function mudSmalls(rng, count) {
  return shuffle(SMALLS, rng).slice(0, count).map((make, i) => make(rng, i + 1));
}

// A post driven into the mud; once the lanes are packed, withPostBuoys ties a buoy near its top.
export function postWithBuoy(rng) {
  return { kind: 'mooringPost', id: 'post', label: 'the mooring post', w: 18, h: 128, y: 352, buoyColor: rng.pick([PAINT.red, PAINT.amber]) };
}

export function withPostBuoys(props) {
  return props.flatMap((p) => (p.kind === 'mooringPost' && p.buoyColor
    ? [p, { kind: 'buoy', id: `${p.id}Buoy`, label: 'the buoy on the post', x: p.x - 4, y: 376, w: 26, h: 26, color: p.buoyColor, onPost: true }]
    : [p]));
}
