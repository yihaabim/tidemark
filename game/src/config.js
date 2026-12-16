// Layout and the tide rules: every number the HUD and the coast atlas print about the tide comes from here.

export const VIEW_W = 1280;
export const VIEW_H = 800;

// Each picture is drawn in its own 600 x 540 scene space.
export const SCENE_W = 600;
export const SCENE_H = 540;

export const PANELS = {
  left: { x: 30, y: 98, w: SCENE_W, h: SCENE_H, label: 'BEFORE THE TIDE' },
  right: { x: 650, y: 98, w: SCENE_W, h: SCENE_H, label: 'AFTER — FIND THE CHANGES' },
};

// The tide climbs in rungs: rung 0 leaves a thin channel, rung 8 is high water and ends the tide.
export const TIDE = {
  rungs: 8,
  rungHeight: 30,
  channelTop: 520,
  wrongClickSeconds: 3,
  streakToPushBack: 3,
  flareRungCost: 1,
  flareSeconds: 3,
  loupeZoom: 2,
  loupeTideRate: 1.5,
};

export const FIND_POINTS = 100;
export const STREAK_POINTS = 50;
export const DRY_RUNG_POINTS = 25;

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
