// Set 2 — the Mudflat Boatyard at the noon neap tide: 10 changes; moved and flipped join the hunt.
import { shoreBackdrop, cloudsAndGulls } from './shore-backdrop.js';

const palette = {
  skyTop: '#5fb8ec', skyBottom: '#d4f0fb', sun: '#fff7c8', sunGlow: 'rgba(255,250,205,0.9)', sunX: 520, sunY: 16, sunSize: 50,
  hillFar: '#9cc3a6', hillNear: '#76a884', seaFar: '#2b8fbf', seaNear: '#5bbbd6',
  mudTop: '#c9a57c', mudBottom: '#a6835e', puddle: '#a6dbe6', cloud: '#ffffff',
};

function build() {
  return [
    ...shoreBackdrop(palette, 202),
    ...cloudsAndGulls(palette, { clouds: [[24, 40, 112], [190, 18, 128], [430, 58, 118]], gulls: [[150, 74], [498, 96], [560, 70]], farBoats: [[170, 207], [545, 212]] }),
    { kind: 'kite', id: 'kite', x: 300, y: 26, w: 30, h: 54, color: '#e0533d', tail: '#f6d35b' },
    { kind: 'flagpole', id: 'flag', x: 118, y: 50, w: 42, h: 52, color: '#3d7fc0' },
    { kind: 'stiltHouse', id: 'shed', x: 10, y: 96, w: 220, h: 304, wall: '#c2553f', roof: '#5a4636', shutter: '#f2c46d', door: '#3a2a1e', windows: 3, bodyShare: 0.6 },
    { kind: 'stiltHouse', id: 'h2', x: 245, y: 128, w: 135, h: 272, wall: '#f4ece0', roof: '#2f8a8a', shutter: '#e0533d', door: '#3d6f9e', windows: 2, doorLeft: true },
    { kind: 'stiltHouse', id: 'h3', x: 395, y: 100, w: 190, h: 300, wall: '#f2c46d', roof: '#c4553a', shutter: '#2f7fb0', door: '#7a4b2a', windows: 3 },
    { kind: 'sign', x: 46, y: 250, w: 128, h: 22, text: 'BOATYARD' },
    { kind: 'bunting', x: 228, y: 118, w: 172, h: 30, colors: ['#f6d35b', '#e0533d', '#ffffff', '#3d7fc0'], count: 9 },
    { kind: 'flowerPot', x: 410, y: 214, w: 24, h: 20, color: '#e0533d' },
    { kind: 'boardwalk', x: 0, y: 318, w: 600, h: 40, color: '#b98d5a' },
    { kind: 'net', id: 'net', x: 250, y: 236, w: 90, h: 84, floats: 4 },
    { kind: 'person', id: 'mender', x: 345, y: 266, w: 30, h: 54, shirt: '#3f9a54', hat: '#e9cf8a' },
    { kind: 'ropeCoil', id: 'rope', x: 392, y: 298, w: 36, h: 24 },
    { kind: 'crate', x: 440, y: 288, w: 54, h: 32, n: 4 },
    { kind: 'barrel', id: 'barrel1', x: 510, y: 280, w: 30, h: 40 },
    { kind: 'barrel', id: 'barrel2', x: 548, y: 286, w: 28, h: 34, color: '#8a5a30' },
    { kind: 'ladder', x: 226, y: 335, w: 22, h: 70 },
    { kind: 'mooringPost', id: 'post', x: 470, y: 350, w: 18, h: 130 },
    { kind: 'buoy', id: 'postBuoy', x: 466, y: 372, w: 26, h: 26, color: '#e0533d' },
    { kind: 'boat', id: 'boatA', x: 20, y: 404, w: 190, h: 62, hull: '#2f8a8a', stripe: '#f6d35b', cabin: '#f4ece0', eye: true },
    { kind: 'anchor', id: 'anchor', x: 236, y: 440, w: 34, h: 40 },
    { kind: 'boat', id: 'boatB', x: 300, y: 432, w: 130, h: 52, hull: '#e08a3c', stripe: '#ffffff', eye: true },
    { kind: 'crab', x: 470, y: 482, w: 28, h: 18, color: '#e0533d' },
    { kind: 'bucket', x: 160, y: 474, w: 22, h: 24, color: '#f6d35b' },
    { kind: 'starfish', x: 556, y: 498, w: 20, h: 20 },
  ];
}

const differences = [
  { id: 'b-boat', kind: 'flipped', target: 'boatB', text: 'the orange boat turned around' },
  { id: 'b-kite', kind: 'moved', target: 'kite', dx: -62, dy: 4, text: 'the kite drifted left' },
  { id: 'b-flag', kind: 'recoloured', target: 'flag', set: { color: '#e0533d' }, text: 'the yard flag turned red', hit: { x: 140, y: 60, r: 24 } },
  { id: 'b-barrel', kind: 'removed', target: 'barrel2', text: 'a barrel rolled away' },
  { id: 'b-crab', kind: 'added', add: { kind: 'crab', x: 112, y: 478, w: 26, h: 17, color: '#e0533d' }, text: 'a second crab crept out of the mud' },
  { id: 'b-anchor', kind: 'moved', target: 'anchor', dx: 30, dy: 0, text: 'the anchor was dragged toward the orange boat' },
  { id: 'b-shutters', kind: 'recoloured', target: 'h3', set: { shutter: '#3f9a54' }, text: "the yellow house's shutters turned green", hit: { x: 462, y: 202, r: 34 } },
  { id: 'b-rope', kind: 'removed', target: 'rope', text: 'the rope coil vanished' },
  { id: 'b-mender', kind: 'flipped', target: 'mender', text: 'the net-mender turned to face the sea' },
  { id: 'b-buoy', kind: 'recoloured', target: 'postBuoy', set: { color: '#3f9a54' }, text: 'a buoy on the post went green' },
];

export const MUDFLAT_BOATYARD = { id: 'boatyard', palette, build, differences };
