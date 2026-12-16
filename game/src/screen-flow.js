// Which screen is up (coast atlas, hunt, report) and what each click and key does on it.
import { SCENE_W, SCENE_H } from './config.js';
import { TIDES, TIDES_PER_COAST } from './tide-atlas.js';
import { buildTwin } from './twin-pictures.js';
import { createHunt, updateHunt, clickHunt, flareHunt, toggleLoupe, takeEvents } from './hunt.js';
import { pointToScene } from './picture-panels.js';
import { cardAt, onPreview } from './screens/coast-atlas.js';
import { starsFor } from './score-keeper.js';
import { playEventSound, toggleMute } from './sound-board.js';

const STORE_KEY = 'tidemark.best';

function loadBest() {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEY) ?? '{}');
  } catch {
    return {};
  }
}

function saveBest(best) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(best));
  } catch {
    // Private windows may refuse storage; best stars then last for this visit only.
  }
}

// Each tide's twin pictures are built the first time something asks for them, not all 48 at load.
export function twinOf(flow, index) {
  flow.twins[index] ??= buildTwin(TIDES[index]);
  return flow.twins[index];
}

export function createFlow() {
  const twins = new Array(TIDES.length).fill(null);
  return { mode: 'table', twins, hunt: null, focus: 0, paused: false, cursor: { x: SCENE_W / 2, y: SCENE_H / 2 }, best: loadBest(), status: '' };
}

export function startSet(flow, index) {
  flow.hunt = createHunt(twinOf(flow, index));
  flow.focus = index;
  flow.mode = 'hunt';
  flow.paused = false;
  const tide = TIDES[index];
  flow.status = `Tide ${tide.number} of ${TIDES.length}, ${tide.coast.name}. Find the changes before the water covers them.`;
}

function recordEnd(flow) {
  const id = flow.hunt.set.id;
  const stars = starsFor(flow.hunt.ledger.lost);
  if (stars > (flow.best[id] ?? 0)) {
    flow.best[id] = stars;
    saveBest(flow.best);
  }
  flow.mode = 'report';
}

export function tickFlow(flow, seconds) {
  if (flow.mode !== 'hunt' || flow.paused) return;
  updateHunt(flow.hunt, seconds);
  for (const ev of takeEvents(flow.hunt)) {
    playEventSound(ev);
    if (ev.type === 'found') flow.status = `Found: ${ev.entry.d.text}.`;
    if (ev.type === 'lost') flow.status = `The tide took it: ${ev.entry.d.text}.`;
  }
  if (flow.hunt.over) recordEnd(flow);
}

export function pointerMove(flow, x, y) {
  const p = pointToScene(x, y);
  if (p) flow.cursor = { x: p.x, y: p.y };
  if (flow.mode === 'table') {
    const i = cardAt(x, y);
    if (i >= 0) flow.focus = i;
  }
}

export function pointerClick(flow, x, y) {
  if (flow.mode === 'table') {
    const i = cardAt(x, y);
    if (i >= 0) startSet(flow, i);
    else if (onPreview(x, y)) startSet(flow, flow.focus);
    return;
  }
  if (flow.mode !== 'hunt' || flow.paused) return;
  const p = pointToScene(x, y);
  if (p) clickHunt(flow.hunt, p.x, p.y);
}

export function keyAction(flow, action, fast) {
  const step = fast ? 30 : 12;
  const c = flow.cursor;
  if (action === 'mute') return toggleMute();
  if (action === 'table') {
    flow.mode = 'table';
    return;
  }
  const n = TIDES.length;
  if (action.startsWith('coast')) {
    flow.mode = 'table';
    flow.focus = (Number(action.slice(5)) - 1) * TIDES_PER_COAST;
    return;
  }
  if (flow.mode === 'table') {
    if (action === 'left') flow.focus = (flow.focus + n - 1) % n;
    if (action === 'right') flow.focus = (flow.focus + 1) % n;
    if (action === 'up') flow.focus = (flow.focus + n - TIDES_PER_COAST) % n;
    if (action === 'down') flow.focus = (flow.focus + TIDES_PER_COAST) % n;
    if (action === 'mark') startSet(flow, flow.focus);
    return;
  }
  if (action === 'restart') return startSet(flow, flow.focus);
  if (action === 'next') return startSet(flow, (flow.focus + 1) % n);
  if (flow.mode !== 'hunt') return;
  if (action === 'pause') flow.paused = !flow.paused;
  if (flow.paused) return;
  if (action === 'left') c.x = Math.max(0, c.x - step);
  if (action === 'right') c.x = Math.min(SCENE_W, c.x + step);
  if (action === 'up') c.y = Math.max(0, c.y - step);
  if (action === 'down') c.y = Math.min(SCENE_H, c.y + step);
  if (action === 'mark') clickHunt(flow.hunt, c.x, c.y);
  if (action === 'flare') flareHunt(flow.hunt);
  if (action === 'loupe') toggleLoupe(flow.hunt);
}
