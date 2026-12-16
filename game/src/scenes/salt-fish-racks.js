// Set 3 — the Salt-Fish Racks on a spring tide in the late sun: 12 changes; resized and counted join.
import { shoreBackdrop, cloudsAndGulls } from './shore-backdrop.js';

const palette = {
  skyTop: '#f5a25e', skyBottom: '#fde6b8', sun: '#fff1c2', sunGlow: 'rgba(255,214,140,0.85)', sunX: 404, sunY: 96, sunSize: 84,
  hillFar: '#c59a7d', hillNear: '#9a8a6a', seaFar: '#3a8fb0', seaNear: '#6cb9c8',
  mudTop: '#b98b5f', mudBottom: '#97704b', puddle: '#f3c79a', cloud: '#ffe1cf',
};

function build() {
  return [
    ...shoreBackdrop(palette, 303),
    ...cloudsAndGulls(palette, { clouds: [[28, 58, 118], [214, 34, 108], [500, 30, 88]], gulls: [[118, 92], [196, 64], [540, 110]], farBoats: [[92, 210], [300, 214]] }),
    { kind: 'stiltHouse', id: 'h1', x: 12, y: 118, w: 130, h: 282, wall: '#8fc7c0', roof: '#5a6f8c', shutter: '#e06b4a', door: '#c0504d', windows: 2 },
    { kind: 'stiltHouse', id: 'hut', x: 290, y: 176, w: 100, h: 224, wall: '#f2c46d', roof: '#7a5a3a', shutter: '#2f7fb0', door: '#5a3a2a', windows: 1, doorLeft: true },
    { kind: 'stiltHouse', id: 'h2', x: 440, y: 104, w: 150, h: 296, wall: '#f4ece0', roof: '#c4553a', shutter: '#2f8a8a', door: '#3d6f9e', windows: 3 },
    { kind: 'cat', id: 'cat', x: 316, y: 166, w: 26, h: 20, color: '#4a4a52' },
    { kind: 'bunting', x: 140, y: 130, w: 300, h: 30, colors: ['#e0533d', '#f6d35b', '#3d7fc0', '#3f9a54'], count: 13 },
    { kind: 'flowerPot', x: 28, y: 222, w: 22, h: 18, color: '#f6d35b' },
    { kind: 'boardwalk', x: 0, y: 318, w: 600, h: 40, color: '#c99a62' },
    { kind: 'dryingRack', id: 'rackHigh', x: 150, y: 232, w: 130, h: 86, n: 6 },
    { kind: 'crate', id: 'crate', x: 70, y: 288, w: 56, h: 32, n: 4 },
    { kind: 'person', id: 'carrier', x: 400, y: 264, w: 30, h: 54, shirt: '#e08a3c', hat: '#e9cf8a', carry: '#c9a15c' },
    { kind: 'sack', x: 512, y: 288, w: 32, h: 30, text: 'SALT' },
    { kind: 'sack', x: 548, y: 292, w: 30, h: 26, text: 'SALT' },
    { kind: 'ladder', x: 268, y: 335, w: 22, h: 70 },
    { kind: 'mooringPost', x: 470, y: 352, w: 18, h: 128 },
    { kind: 'buoy', x: 467, y: 378, w: 24, h: 24, color: '#f6d35b' },
    { kind: 'dryingRack', id: 'rackLow', x: 300, y: 392, w: 140, h: 84, n: 5 },
    { kind: 'basket', x: 226, y: 408, w: 34, h: 26, fill: '#a9c4d6' },
    { kind: 'boat', id: 'boat', x: 25, y: 420, w: 160, h: 60, hull: '#c0504d', stripe: '#f6d35b', eye: true },
    { kind: 'bucket', id: 'bucket', x: 205, y: 455, w: 22, h: 24, color: '#3d7fc0' },
    { kind: 'crab', id: 'crab', x: 520, y: 445, w: 28, h: 18, color: '#e0533d' },
    { kind: 'starfish', id: 'star', x: 470, y: 474, w: 22, h: 22 },
  ];
}

const differences = [
  { id: 's-rack-high', kind: 'counted', target: 'rackHigh', set: { n: 5 }, text: 'one fish fewer on the high rack', hit: { x: 215, y: 258, r: 40 } },
  { id: 's-rack-low', kind: 'counted', target: 'rackLow', set: { n: 6 }, text: 'an extra fish hangs on the mud rack', hit: { x: 370, y: 418, r: 40 } },
  { id: 's-sun', kind: 'resized', target: 'sun', scale: 1.18, text: 'the sun swelled' },
  { id: 's-bucket', kind: 'resized', target: 'bucket', scale: 1.4, text: 'the blue bucket grew' },
  { id: 's-cat', kind: 'moved', target: 'cat', dx: 36, dy: 10, text: 'the cat walked down the roof' },
  { id: 's-boat', kind: 'flipped', target: 'boat', text: 'the red boat turned around' },
  { id: 's-roof', kind: 'recoloured', target: 'h2', set: { roof: '#5a6f8c' }, text: 'the big house got a slate roof', hit: { x: 515, y: 140, r: 40 } },
  { id: 's-kite', kind: 'added', add: { kind: 'kite', x: 246, y: 40, w: 26, h: 46, color: '#3f9a54', tail: '#ffffff' }, text: 'a green kite rose over the hut' },
  { id: 's-star', kind: 'removed', target: 'star', text: 'the starfish was taken' },
  { id: 's-hat', kind: 'recoloured', target: 'carrier', set: { hat: '#c0504d' }, text: "the carrier's hat turned red", hit: { x: 415, y: 271, r: 22 } },
  { id: 's-crate', kind: 'counted', target: 'crate', set: { n: 3 }, text: 'one fish fewer in the crate', hit: { x: 98, y: 300, r: 30 } },
  { id: 's-crab', kind: 'moved', target: 'crab', dx: -42, dy: 0, text: 'the crab scuttled left' },
];

export const SALT_FISH_RACKS = { id: 'salt-racks', palette, build, differences };
