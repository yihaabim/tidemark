// One hunt through one set: clicks, the tide, the flare, streaks, the found log and the end of the set.
// It holds no DOM, so the same rules drive play, the screenshots and the tests.
import { TIDE } from './config.js';
import { createTide, advanceTide, raiseTide, pushTideBack, isHighWater } from './tide-clock.js';
import { createLedger, entryAt, markFound, drownCovered, loseAllHidden, hiddenEntries } from './difference-ledger.js';
import { pickFlareTarget, lightFlare, burnFlare } from './hint-flare.js';
import { pointsForFind, dryRungBonus } from './score-keeper.js';
import { waterlineY } from './tide-clock.js';

export function createHunt(twin) {
  return {
    twin,
    set: twin.set,
    ledger: createLedger(twin.differences),
    tide: createTide(twin.set.rungSeconds),
    elapsed: 0,
    streak: 0,
    score: 0,
    flaresUsed: 0,
    wrongClicks: 0,
    pushBacks: 0,
    flare: null,
    loupe: false,
    banner: null,
    marks: [],
    events: [],
    over: false,
    endedBy: null,
  };
}

function emit(hunt, type, data = {}) {
  hunt.events.push({ type, at: hunt.elapsed, ...data });
}

function drown(hunt) {
  for (const e of drownCovered(hunt.ledger, hunt.tide.rung, hunt.elapsed)) emit(hunt, 'lost', { entry: e });
}

function finishIfDone(hunt) {
  if (hunt.over) return;
  if (isHighWater(hunt.tide)) {
    for (const e of loseAllHidden(hunt.ledger, hunt.elapsed)) emit(hunt, 'lost', { entry: e });
    hunt.over = true;
    hunt.endedBy = 'high-water';
  } else if (hiddenEntries(hunt.ledger).length === 0) {
    hunt.over = true;
    hunt.endedBy = 'all-resolved';
    hunt.score += dryRungBonus(hunt.tide.rung);
  }
  if (hunt.over) emit(hunt, 'set-over');
}

export function updateHunt(hunt, seconds) {
  if (hunt.over) return;
  hunt.elapsed += seconds;
  // The loupe shows more, and the tide runs faster while it is up.
  const risen = advanceTide(hunt.tide, seconds * (hunt.loupe ? TIDE.loupeTideRate : 1));
  if (risen > 0) {
    emit(hunt, 'rung', { rung: hunt.tide.rung });
    drown(hunt);
  }
  hunt.flare = burnFlare(hunt.flare, seconds);
  if (hunt.banner) {
    hunt.banner.left -= seconds;
    if (hunt.banner.left <= 0) hunt.banner = null;
  }
  for (const m of hunt.marks) m.age += seconds;
  hunt.marks = hunt.marks.filter((m) => m.age < 1.2);
  finishIfDone(hunt);
}

// A click in scene space on either picture.
export function clickHunt(hunt, x, y) {
  if (hunt.over) return 'over';
  if (y > waterlineY(hunt.tide.rung)) {
    hunt.marks.push({ type: 'splash', x, y, age: 0 });
    emit(hunt, 'splash');
    return 'water';
  }
  const entry = entryAt(hunt.ledger, x, y, hunt.tide.rung);
  if (!entry) {
    hunt.wrongClicks += 1;
    hunt.streak = 0;
    hunt.marks.push({ type: 'miss', x, y, age: 0 });
    emit(hunt, 'miss');
    if (advanceTide(hunt.tide, TIDE.wrongClickSeconds) > 0) {
      emit(hunt, 'rung', { rung: hunt.tide.rung });
      drown(hunt);
    }
    finishIfDone(hunt);
    return 'miss';
  }
  markFound(hunt.ledger, entry, hunt.elapsed);
  hunt.streak += 1;
  entry.points = pointsForFind(hunt.streak);
  hunt.score += entry.points;
  emit(hunt, 'found', { entry, streak: hunt.streak });
  if (hunt.streak >= TIDE.streakToPushBack) {
    const from = hunt.tide.rung;
    pushTideBack(hunt.tide);
    hunt.pushBacks += 1;
    hunt.streak = 0;
    hunt.banner = { text: `${TIDE.streakToPushBack} IN A ROW — THE TIDE FALLS BACK (rung ${from} → ${hunt.tide.rung})`, left: 2.5 };
    emit(hunt, 'push-back', { from, to: hunt.tide.rung });
  }
  finishIfDone(hunt);
  return 'found';
}

// Light the lowest hidden difference; the tide rises a rung as the price.
export function flareHunt(hunt) {
  if (hunt.over || hunt.flare) return false;
  raiseTide(hunt.tide, TIDE.flareRungCost);
  emit(hunt, 'rung', { rung: hunt.tide.rung, byFlare: true });
  drown(hunt);
  const target = pickFlareTarget(hunt.ledger);
  finishIfDone(hunt);
  if (!target) return false;
  hunt.flaresUsed += 1;
  hunt.flare = lightFlare(target);
  emit(hunt, 'flare', { entry: target });
  return true;
}

export function toggleLoupe(hunt) {
  if (!hunt.over) hunt.loupe = !hunt.loupe;
}

export function remainingCount(hunt) {
  return hiddenEntries(hunt.ledger).length;
}

export function takeEvents(hunt) {
  const list = hunt.events;
  hunt.events = [];
  return list;
}
