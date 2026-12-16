// The screenshot states, played through the real rules: each script is a timed list of finds, misses and
// flares fed to the hunt at a fixed step, so every capture is the same on every run.
import { TIDES } from './tide-atlas.js';
import { buildTwin } from './twin-pictures.js';
import { createHunt, updateHunt, clickHunt, flareHunt, toggleLoupe } from './hunt.js';

const STEP = 0.05;

// Each 'find' names a change by its place in the tide's plan (0 = the first change the planner chose).
export const SHOT_SCRIPTS = {
  // Cover: tide 108 at the Ferry Slip, all eighteen kinds in play, mid-hunt, a flare burning, the loupe up,
  // the mud going under.
  hunt: {
    tide: 108,
    cursor: { x: 150, y: 318 },
    steps: [[2, 'find', 11], [4, 'find', 3], [6, 'miss', 190, 150], [8.5, 'find', 4], [11, 'find', 0], [13.5, 'find', 7], [15.5, 'find', 12], [18.6, 'flare'], [19.8, 'find', 9], [20.35, 'loupe'], [20.4, 'end']],
  },
  // Lantern Pier after dark, lit only by its lamps, the moment three finds in a row push the water back.
  pushback: {
    tide: 71,
    cursor: { x: 300, y: 300 },
    steps: [[1, 'find', 11], [2.5, 'find', 9], [4.5, 'miss', 120, 60], [7, 'find', 7], [10, 'find', 13], [14, 'find', 10], [14.6, 'end']],
  },
  // The oyster beds' tide 80 played to its end, for the tide report.
  report: {
    tide: 80,
    cursor: null,
    steps: [[3, 'find', 0], [6, 'find', 1], [9, 'find', 10], [12, 'find', 5], [15, 'find', 6], [18, 'miss', 300, 80], [22, 'find', 8], [26, 'miss', 520, 230], [30, 'find', 3], [34, 'find', 4], [38, 'find', 7], [41, 'find', 9], [41.5, 'end']],
  },
};

function spotOf(hunt, k) {
  const e = hunt.ledger.entries[k];
  if (!e) throw new Error(`shot script names change ${k}, which this tide does not have`);
  return e.d.spots[0];
}

export function playShotScript(name) {
  const script = SHOT_SCRIPTS[name];
  const hunt = createHunt(buildTwin(TIDES[script.tide - 1]));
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
    else if (action === 'loupe') toggleLoupe(hunt);
  }
  hunt.tide.shownLevel = hunt.tide.rung;
  hunt.marks = [];
  return { hunt, cursor: script.cursor };
}
