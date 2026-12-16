// The screenshot states, played through the real rules: each script is a timed list of finds, misses and
// flares fed to the hunt at a fixed step, so every capture is the same on every run.
import { SETS } from './config.js';
import { buildTwin } from './twin-pictures.js';
import { createHunt, updateHunt, clickHunt, flareHunt } from './hunt.js';

const STEP = 0.05;

export const SHOT_SCRIPTS = {
  // Cover: the boatyard mid-hunt, a flare burning on the anchor, the crab already lost to the tide.
  hunt: {
    set: 2,
    cursor: { x: 356, y: 300 },
    steps: [[2, 'find', 'b-kite'], [4, 'find', 'b-flag'], [6, 'miss', 190, 150], [9.5, 'find', 'b-boat'], [11, 'find', 'b-shutters'], [14, 'flare'], [15.4, 'end']],
  },
  // The salt racks on a spring tide, the moment three finds in a row push the water back.
  pushback: {
    set: 3,
    cursor: { x: 372, y: 430 },
    steps: [[1, 'find', 's-sun'], [2.5, 'find', 's-kite'], [4.5, 'miss', 120, 60], [7, 'find', 's-roof'], [10, 'find', 's-cat'], [16, 'find', 's-hat'], [16.6, 'end']],
  },
  // The stilt market played to its end, for the tide report.
  report: {
    set: 1,
    cursor: null,
    steps: [[3, 'find', 'm-awning'], [6, 'find', 'm-gull'], [9, 'find', 'm-shirt'], [14, 'find', 'm-pot'], [19, 'find', 'm-door'], [21, 'miss', 300, 80], [27, 'miss', 520, 230], [50, 'find', 'm-bucket'], [50.5, 'end']],
  },
};

function spotOf(hunt, id) {
  const e = hunt.ledger.entries.find((x) => x.d.id === id);
  if (!e) throw new Error(`shot script names unknown difference ${id}`);
  return e.d.spots[0];
}

export function playShotScript(name) {
  const script = SHOT_SCRIPTS[name];
  const hunt = createHunt(buildTwin(SETS[script.set - 1]));
  let t = 0;
  for (const [at, action, a, b] of script.steps) {
    while (t + STEP <= at + 1e-9) {
      updateHunt(hunt, STEP);
      t += STEP;
    }
    if (action === 'find') {
      const s = spotOf(hunt, a);
      if (clickHunt(hunt, s.x, s.y) !== 'found') throw new Error(`shot ${name}: ${a} was not found at ${at}s`);
    } else if (action === 'miss') clickHunt(hunt, a, b);
    else if (action === 'flare') flareHunt(hunt);
  }
  hunt.tide.shownLevel = hunt.tide.rung;
  hunt.marks = [];
  return { hunt, cursor: script.cursor };
}
