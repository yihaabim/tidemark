// The coast atlas: 8 coasts × 18 tides = 144 tides, each a seeded village with its own hour of day.
// Along each coast the tide ladder climbs: more changes, a faster tide, and three new kinds of change
// every three tides. Every number the atlas screen and the HUD print is counted from this list.
import { kindsForTide } from './change-codex.js';

export const COASTS = [
  { id: 'stilt-market', numeral: 'I', name: 'Stilt Market', hours: ['dawn', 'morning', 'noon'] },
  { id: 'boatyard', numeral: 'II', name: 'Mudflat Boatyard', hours: ['morning', 'noon', 'afternoon'] },
  { id: 'salt-racks', numeral: 'III', name: 'Salt-Fish Racks', hours: ['noon', 'afternoon', 'lateSun'] },
  { id: 'lantern-pier', numeral: 'IV', name: 'Lantern Pier', hours: ['lateSun', 'dusk', 'night'] },
  { id: 'oyster-beds', numeral: 'V', name: 'Oyster Beds', hours: ['morning', 'noon', 'afternoon'] },
  { id: 'ferry-slip', numeral: 'VI', name: 'Ferry Slip', hours: ['noon', 'afternoon', 'dusk'] },
  { id: 'smokehouse-row', numeral: 'VII', name: 'Smokehouse Row', hours: ['dawn', 'morning', 'lateSun'] },
  { id: 'lighthouse-point', numeral: 'VIII', name: 'Lighthouse Point', hours: ['dusk', 'night', 'dawn'] },
];

export const TIDES_PER_COAST = 18;

export const HOUR_NAMES = {
  dawn: 'Dawn ebb',
  morning: 'Morning ebb',
  noon: 'Noon neap tide',
  afternoon: 'Afternoon flood',
  lateSun: 'Spring tide, late sun',
  dusk: 'Dusk high water',
  night: 'Lantern-light tide',
};

function makeTide(coast, coastIndex, inCoast) {
  const number = coastIndex * TIDES_PER_COAST + inCoast;
  const kinds = kindsForTide(inCoast);
  const before = inCoast > 1 ? kindsForTide(inCoast - 1) : [];
  const hourKey = coast.hours[(inCoast - 1) % coast.hours.length];
  return {
    id: `tide-${number}`,
    number,
    coast,
    inCoast,
    name: coast.name,
    hourKey,
    hour: HOUR_NAMES[hourKey],
    changeCount: Math.min(14, 8 + Math.floor((inCoast - 1) / 3) + Math.floor(coastIndex / 3)),
    rungSeconds: Math.max(7, 15 - Math.floor(((inCoast - 1) * 5) / 17) - Math.floor(coastIndex / 2)),
    kinds,
    newKinds: kinds.filter((k) => !before.includes(k)),
    seed: 7919 * number + 17,
  };
}

export const TIDES = COASTS.flatMap((coast, c) => Array.from({ length: TIDES_PER_COAST }, (_, i) => makeTide(coast, c, i + 1)));

// Today's tide: one more village a day beyond the atlas, seeded by the UTC date, so everyone who plays on
// the same day gets the same tide. It takes a coast in turn and a tide from the harder half of its ladder.
export function dailyTide(date = new Date()) {
  const day = Math.floor(date.getTime() / 86400000);
  const c = day % COASTS.length;
  const base = makeTide(COASTS[c], c, 7 + (day % 12));
  const iso = new Date(day * 86400000).toISOString().slice(0, 10);
  return { ...base, id: `daily-${iso}`, daily: iso, seed: 104729 * day + 31 };
}

// How a tide names itself on the HUD and the report.
export const tideTitle = (t) => (t.daily ? `TODAY'S TIDE · ${t.daily}` : `TIDE ${t.number} OF ${TIDES.length}`);

export const ATLAS_TOTALS = {
  coasts: COASTS.length,
  tides: TIDES.length,
  changes: TIDES.reduce((sum, t) => sum + t.changeCount, 0),
};
