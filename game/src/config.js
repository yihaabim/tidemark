// Layout and the tide table: every number the HUD and the tide-table screen print comes from here.

export const VIEW_W = 1280;
export const VIEW_H = 800;

// Each picture is drawn in its own 600 x 540 scene space.
export const SCENE_W = 600;
export const SCENE_H = 540;

export const PANELS = {
  left: { x: 30, y: 98, w: SCENE_W, h: SCENE_H, label: 'BEFORE THE TIDE' },
  right: { x: 650, y: 98, w: SCENE_W, h: SCENE_H, label: 'AFTER — FIND THE CHANGES' },
};

// The tide climbs in rungs: rung 0 leaves a thin channel, rung 8 is high water and ends the set.
export const TIDE = {
  rungs: 8,
  rungHeight: 30,
  channelTop: 520,
  wrongClickSeconds: 3,
  streakToPushBack: 3,
  flareRungCost: 1,
  flareSeconds: 3,
};

export const FIND_POINTS = 100;
export const STREAK_POINTS = 50;
export const DRY_RUNG_POINTS = 25;

// The three sets raise the difficulty: more changes, a faster tide and new kinds of change.
export const SETS = [
  {
    id: 'stilt-market',
    number: 1,
    name: 'Stilt Market',
    hour: 'Morning ebb',
    rungSeconds: 15,
    kinds: ['recoloured', 'removed', 'added'],
    newKinds: ['recoloured', 'removed', 'added'],
  },
  {
    id: 'boatyard',
    number: 2,
    name: 'Mudflat Boatyard',
    hour: 'Noon neap tide',
    rungSeconds: 12,
    kinds: ['recoloured', 'removed', 'added', 'moved', 'flipped'],
    newKinds: ['moved', 'flipped'],
  },
  {
    id: 'salt-racks',
    number: 3,
    name: 'Salt-Fish Racks',
    hour: 'Spring tide, late sun',
    rungSeconds: 9,
    kinds: ['recoloured', 'removed', 'added', 'moved', 'flipped', 'resized', 'counted'],
    newKinds: ['resized', 'counted'],
  },
];

export const FONT_UI = 'Inter, "Segoe UI", Arial, sans-serif';
export const FONT_TITLE = 'Georgia, "DejaVu Serif", serif';

export const COLORS = {
  ink: '#1d2b3a',
  paper: '#fbf4e4',
  hudBg: '#123a4f',
  hudText: '#f5efe0',
  gold: '#ffc83d',
  found: '#ffd23f',
  lost: '#e5484d',
  flare: '#ff8a2a',
  water: '#1f8fb0',
  good: '#43c46b',
};
