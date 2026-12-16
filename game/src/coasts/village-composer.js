// Composes the left-hand picture of any tide: the shore for its hour, a row of stilt houses in unique
// colours, then the coast's own dressing on the walls, the boardwalk and the mud. Seeded by the tide,
// so a tide is the same village every time it is played.
import { createRng } from '../rng.js';
import { HOUR_PALETTES } from '../hour-palettes.js';
import { shoreBackdrop } from '../scenes/shore-backdrop.js';
import { PAINT, PALETTES, colourName } from '../colour-names.js';
import { houseParts } from '../props/stilt-village.js';
import { shuffle } from './row-packer.js';
import { GROUND } from './coast-kit.js';
import { dressStiltMarket } from './stilt-market-coast.js';
import { dressBoatyard } from './boatyard-coast.js';
import { dressSaltRacks } from './salt-racks-coast.js';
import { dressLanternPier } from './lantern-pier-coast.js';

const DRESSERS = {
  'stilt-market': dressStiltMarket,
  boatyard: dressBoatyard,
  'salt-racks': dressSaltRacks,
  'lantern-pier': dressLanternPier,
};

function pickDistinct(family, rng, count) {
  return shuffle(PALETTES[family], rng).slice(0, count).map((n) => PAINT[n]);
}

function skyLayer(rng, palette, night) {
  const props = [];
  const clouds = night ? 1 : rng.int(2, 3);
  const cloudXs = shuffle([20, 160, 300, 440], rng).slice(0, clouds);
  cloudXs.forEach((x, i) => {
    const w = rng.int(90, 135);
    props.push({ kind: 'cloud', id: `cloud${i + 1}`, label: 'a cloud', x: x + rng.int(0, 40), y: rng.int(18, 70), w, h: w * 0.45, color: palette.cloud });
  });
  for (let i = 0; i < rng.int(2, 4); i++) props.push({ kind: 'gull', id: `gull${i + 1}`, label: 'a gull', x: rng.int(30, 560), y: rng.int(40, 110), w: 22, h: 10, color: night ? '#c9cde6' : undefined });
  for (let i = 0; i < rng.int(1, 2); i++) props.push({ kind: 'sailboatFar', id: `farboat${i + 1}`, label: 'a far sail', x: rng.int(60, 520), y: rng.int(204, 212), w: 16, h: 18, color: '#7a5a3a' });
  return props;
}

function houseRow(rng, opts) {
  const count = opts.count ?? rng.int(3, 4);
  let widths = Array.from({ length: count }, (_, i) => (i === opts.wideAt ? rng.range(200, 230) : rng.range(110, 165)));
  const gaps = Array.from({ length: count + 1 }, () => rng.range(8, 20));
  const scale = (600 - gaps.reduce((a, b) => a + b, 0)) / widths.reduce((a, b) => a + b, 0);
  widths = widths.map((w) => Math.round(Math.min(240, Math.max(96, w * scale))));
  const walls = pickDistinct('wall', rng, count);
  const roofs = pickDistinct('roof', rng, count);
  const trims = pickDistinct('trim', rng, count);
  const doors = pickDistinct('trim', rng, count);
  const houses = [];
  let x = gaps[0];
  widths.forEach((w, i) => {
    const h = i === opts.wideAt ? rng.int(290, 304) : rng.int(236, 306);
    const house = {
      kind: 'stiltHouse', id: `house${i + 1}`, label: `the ${colourName(walls[i])} house`,
      x: Math.round(x), y: GROUND.houseFoot - h, w, h, wall: walls[i], roof: roofs[i], shutter: trims[i],
      door: doors[i] === trims[i] ? PAINT.brown : doors[i], windows: Math.min(3, Math.max(1, Math.floor((w - 40) / 40))),
      doorLeft: rng.next() < 0.5, bodyShare: i === opts.wideAt ? 0.6 : 0.55,
    };
    if (opts.dark) house.dark = houseParts(house).windows.map((_, k) => k).filter(() => rng.next() < opts.dark);
    houses.push(house);
    x += w + gaps[i + 1];
  });
  return houses;
}



export function composeVillage(tide) {
  const rng = createRng(tide.seed);
  const palette = HOUR_PALETTES[tide.hourKey];
  const night = tide.hourKey === 'night' || tide.hourKey === 'dusk';
  const dress = DRESSERS[tide.coast.id];
  const plan = dress.plan ?? {};
  const houses = houseRow(rng, { wideAt: plan.wideAt?.(rng), dark: night ? 0.4 : null, count: plan.count?.(rng) });
  const dressing = dress(rng, houses, { palette, night, hourKey: tide.hourKey });
  const walls = dressing.walls ?? [];
  return [
    ...shoreBackdrop(palette, tide.seed),
    ...skyLayer(rng, palette, tide.hourKey === 'night'),
    ...(dressing.sky ?? []),
    ...houses,
    ...walls.filter((p) => p.kind !== 'sign'),
    { kind: 'boardwalk', x: 0, y: GROUND.walkTop, w: 600, h: 40, color: rng.pick(['#c99a62', '#b98d5a', '#c4955c']) },
    ...(dressing.walk ?? []),
    // Signs hang in front of the nets and racks on the boardwalk, so no walk item hides their lettering.
    ...walls.filter((p) => p.kind === 'sign'),
    { kind: 'ladder', x: rng.int(40, 540), y: 335, w: 22, h: 70 },
    ...(dressing.mud ?? []),
  ];
}
