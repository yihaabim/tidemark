// The Flare hint: it lights the hidden difference the tide will take first, for a few seconds,
// and the tide pays for it by rising one rung. One flare burns at a time.
import { TIDE } from './config.js';
import { hiddenEntries, highestSpotY } from './difference-ledger.js';

// The lowest hidden difference: the one most at risk from the water.
export function pickFlareTarget(ledger) {
  let best = null;
  for (const e of hiddenEntries(ledger)) if (!best || highestSpotY(e) > highestSpotY(best)) best = e;
  return best;
}

export function lightFlare(entry) {
  return { entry, left: TIDE.flareSeconds };
}

export function burnFlare(flare, seconds) {
  if (!flare) return null;
  flare.left -= seconds;
  return flare.left > 0 && flare.entry.status === 'hidden' ? flare : null;
}
