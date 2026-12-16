// The shared shore every scene is painted on: sky, far hills, open sea, the mudflat and its scatter
// of shells, pebbles, puddles and weed, placed by a seeded generator so both pictures match.
import { SCENE_W, SCENE_H } from '../config.js';
import { createRng } from '../rng.js';

export function shoreBackdrop(palette, seed) {
  const rng = createRng(seed);
  const props = [
    { kind: 'sky', x: 0, y: 0, w: SCENE_W, h: 200, top: palette.skyTop, bottom: palette.skyBottom },
    { kind: 'sun', id: 'sun', x: palette.sunX, y: palette.sunY, w: palette.sunSize, h: palette.sunSize, color: palette.sun, glow: palette.sunGlow },
    { kind: 'hills', x: 0, y: 140, w: SCENE_W, h: 70, far: palette.hillFar, near: palette.hillNear, palms: [0.18, 0.22, 0.71] },
    { kind: 'sea', x: 0, y: 196, w: SCENE_W, h: 60, far: palette.seaFar, near: palette.seaNear },
    { kind: 'mudflat', x: 0, y: 250, w: SCENE_W, h: SCENE_H - 250, top: palette.mudTop, bottom: palette.mudBottom },
  ];
  for (let i = 0; i < 9; i++) props.push({ kind: 'puddle', x: rng.range(10, 560), y: rng.range(400, 520), w: rng.range(30, 70), h: rng.range(8, 14), color: palette.puddle });
  for (let i = 0; i < 26; i++) {
    const kind = rng.pick(['pebble', 'pebble', 'shell', 'seaweed']);
    const size = kind === 'seaweed' ? rng.range(16, 26) : rng.range(6, 12);
    props.push({ kind, x: rng.range(5, 585), y: rng.range(385, 525), w: size, h: kind === 'seaweed' ? size * 1.2 : size * 0.75, color: kind === 'shell' ? rng.pick(['#f6d2b8', '#f2e6cf', '#e9b6a0']) : undefined });
  }
  return props;
}

export function cloudsAndGulls(palette, layout) {
  const props = [];
  layout.clouds.forEach(([x, y, w], i) => props.push({ kind: 'cloud', id: `cloud${i + 1}`, x, y, w, h: w * 0.45, color: palette.cloud }));
  layout.gulls.forEach(([x, y], i) => props.push({ kind: 'gull', id: `gull${i + 1}`, x, y, w: 22, h: 10 }));
  layout.farBoats?.forEach(([x, y], i) => props.push({ kind: 'sailboatFar', id: `farboat${i + 1}`, x, y, w: 16, h: 18, color: '#7a5a3a' }));
  return props;
}
