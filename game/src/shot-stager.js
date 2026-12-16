// Stages a screenshot: the coast atlas, or a hunt state the shot scripts played through the real rules,
// with the wave phase and pulse frozen so each capture is identical.
import { createFlow } from './screen-flow.js';
import { playShotScript } from './shot-scripts.js';

const FROZEN_TIME = 1.3;

// The atlas shot shows a player through coast I and part-way into coast II.
const SHOWN_BEST = Object.fromEntries([3, 3, 2, 3, 2, 3, 1, 2, 3, 2, 1, 2, 3, 2, 3, 2, 3, 3, 2, 3, 1, 2].map((stars, i) => [`tide-${i + 1}`, stars]));

export function stageShot(name) {
  const flow = createFlow();
  if (name === 'table') {
    flow.focus = 22;
    return { flow, view: { time: FROZEN_TIME, best: SHOWN_BEST, cursor: null } };
  }
  const { hunt, cursor } = playShotScript(name);
  flow.hunt = hunt;
  flow.focus = hunt.set.number - 1;
  flow.mode = hunt.over ? 'report' : 'hunt';
  return { flow, view: { time: FROZEN_TIME, cursor } };
}
