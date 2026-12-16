// The tide report's diagnosis: what the tide took and why (with numbers), what it cost, and what to do
// on the next tide.
import { TIDE } from './config.js';
import { starsFor, pointsForFind } from './score-keeper.js';
import { highestSpotY } from './difference-ledger.js';
import { waterlineY } from './tide-clock.js';

export const clock = (s) => {
  const t = Math.floor(s + 1e-6);
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};

// Which rung first covers a spot at height y.
export function rungThatCovers(y) {
  for (let r = 1; r <= TIDE.rungs; r++) if (y > waterlineY(r)) return r;
  return TIDE.rungs;
}

function zoneOf(y) {
  if (y > 400) return 'the mudflat';
  if (y > 310) return 'the stilts and ladder';
  return 'the boardwalk and roofs';
}

export function diagnose(hunt) {
  const entries = hunt.ledger.entries;
  const lost = entries.filter((e) => e.status === 'lost');
  const found = entries.filter((e) => e.status === 'found');
  const stars = starsFor(lost.length);
  const lines = [];
  if (lost.length === 0) {
    lines.push({ tag: 'WHY', text: `Every change found with the water at rung ${hunt.tide.rung} of ${TIDE.rungs}.` });
    lines.push({ tag: 'GAIN', text: `${TIDE.rungs - hunt.tide.rung} dry rungs left: +${(TIDE.rungs - hunt.tide.rung) * 25} points.` });
    lines.push({ tag: 'NEXT', text: 'Try the next tide: it climbs faster and hides new kinds of change.' });
  } else {
    const zones = new Map();
    for (const e of lost) zones.set(zoneOf(highestSpotY(e)), (zones.get(zoneOf(highestSpotY(e))) ?? 0) + 1);
    const [zone, count] = [...zones].sort((a, b) => b[1] - a[1])[0];
    const firstRung = Math.min(...lost.map((e) => rungThatCovers(highestSpotY(e))));
    const times = lost.filter((e) => zoneOf(highestSpotY(e)) === zone).map((e) => clock(e.at)).join(', ');
    const who = count === lost.length ? (count === 1 ? 'The lost change' : count === 2 ? 'Both lost changes' : `All ${count} lost changes`) : `${count} of ${lost.length} lost changes`;
    lines.push({ tag: 'WHY', text: `${who} sat on ${zone}, below the rung-${firstRung} line; the tide took ${count === 1 ? 'it' : 'them'} at ${times}.` });
    const missedPoints = lost.length * pointsForFind(1);
    lines.push({ tag: 'COST', text: `${lost.length} find${lost.length === 1 ? '' : 's'} and at least ${missedPoints} points gone: ${stars} star${stars === 1 ? '' : 's'} instead of 3.` });
    const fix = zone === 'the mudflat'
      ? `Sweep the mudflat first: it is under by rung ${rungThatCovers(401)}, the boardwalk holds until rung ${rungThatCovers(320)}.`
      : hunt.wrongClicks >= 3
        ? `${hunt.wrongClicks} wrong clicks fed the tide ${hunt.wrongClicks * TIDE.wrongClickSeconds} s: aim before you click.`
        : 'Chain three finds to push the tide back a rung before it reaches them.';
    lines.push({ tag: 'NEXT', text: fix });
  }
  return { found: found.length, lost: lost.length, total: entries.length, stars, lines };
}
