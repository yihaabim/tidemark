// The coast atlas: 4 coasts × 12 tides = 48 tides, each a seeded village with its own hour of day.
// Along each coast the tide ladder climbs: more changes, a faster tide, and three new kinds of change
// every three tides. Every number the atlas screen and the HUD print is counted from this list.
import { kindsForTide } from './change-codex.js';

export const COASTS = [
  { id: 'stilt-market', numeral: 'I', name: 'Stilt Market', hours: ['dawn', 'morning', 'noon'] },
  { id: 'boatyard', numeral: 'II', name: 'Mudflat Boatyard', hours: ['morning', 'noon', 'afternoon'] },
  { id: 'salt-racks', numeral: 'III', name: 'Salt-Fish Racks', hours: ['noon', 'afternoon', 'lateSun'] },
  { id: 'lantern-pier', numeral: 'IV', name: 'Lantern Pier', hours: ['lateSun', 'dusk', 'night'] },
];

export const TIDES_PER_COAST = 12;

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
    changeCount: Math.min(14, 8 + Math.floor((inCoast - 1) / 2) + Math.floor(coastIndex / 2)),
    rungSeconds: Math.max(7, 15 - Math.floor(((inCoast - 1) * 6) / 11) - coastIndex),
    kinds,
    newKinds: kinds.filter((k) => !before.includes(k)),
    seed: 7919 * number + 17,
  };
}

export const TIDES = COASTS.flatMap((coast, c) => Array.from({ length: TIDES_PER_COAST }, (_, i) => makeTide(coast, c, i + 1)));

export const ATLAS_TOTALS = {
  coasts: COASTS.length,
  tides: TIDES.length,
  changes: TIDES.reduce((sum, t) => sum + t.changeCount, 0),
};
