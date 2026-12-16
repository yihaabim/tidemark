// Set 1 — the Stilt Market at morning ebb: 8 changes, all recoloured, removed or added.
import { shoreBackdrop, cloudsAndGulls } from './shore-backdrop.js';

const palette = {
  skyTop: '#76c3ee', skyBottom: '#dff3fb', sun: '#fff3b0', sunGlow: 'rgba(255,246,190,0.85)', sunX: 515, sunY: 24, sunSize: 54,
  hillFar: '#8fb9a8', hillNear: '#6fa287', seaFar: '#2f97c4', seaNear: '#63c0d8',
  mudTop: '#b99470', mudBottom: '#9a7754', puddle: '#9fd3df', cloud: '#ffffff',
};

function build() {
  return [
    ...shoreBackdrop(palette, 101),
    ...cloudsAndGulls(palette, { clouds: [[40, 30, 120], [250, 18, 140], [455, 70, 96]], gulls: [[110, 52], [160, 74], [392, 40]], farBoats: [[300, 206], [540, 210]] }),
    { kind: 'stiltHouse', id: 'h1', x: 12, y: 100, w: 150, h: 300, wall: '#f2c46d', roof: '#c4553a', shutter: '#2f7fb0', door: '#7a4b2a', windows: 2 },
    { kind: 'stiltHouse', id: 'h2', x: 178, y: 132, w: 125, h: 268, wall: '#8fc7c0', roof: '#5a6f8c', shutter: '#e06b4a', door: '#c0504d', windows: 2, doorLeft: true },
    { kind: 'stiltHouse', id: 'h3', x: 318, y: 92, w: 165, h: 308, wall: '#f4ece0', roof: '#2f8a8a', shutter: '#d4a53c', door: '#3d6f9e', windows: 3 },
    { kind: 'stiltHouse', id: 'h4', x: 497, y: 150, w: 98, h: 250, wall: '#e79a7a', roof: '#7a5a3a', shutter: '#3f7f5a', door: '#5a3a2a', windows: 1 },
    { kind: 'bunting', x: 30, y: 112, w: 170, h: 30, colors: ['#e0533d', '#f6d35b', '#3d7fc0', '#ffffff'], count: 9 },
    { kind: 'laundry', id: 'laundry', x: 225, y: 150, w: 160, h: 34, items: ['#e0533d', '#ffffff', '#3d7fc0', '#f2b134'] },
    { kind: 'sign', x: 352, y: 232, w: 104, h: 22, text: 'FRESH CATCH' },
    { kind: 'flowerPot', id: 'pot1', x: 26, y: 212, w: 24, h: 20, color: '#e0533d' },
    { kind: 'flowerPot', id: 'pot2', x: 338, y: 207, w: 24, h: 20, color: '#c75bd1' },
    { kind: 'boardwalk', x: 0, y: 318, w: 600, h: 40, color: '#c99a62' },
    { kind: 'stall', id: 'stall1', x: 40, y: 262, w: 120, h: 62, stripes: ['#e0533d', '#fbf4e4'], fish: 5 },
    { kind: 'stall', id: 'stall2', x: 380, y: 262, w: 120, h: 62, stripes: ['#3d7fc0', '#f6d35b'], fish: 4, fishColor: '#e7a36b' },
    { kind: 'person', id: 'seller', x: 196, y: 268, w: 30, h: 52, shirt: '#3d7fc0', hat: '#e9cf8a' },
    { kind: 'cat', id: 'cat', x: 290, y: 300, w: 26, h: 20, color: '#e08a3c' },
    { kind: 'person', id: 'buyer', x: 520, y: 266, w: 30, h: 54, shirt: '#c0504d', hat: '#e9cf8a', carry: '#c9a15c' },
    { kind: 'ladder', x: 322, y: 335, w: 22, h: 70 },
    { kind: 'mooringPost', id: 'post', x: 430, y: 350, w: 18, h: 130 },
    { kind: 'boat', id: 'boat', x: 30, y: 410, w: 160, h: 62, hull: '#2f8a8a', stripe: '#f6d35b', cabin: '#f4ece0', eye: true },
    { kind: 'crab', id: 'crab', x: 245, y: 468, w: 30, h: 20, color: '#e0533d' },
    { kind: 'buoy', id: 'buoy', x: 470, y: 443, w: 24, h: 24, color: '#e0533d' },
    { kind: 'starfish', x: 205, y: 492, w: 22, h: 22 },
    { kind: 'basket', x: 535, y: 418, w: 36, h: 28, fill: '#a9c4d6' },
  ];
}

const differences = [
  { id: 'm-awning', kind: 'recoloured', target: 'stall1', set: { stripes: ['#3f9a54', '#fbf4e4'] }, text: "the fish stall's awning turned green", hit: { x: 100, y: 276, r: 38 } },
  { id: 'm-pot', kind: 'removed', target: 'pot2', text: 'a flower pot left the window sill' },
  { id: 'm-gull', kind: 'added', add: { kind: 'gull', x: 440, y: 96, w: 22, h: 10 }, text: 'an extra gull joined the sky' },
  { id: 'm-door', kind: 'recoloured', target: 'h2', set: { door: '#3d7fc0' }, text: 'a red door was painted blue', hit: { x: 206, y: 250, r: 26 } },
  { id: 'm-crab', kind: 'removed', target: 'crab', text: 'a crab left the mud' },
  { id: 'm-buoy', kind: 'recoloured', target: 'buoy', set: { color: '#f6d35b' }, text: 'the red buoy turned yellow' },
  { id: 'm-bucket', kind: 'added', add: { kind: 'bucket', x: 398, y: 412, w: 22, h: 26, color: '#e0533d' }, text: 'a red bucket appeared by the post' },
  { id: 'm-shirt', kind: 'recoloured', target: 'laundry', set: { items: ['#e0533d', '#ffffff', '#e08a3c', '#f2b134'] }, text: 'a shirt on the line changed colour', hit: { x: 323, y: 176, r: 22 } },
];

export const STILT_MARKET = { id: 'stilt-market', palette, build, differences };
