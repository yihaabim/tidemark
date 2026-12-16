// Every change a tide could hide in its village: for each prop, the kinds of change it can take, the
// new value, where a click finds it and the line the found log says. The planner picks from this list.
import { PAINT, PALETTES, colourName } from './colour-names.js';
import { houseParts } from './props/stilt-village.js';
import { propCentre } from './props/paint-prop.js';

const colours = (family, not) => PALETTES[family].map((n) => PAINT[n]).filter((hex) => hex !== not);
const centre = (p) => propCentre(p);
const at = (x, y, r) => ({ x: Math.round(x), y: Math.round(y), r: Math.round(Math.max(18, Math.min(44, r))) });
const side = (dx) => (dx < 0 ? 'left' : 'right');

function recolour(p, key, family, rng, text, hit) {
  const hex = rng.pick(colours(family, p[key]));
  return { kind: 'recoloured', target: p.id, set: { [key]: hex }, text: text(colourName(hex)), hit };
}

function house(p, rng) {
  const parts = houseParts(p);
  const out = [];
  const door = parts.door;
  const doorHit = at(p.x + door.x + door.w / 2, p.y + door.y + door.h / 2, Math.max(door.w, door.h) * 0.6);
  const winHit = (w) => at(p.x + w.x + 13, p.y + w.y + 11, 22);
  const midWin = parts.windows[Math.floor(parts.windows.length / 2)];
  out.push(recolour(p, 'door', 'trim', rng, (c) => `${p.label}'s door was painted ${c}`, doorHit));
  out.push(recolour(p, 'roof', 'roof', rng, (c) => `${p.label} got a ${c} roof`, at(p.x + p.w / 2, p.y + parts.roofH * 0.6, p.w * 0.3)));
  if (midWin) out.push(recolour(p, 'shutter', 'trim', rng, (c) => `the shutters on ${p.label} turned ${c}`, at(p.x + midWin.x + 13, p.y + midWin.y + 11, 34)));
  if (parts.windows.length >= 2) {
    const last = parts.windows[parts.windows.length - 1];
    out.push({ kind: 'counted', target: p.id, set: { windows: parts.windows.length - 1 }, text: `${p.label} lost a window`, hit: winHit(last) });
  }
  const dark = p.dark ?? [];
  parts.windows.forEach((w, i) => {
    const isDark = dark.includes(i);
    out.push({ kind: 'lit', target: p.id, set: { dark: isDark ? dark.filter((k) => k !== i) : [...dark, i] }, text: `a window of ${p.label} ${isDark ? 'lit up' : 'went dark'}`, hit: winHit(w) });
  });
  if (!p.doorOpen) out.push({ kind: 'opened', target: p.id, set: { doorOpen: true }, text: `${p.label}'s door was left open`, hit: doorHit });
  return out;
}

function stall(p, rng) {
  const awning = at(p.x + p.w / 2, p.y + p.h * 0.18, 40);
  const counter = at(p.x + p.w / 2, p.y + p.h * 0.66, 36);
  const fish = p.fish ?? 5;
  return [
    { kind: 'recoloured', target: p.id, set: { stripes: [rng.pick(colours('bright', p.stripes[0])), p.stripes[1]] }, text: `${p.label}'s awning changed colour`, hit: awning },
    { kind: 'counted', target: p.id, set: { fish: fish + (fish > 4 ? -1 : 1) }, text: fish > 4 ? `one fish fewer on ${p.label}` : `an extra fish on ${p.label}`, hit: counter },
    { kind: 'patterned', target: p.id, set: { stripeCount: (p.stripeCount ?? 7) === 7 ? 5 : 7 }, text: `${p.label}'s awning got wider stripes`, hit: awning },
  ];
}

function boat(p, rng) {
  const c = centre(p);
  return [
    recolour(p, 'hull', 'hull', rng, (col) => `${p.label}'s hull was painted ${col}`),
    { kind: 'flipped', target: p.id, text: `${p.label} turned around` },
    { kind: 'patterned', target: p.id, set: { twinStripe: !p.twinStripe }, text: `${p.label} got a second stripe`, hit: at(c.x, p.y + p.h * 0.75, 40) },
    { kind: 'resized', target: p.id, scale: 0.84, text: `${p.label} shrank` },
    { kind: 'moved', target: p.id, dx: rng.pick([-34, 34]), dy: 0, text: `${p.label} slid ${rng.next() < 0.5 ? 'along the mud' : 'over'}` },
  ];
}

function person(p, rng) {
  const dx = rng.pick([-34, 34]);
  return [
    recolour(p, 'shirt', 'bright', rng, (c) => `${p.label} changed into a ${c} shirt`),
    { kind: 'flipped', target: p.id, text: `${p.label} turned to face the other way` },
    { kind: 'moved', target: p.id, dx, dy: 0, text: `${p.label} stepped to the ${side(dx)}` },
    { kind: 'removed', target: p.id, text: `${p.label} went home` },
  ];
}

const simple = {
  cat: (p, rng) => {
    const dx = rng.pick([-30, 30]);
    return [
      { kind: 'flipped', target: p.id, text: `${p.label} turned around` },
      { kind: 'moved', target: p.id, dx, dy: 0, text: `${p.label} padded to the ${side(dx)}` },
      { kind: 'removed', target: p.id, text: `${p.label} slipped away` },
    ];
  },
  crab: (p, rng) => {
    const dx = rng.pick([-36, 36]);
    return [
      { kind: 'removed', target: p.id, text: `${p.label} left the mud` },
      { kind: 'moved', target: p.id, dx, dy: 0, text: `${p.label} scuttled ${side(dx)}` },
      recolour(p, 'color', 'bright', rng, (c) => `${p.label} turned ${c}`),
    ];
  },
  bucket: (p, rng) => [
    { kind: 'removed', target: p.id, text: `${p.label} was taken away` },
    { kind: 'resized', target: p.id, scale: 1.4, text: `${p.label} grew` },
    recolour(p, 'color', 'bright', rng, (c) => `${p.label} was painted ${c}`),
  ],
  buoy: (p, rng) => [
    recolour(p, 'color', 'bright', rng, (c) => `${p.label} turned ${c}`),
    { kind: 'removed', target: p.id, text: `${p.label} came loose and floated off` },
    { kind: 'resized', target: p.id, scale: 1.35, text: `${p.label} swelled` },
  ],
  starfish: (p) => [{ kind: 'removed', target: p.id, text: `${p.label} crept away` }],
  anchor: (p, rng) => {
    const dx = rng.pick([-30, 30]);
    return [{ kind: 'moved', target: p.id, dx, dy: 0, text: `${p.label} was dragged ${side(dx)}` }, { kind: 'removed', target: p.id, text: `${p.label} was hauled up` }];
  },
  barrel: (p) => [{ kind: 'removed', target: p.id, text: `${p.label} rolled away` }, { kind: 'resized', target: p.id, scale: 1.25, text: `${p.label} got bigger` }],
  basket: (p) => [{ kind: 'removed', target: p.id, text: `${p.label} was carried off` }, { kind: 'resized', target: p.id, scale: 1.35, text: `${p.label} grew` }],
  ropeCoil: (p) => [{ kind: 'removed', target: p.id, text: `${p.label} vanished` }],
  flowerPot: (p, rng) => [
    { kind: 'removed', target: p.id, text: `${p.label} left the sill` },
    recolour(p, 'color', 'bright', rng, (c) => `${p.label} now has ${c} flowers`),
  ],
  gull: (p) => [{ kind: 'removed', target: p.id, text: `${p.label} flew off` }],
  sailboatFar: (p) => [{ kind: 'removed', target: p.id, text: `${p.label} sailed out of sight` }],
  cloud: (p, rng) => {
    const dx = rng.pick([-40, 40]);
    return [{ kind: 'moved', target: p.id, dx, dy: 0, text: `${p.label} drifted ${side(dx)}` }, { kind: 'resized', target: p.id, scale: 0.75, text: `${p.label} shrank` }];
  },
  sun: (p) => [{ kind: 'resized', target: p.id, scale: 1.2, text: `${p.label} swelled` }],
  kite: (p, rng) => {
    const dx = rng.pick([-60, 60]);
    return [{ kind: 'moved', target: p.id, dx, dy: 4, text: `${p.label} drifted ${side(dx)}` }, recolour(p, 'color', 'bright', rng, (c) => `${p.label} turned ${c}`)];
  },
  flagpole: (p, rng) => [
    recolour(p, 'color', 'bright', rng, (c) => `${p.label} turned ${c}`, at(p.x + p.w / 2, p.y + p.h * 0.18, 24)),
    { kind: 'flipped', target: p.id, text: `${p.label} now flies the other way`, hit: at(p.x + p.w / 2, p.y + p.h * 0.2, 26) },
  ],
  sign: (p, rng) => [
    { kind: 'reworded', target: p.id, set: { text: rng.pick(['FRESH CRAB', 'FISH & SALT', 'OPEN LATE', 'TIDE INN', 'NETS MENDED'].filter((t) => t !== p.text)) }, text: `${p.label} was repainted with new words` },
    recolour(p, 'color', 'bright', rng, (c) => `${p.label} got a ${c} board`),
  ],
  sack: (p, rng) => [{ kind: 'reworded', target: p.id, set: { text: rng.pick(['SALT', 'SEA SALT', 'FISH', 'ROPE'].filter((t) => t !== p.text)) }, text: `${p.label} has a new word stamped on it` }],
  crate: (p) => [{ kind: 'counted', target: p.id, set: { n: (p.n ?? 4) + ((p.n ?? 4) > 3 ? -1 : 1) }, text: `${p.label} holds a different number of fish` }],
  dryingRack: (p) => [{ kind: 'counted', target: p.id, set: { n: (p.n ?? 5) + ((p.n ?? 5) > 5 ? -1 : 1) }, text: `${p.label} has a different number of fish hanging`, hit: at(p.x + p.w / 2, p.y + p.h * 0.3, 40) }],
  net: (p) => [{ kind: 'counted', target: p.id, set: { floats: (p.floats ?? 4) + ((p.floats ?? 4) > 3 ? -1 : 1) }, text: `${p.label} has a different number of floats`, hit: at(p.x + p.w / 2, p.y + p.h * 0.86, 36) }],
  laundry: (p, rng) => {
    const i = rng.int(0, p.items.length - 1);
    const items = [...p.items];
    items[i] = rng.pick(colours('bright', items[i]));
    const x = p.x + (p.w * (i + 0.7)) / (p.items.length + 0.4);
    return [
      { kind: 'recoloured', target: p.id, set: { items }, text: `a shirt on ${p.label} changed colour`, hit: at(x, p.y + 20, 22) },
      { kind: 'counted', target: p.id, set: { items: p.items.slice(0, -1) }, text: `one shirt fewer on ${p.label}`, hit: at(p.x + p.w * 0.8, p.y + 20, 30) },
    ];
  },
  lantern: (p, rng) => [
    { kind: 'lit', target: p.id, set: { lit: p.lit === false }, text: `${p.label} ${p.lit === false ? 'was lit' : 'went out'}`, hit: at(p.x + p.w * 0.85, p.y + p.h * 0.44, 24) },
    recolour(p, 'color', 'trim', rng, (c) => `${p.label} got a ${c} frame`, at(p.x + p.w * 0.85, p.y + p.h * 0.44, 24)),
  ],
  bell: (p) => [{ kind: 'removed', target: p.id, text: `${p.label} was taken down` }],
};

// Pairs of the same kind that can trade one property: the swap is a change of its own kind.
const SWAP_KEYS = { person: 'shirt', boat: 'hull', crab: 'color', stall: 'stripes', bucket: 'color' };

function swaps(props) {
  const out = [];
  for (const [kind, key] of Object.entries(SWAP_KEYS)) {
    const group = props.filter((p) => p.kind === kind && p.id && JSON.stringify(p[key]) !== undefined);
    for (let i = 0; i < group.length; i++) {
      for (let j = i + 1; j < group.length; j++) {
        const [a, b] = [group[i], group[j]];
        if (JSON.stringify(a[key]) === JSON.stringify(b[key])) continue;
        out.push({ kind: 'swapped', targets: [a.id, b.id], key, text: `${a.label} and ${b.label} swapped colours` });
      }
    }
  }
  return out;
}

export function candidatesFor(props, rng) {
  const out = [];
  for (const p of props) {
    if (!p.id || !p.label) continue;
    if (p.kind === 'stiltHouse') out.push(...house(p, rng));
    else if (p.kind === 'stall') out.push(...stall(p, rng));
    else if (p.kind === 'boat') out.push(...boat(p, rng));
    else if (p.kind === 'person') out.push(...person(p, rng));
    else if (simple[p.kind]) out.push(...simple[p.kind](p, rng));
  }
  return [...out, ...swaps(props)];
}
