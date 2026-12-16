// The tide: it climbs one rung every few seconds; wrong clicks feed its clock, a flare lifts it a rung,
// and three finds in a row push it back a rung. Rung 8 is high water and ends the tide.
import { TIDE } from './config.js';

export function createTide(rungSeconds) {
  return { rung: 0, clock: 0, rungSeconds, shownLevel: 0 };
}

// The y of the waterline in scene space for a (possibly fractional) tide level.
export function waterlineY(level) {
  return TIDE.channelTop - level * TIDE.rungHeight;
}

export function isHighWater(tide) {
  return tide.rung >= TIDE.rungs;
}

// Run the clock; returns how many rungs the water rose.
export function advanceTide(tide, seconds) {
  let risen = 0;
  tide.clock += seconds;
  while (tide.clock >= tide.rungSeconds && tide.rung < TIDE.rungs) {
    tide.clock -= tide.rungSeconds;
    tide.rung += 1;
    risen += 1;
  }
  if (tide.rung >= TIDE.rungs) tide.clock = 0;
  return risen;
}

export function raiseTide(tide, rungs) {
  tide.rung = Math.min(TIDE.rungs, tide.rung + rungs);
}

export function pushTideBack(tide) {
  if (tide.rung > 0) tide.rung -= 1;
  else tide.clock = 0;
}

export function secondsToNextRung(tide) {
  return Math.max(0, tide.rungSeconds - tide.clock);
}

// The drawn water eases toward the true rung so a rise reads as a surge, not a jump.
export function easeShownLevel(tide, seconds) {
  const target = tide.rung;
  const step = Math.min(1, seconds * 2.2);
  tide.shownLevel += (target - tide.shownLevel) * step;
  if (Math.abs(target - tide.shownLevel) < 0.002) tide.shownLevel = target;
}
