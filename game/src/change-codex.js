// The codex of 18 kinds of change the right-hand picture can hide, in the order the coasts teach
// them: every coast opens with the first three and adds three more every third tide of its ladder.

export const CHANGE_KINDS = [
  { id: 'recoloured', label: 'RECOLOURED', says: 'one colour swapped' },
  { id: 'removed', label: 'REMOVED', says: 'something is gone' },
  { id: 'added', label: 'ADDED', says: 'something new is there' },
  { id: 'moved', label: 'MOVED', says: 'slid along: click either' },
  { id: 'flipped', label: 'FLIPPED', says: 'faces the other way' },
  { id: 'counted', label: 'COUNT CHANGED', says: 'one more or one fewer' },
  { id: 'resized', label: 'RESIZED', says: 'grew or shrank' },
  { id: 'swapped', label: 'SWAPPED', says: 'two traded colours' },
  { id: 'reworded', label: 'REWORDED', says: 'new lettering on a sign' },
  { id: 'lit', label: 'LIGHT SWITCHED', says: 'a light went on or off' },
  { id: 'opened', label: 'LEFT OPEN', says: 'a shut door stands open' },
  { id: 'patterned', label: 'PATTERN CHANGED', says: 'the stripes changed' },
  { id: 'tilted', label: 'TILTED', says: 'leans at a new angle' },
  { id: 'numbered', label: 'NUMBER CHANGED', says: 'a door or bow number' },
  { id: 'missing', label: 'PART MISSING', says: 'lost a piece of itself' },
  { id: 'extra', label: 'PART ADDED', says: 'gained a piece' },
  { id: 'raised', label: 'RAISED / LOWERED', says: 'hoisted or lowered' },
  { id: 'relocated', label: 'SWAPPED PLACES', says: 'two traded places' },
];

export const KIND_LABELS = Object.fromEntries(CHANGE_KINDS.map((k) => [k.id, k.label]));

// Tides 1–3 of a coast hunt 3 kinds, 4–6 hunt 6, and so on: tides 16–18 hunt all 18.
export function kindsForTide(tideInCoast) {
  const unlocked = Math.min(CHANGE_KINDS.length, 3 * Math.ceil(tideInCoast / 3));
  return CHANGE_KINDS.slice(0, unlocked).map((k) => k.id);
}

export function tideThatUnlocks(kindId) {
  const index = CHANGE_KINDS.findIndex((k) => k.id === kindId);
  return 1 + 3 * Math.floor(index / 3);
}
