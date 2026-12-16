// The ledger of one tide's differences: each is hidden, found (with the order it was found in) or lost
// to the tide (with the second it went under).
import { waterlineY } from './tide-clock.js';

export function createLedger(differences) {
  return {
    entries: differences.map((d) => ({ d, status: 'hidden', order: 0, at: 0 })),
    found: 0,
    lost: 0,
  };
}

export const hiddenEntries = (ledger) => ledger.entries.filter((e) => e.status === 'hidden');

// The highest point at which a difference can still be clicked.
export const highestSpotY = (entry) => Math.min(...entry.d.spots.map((s) => s.y));

export function isSubmerged(entry, rung) {
  return highestSpotY(entry) > waterlineY(rung);
}

// The hidden difference under a click, if the click is above the water and inside one of its spots.
export function entryAt(ledger, x, y, rung) {
  const line = waterlineY(rung);
  for (const e of hiddenEntries(ledger)) {
    for (const s of e.d.spots) {
      if (s.y > line) continue;
      if ((x - s.x) ** 2 + (y - s.y) ** 2 <= s.r * s.r) return e;
    }
  }
  return null;
}

export function markFound(ledger, entry, seconds) {
  ledger.found += 1;
  entry.status = 'found';
  entry.order = ledger.found;
  entry.at = seconds;
}

// Every hidden difference the water now covers is lost; returns the newly lost.
export function drownCovered(ledger, rung, seconds) {
  const lost = [];
  for (const e of hiddenEntries(ledger)) {
    if (!isSubmerged(e, rung)) continue;
    e.status = 'lost';
    e.at = seconds;
    ledger.lost += 1;
    lost.push(e);
  }
  return lost;
}

export function loseAllHidden(ledger, seconds) {
  const lost = hiddenEntries(ledger);
  for (const e of lost) {
    e.status = 'lost';
    e.at = seconds;
    ledger.lost += 1;
  }
  return lost;
}
