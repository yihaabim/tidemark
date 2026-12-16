// Composes the left-hand picture of any tide: the shore for its hour, the coast's own town climbing the
// far hill (props/hill-town.js), a row of houses built the coast's own way (coast-styles.js), then the
// coast's own dressing on the walls, the quay and the mud. Seeded by the tide, so a tide is the same
// picture every time it is played.
import { createRng } from '../rng.js';
import { HOUR_PALETTES } from '../hour-palettes.js';
import { shoreBackdrop } from '../scenes/shore-backdrop.js';
import { PAINT, PALETTES, colourName } from '../colour-names.js';
import { houseParts } from '../props/stilt-village.js';
import { shade } from '../props/shapes.js';
import { COAST_STYLES, styleHouses } from './coast-styles.js';
import { shuffle } from './row-packer.js';
import { GROUND } from './coast-kit.js';
import { dressStiltMarket } from './stilt-market-coast.js';
import { dressBoatyard } from './boatyard-coast.js';
import { dressSaltRacks } from './salt-racks-coast.js';
import { dressLanternPier } from './lantern-pier-coast.js';
import { dressOysterBeds } from './oyster-beds-coast.js';
import { dressFerrySlip } from './ferry-slip-coast.js';
import { dressSmokehouseRow } from './smokehouse-row-coast.js';
import { dressLighthousePoint } from './lighthouse-point-coast.js';

const DRESSERS = {
  'stilt-market': dressStiltMarket,
  boatyard: dressBoatyard,
  'salt-racks': dressSaltRacks,
  'lantern-pier': dressLanternPier,
  'oyster-beds': dressOysterBeds,
  'ferry-slip': dressFerrySlip,
  'smokehouse-row': dressSmokehouseRow,
  'lighthouse-point': dressLighthousePoint,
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
  const reserve = opts.reserve ?? 0;
  const scale = (600 - reserve - gaps.reduce((a, b) => a + b, 0)) / widths.reduce((a, b) => a + b, 0);
  widths = widths.map((w) => Math.round(Math.min(240, Math.max(96, w * scale))));
  const walls = pickDistinct('wall', rng, count);
  const roofs = pickDistinct('roof', rng, count);
  const trims = pickDistinct('trim', rng, count);
  const doors = pickDistinct('trim', rng, count);
  const houses = [];
  const firstNumber = rng.int(2, 30);
  let x = reserve + gaps[0];
  widths.forEach((w, i) => {
    const h = i === opts.wideAt ? rng.int(290, 304) : rng.int(236, 306);
    const house = {
      kind: 'stiltHouse', id: `house${i + 1}`, label: `the ${colourName(walls[i])} house`,
      x: Math.round(x), y: GROUND.houseFoot - h, w, h, wall: walls[i], roof: roofs[i], shutter: trims[i],
      door: doors[i] === trims[i] ? PAINT.brown : doors[i], windows: Math.min(3, Math.max(1, Math.floor((w - 40) / 40))),
      doorLeft: rng.next() < 0.5, bodyShare: i === opts.wideAt ? 0.6 : 0.55,
    };
    if (opts.dark) house.dark = houseParts(house).windows.map((_, k) => k).filter(() => rng.next() < opts.dark);
    house.number = (houses[i - 1]?.number ?? firstNumber - 1) + rng.int(1, 3);
    house.chimney = rng.next() < 0.65;
    house.smoke = house.chimney && rng.next() < (opts.smoke ?? 0.3);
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
  const houses = houseRow(rng, { wideAt: plan.wideAt?.(rng), dark: night ? 0.4 : null, count: plan.count?.(rng), reserve: plan.reserve, smoke: plan.smoke });
  styleHouses(houses, tide.coast.id);
  const look = COAST_STYLES[tide.coast.id];
  const dressing = dress(rng, houses, { palette, night, hourKey: tide.hourKey });
  // Working boats carry a registration number on the bow.
  for (const p of dressing.mud ?? []) if (p.kind === 'boat' && p.w >= 100 && !p.sail) p.number ??= rng.int(11, 98);
  const walls = dressing.walls ?? [];
  const backdrop = shoreBackdrop(palette, tide.seed);
  const seaAt = backdrop.findIndex((p) => p.kind === 'sea');
  backdrop.find((p) => p.kind === 'mudflat').ground = look.ground;
  backdrop.splice(seaAt + 1, 0, { kind: 'skyline', coast: tide.coast.id, x: 0, y: 0, w: 600, h: 201, color: shade(palette.hillFar, -0.18) });
  // The town across the bay climbs the far hill behind the sea; stars come out after dusk.
  const lit = { night: 0.6, dusk: 0.45, lateSun: 0.12 }[tide.hourKey] ?? 0;
  const sun = { x: palette.sunX, y: palette.sunY, w: palette.sunSize, h: palette.sunSize };
  backdrop.splice(seaAt, 0, { kind: 'hillTown', coast: tide.coast.id, seed: tide.seed ^ 0x7a11, x: 0, y: 0, w: 600, h: 200, haze: palette.hillFar, ground: palette.hillNear, lit, sun });
  if (night) backdrop.splice(1, 0, { kind: 'stars', seed: tide.seed ^ 0x57a5, count: tide.hourKey === 'night' ? 70 : 34, x: 0, y: 0, w: 600, h: 150 });
  return [
    ...backdrop,
    ...skyLayer(rng, palette, tide.hourKey === 'night'),
    ...(dressing.sky ?? []),
    ...houses,
    ...walls.filter((p) => p.kind !== 'sign'),
    { kind: 'boardwalk', style: look.walk, x: 0, y: GROUND.walkTop, w: 600, h: 40, color: rng.pick(['#c99a62', '#b98d5a', '#c4955c']) },
    ...(dressing.walk ?? []),
    // Signs hang in front of the nets and racks on the boardwalk, so no walk item hides their lettering.
    ...walls.filter((p) => p.kind === 'sign'),
    { kind: 'ladder', x: rng.int(40, 540), y: 335, w: 22, h: 70 },
    ...(dressing.mud ?? []),
  ];
}
