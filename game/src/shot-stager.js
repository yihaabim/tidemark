// Stages a screenshot: the tide table, or a hunt state the shot scripts played through the real rules,
// with the wave phase and pulse frozen so each capture is identical.
import { createFlow } from './screen-flow.js';
import { playShotScript } from './shot-scripts.js';

const FROZEN_TIME = 1.3;

export function stageShot(name) {
  const flow = createFlow();
  if (name === 'table') {
    flow.focus = 1;
    return { flow, view: { time: FROZEN_TIME, best: { 'stilt-market': 3, boatyard: 2 }, cursor: null } };
  }
  const { hunt, cursor } = playShotScript(name);
  flow.hunt = hunt;
  flow.focus = hunt.set.number - 1;
  flow.mode = hunt.over ? 'report' : 'hunt';
  return { flow, view: { time: FROZEN_TIME, cursor } };
}
