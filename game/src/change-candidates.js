// Every change a tide could hide in its village: for each prop, the kinds of change it can take, the
// new value, where a click finds it and the line the found log says. The planner picks from this list.
import { PAINT, PALETTES, colourName } from './colour-names.js';
import { houseParts } from './props/stilt-village.js';
import { propCentre } from './props/paint-prop.js';

const colours = (family, not) => PALETTES[family].map((n) => PAINT[n]).filter((hex) => hex !== not);
const centre = (p) => propCentre(p);
const at = (x, y, r) => ({ x: Math.round(x), y: Math.round(y), r: Math.round(Math.max(18, Math.min(44, r))) });
const aOr = (word) => (/^[aeiou]/i.test(word) ? `an ${word}` : `a ${word}`);
// A reworded sign changes as little as a sign painter's slip: its last noun gains or loses its plural
// (or, with no noun to turn, it gains an exclamation mark).
function plural(w) {
  if (/IES$/.test(w)) return `${w.slice(0, -3)}Y`;
  if (/(SH|CH)ES$/.test(w)) return w.slice(0, -2);
  if (/S$/.test(w)) return w.slice(0, -1);
  if (/[^AEIOU]Y$/.test(w)) return `${w.slice(0, -1)}IES`;
  if (/(SH|CH)$/.test(w)) return `${w}ES`;
  return `${w}S`;
}

function oneWordTurned(text, rng) {
  const words = text.split(' ');
  const nouns = words.map((w, i) => (/^[A-Z]{3,}$/.test(w) && !/(ED|LY)$/.test(w) && w !== 'OFF' ? i : -1)).filter((i) => i >= 0);
  rng.int(0, 1);
  if (!nouns.length) return `${text}!`;
  const i = nouns[nouns.length - 1];
  words[i] = plural(words[i]);
  return words.join(' ');
}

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
  out.push(recolour(p, 'roof', 'roof', rng, (c) => `${p.label} got ${aOr(c)} roof`, at(p.x + p.w / 2, p.y + parts.roofH * 0.6, p.w * 0.3)));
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
  if (p.number) {
    const next = p.number + rng.pick([1, 2, 3, 5, 10]);
    out.push({ kind: 'numbered', target: p.id, set: { number: next }, text: `${p.label}'s number changed from ${p.number} to ${next}`, hit: at(p.x + door.x + door.w / 2, p.y + door.y - 9, 20) });
  }
  if (p.chimney) {
    const chimney = at(p.x + p.w * 0.7 + 6, p.y + parts.roofH * 0.3, 22);
    if (!p.smoke) out.push({ kind: 'extra', target: p.id, set: { smoke: true }, text: `smoke rose from ${p.label}'s chimney`, hit: at(p.x + p.w * 0.7 + 13, p.y + parts.roofH * 0.12 - 18, 24) });
    out.push({ kind: 'missing', target: p.id, set: { chimney: false, smoke: false }, text: `${p.label} lost its chimney`, hit: chimney });
  }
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
    { kind: 'raised', target: p.id, set: { rolled: true }, text: `${p.label}'s awning was rolled up`, hit: awning },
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
    ...boatParts(p, rng),
  ];
}

// The boat's fittings: its bow number, a pennant, the cabin and the sails.
function boatParts(p, rng) {
  const deck = p.h * (p.sail ? 0.55 : 0.3);
  const fx = (u) => (p.flip ? p.x + p.w * (1 - u) : p.x + p.w * u);
  const out = [];
  if (p.number) {
    const next = p.number + rng.pick([1, 3, 7, 11]);
    out.push({ kind: 'numbered', target: p.id, set: { number: next }, text: `${p.label}'s bow number changed from ${p.number} to ${next}`, hit: at(fx(0.6) + (p.flip ? -12 : 12), p.y + deck + 7, 22) });
  }
  if (!p.pennant) {
    const px = p.sail ? fx(0.45) : fx(0.12);
    const py = p.sail ? p.y + 5 : p.y + deck - p.h * 0.32 + 5;
    out.push({ kind: 'extra', target: p.id, set: { pennant: rng.pick([PAINT.red, PAINT.yellow, PAINT.blue]) }, text: `a pennant now flies from ${p.label}`, hit: at(px + (p.flip ? -8 : 8), py, 22) });
  }
  if (p.cabin) out.push({ kind: 'missing', target: p.id, set: { cabin: null }, text: `${p.label} lost its wheelhouse`, hit: at(fx(0.62), p.y + deck - p.h * 0.1, 24) });
  if (p.sail) out.push({ kind: 'raised', target: p.id, set: { sailDown: !p.sailDown }, text: `${p.label} ${p.sailDown ? 'raised' : 'lowered'} its sails`, hit: at(fx(0.5), p.y + deck * 0.5, 34) });
  return out;
}

function person(p, rng) {
  const dx = rng.pick([-34, 34]);
  return [
    recolour(p, 'shirt', 'bright', rng, (c) => `${p.label} changed into ${aOr(c)} shirt`),
    { kind: 'flipped', target: p.id, text: `${p.label} turned to face the other way` },
    { kind: 'moved', target: p.id, dx, dy: 0, text: `${p.label} stepped to the ${side(dx)}` },
    { kind: 'removed', target: p.id, text: `${p.label} went home` },
    p.hat
      ? { kind: 'missing', target: p.id, set: { hat: null }, text: `${p.label}'s hat is gone`, hit: at(p.x + p.w / 2, p.y + p.h * 0.14, 20) }
      : { kind: 'extra', target: p.id, set: { hat: '#e9cf8a' }, text: `${p.label} put on a straw hat`, hit: at(p.x + p.w / 2, p.y + p.h * 0.14, 20) },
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
    ...(p.onPost ? [{ kind: 'raised', target: p.id, set: { y: p.y - 30 }, text: `${p.label} was hauled higher`, hit: at(p.x + p.w / 2, p.y + p.h / 2 - 15, 30) }] : []),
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
    { kind: 'raised', target: p.id, set: { half: true }, text: `${p.label} was lowered to half-mast`, hit: at(p.x + p.w / 2, p.y + p.h * 0.4, 30) },
    recolour(p, 'color', 'bright', rng, (c) => `${p.label} turned ${c}`, at(p.x + p.w / 2, p.y + p.h * 0.18, 24)),
    { kind: 'flipped', target: p.id, text: `${p.label} now flies the other way`, hit: at(p.x + p.w / 2, p.y + p.h * 0.2, 26) },
  ],
  sign: (p, rng) => [
    (() => {
      const text = oneWordTurned(p.text, rng);
      return { kind: 'reworded', target: p.id, set: { text }, text: `${p.label} now reads ${text}` };
    })(),
    recolour(p, 'color', 'bright', rng, (c) => `${p.label} got ${aOr(c)} board`),
    { kind: 'tilted', target: p.id, set: { tilt: rng.pick([-0.13, 0.13]) }, text: `${p.label} hangs crooked` },
  ],
  sack: (p, rng) => {
    const text = oneWordTurned(p.text, rng);
    return [{ kind: 'reworded', target: p.id, set: { text }, text: `${p.label} is now stamped ${text}` }];
  },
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
    recolour(p, 'color', 'trim', rng, (c) => `${p.label} got ${aOr(c)} frame`, at(p.x + p.w * 0.85, p.y + p.h * 0.44, 24)),
    { kind: 'tilted', target: p.id, set: { tilt: rng.pick([-0.12, 0.12]) }, text: `${p.label} leans over`, hit: at(p.x + p.w / 2, p.y + p.h * 0.45, 34) },
  ],
  lighthouse: (p, rng) => [
    { kind: 'lit', target: p.id, set: { lit: p.lit === false }, text: `${p.label} ${p.lit === false ? 'lit its lamp' : 'went dark'}`, hit: at(p.x + p.w / 2, p.y + p.h * 0.15, 26) },
    recolour(p, 'color', 'bright', rng, (c) => `${p.label}'s bands were painted ${c}`, at(p.x + p.w / 2, p.y + p.h * 0.6, 34)),
    { kind: 'counted', target: p.id, set: { bands: (p.bands ?? 3) === 3 ? 4 : 3 }, text: `${p.label} has a different number of bands`, hit: at(p.x + p.w / 2, p.y + p.h * 0.6, 34) },
  ],
  oysterTrestle: (p, rng) => [
    { kind: 'counted', target: p.id, set: { bags: (p.bags ?? 3) + ((p.bags ?? 3) > 2 ? -1 : 1) }, text: `${p.label} holds a different number of oyster bags`, hit: at(p.x + p.w / 2, p.y + p.h * 0.2, 34) },
    recolour(p, 'color', 'hull', rng, (c) => `the bags on ${p.label} turned ${c}`, at(p.x + p.w / 2, p.y + p.h * 0.2, 34)),
    { kind: 'removed', target: p.id, text: `${p.label} was carried off` },
  ],
  wheelbarrow: (p, rng) => {
    const dx = rng.pick([-34, 34]);
    return [
      recolour(p, 'color', 'bright', rng, (c) => `${p.label} was painted ${c}`),
      ...(p.load ? [{ kind: 'missing', target: p.id, set: { load: null }, text: `${p.label} was emptied` }] : []),
      { kind: 'moved', target: p.id, dx, dy: 0, text: `${p.label} was pushed ${side(dx)}` },
    ];
  },
  crabPot: (p, rng) => [
    recolour(p, 'color', 'bright', rng, (c) => `${p.label} was painted ${c}`),
    { kind: 'removed', target: p.id, text: `${p.label} was taken out to sea` },
    { kind: 'resized', target: p.id, scale: 1.3, text: `${p.label} got bigger` },
  ],
  bollard: (p, rng) => [
    recolour(p, 'color', 'hull', rng, (c) => `${p.label} was painted ${c}`),
    ...(p.rope ? [{ kind: 'missing', target: p.id, set: { rope: false }, text: `the rope came off ${p.label}` }] : [{ kind: 'extra', target: p.id, set: { rope: true }, text: `a rope was tied to ${p.label}` }]),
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

// Small things on the same ground that can trade places with each other.
const TRADERS = new Set(['crab', 'bucket', 'starfish', 'buoy', 'anchor', 'barrel', 'basket', 'crate', 'sack', 'ropeCoil', 'crabPot', 'wheelbarrow', 'flowerPot']);

function placeTrades(props) {
  const group = props.filter((p) => TRADERS.has(p.kind) && p.id && p.label && !p.onPost);
  const out = [];
  for (let i = 0; i < group.length; i++) {
    for (let j = i + 1; j < group.length; j++) {
      const [a, b] = [group[i], group[j]];
      const sameGround = Math.abs(a.y + a.h - (b.y + b.h)) < 26;
      const apart = Math.abs(a.x + a.w / 2 - (b.x + b.w / 2));
      const alike = a.kind === b.kind && JSON.stringify(a.color) === JSON.stringify(b.color);
      if (!sameGround || alike || apart < 70 || apart > 300) continue;
      out.push({ kind: 'relocated', targets: [a.id, b.id], text: `${a.label} and ${b.label} swapped places` });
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
  return [...out, ...swaps(props), ...placeTrades(props)];
}
