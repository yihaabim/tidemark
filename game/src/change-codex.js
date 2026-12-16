// The codex of 12 kinds of change the right-hand picture can hide, in the order the coasts teach
// them: every coast opens with the first three and adds three more each quarter of its tide ladder.

export const CHANGE_KINDS = [
  { id: 'recoloured', label: 'RECOLOURED', says: 'one colour swapped for another' },
  { id: 'removed', label: 'REMOVED', says: 'something is gone' },
  { id: 'added', label: 'ADDED', says: 'something new appeared' },
  { id: 'moved', label: 'MOVED', says: 'shifted along — click either place' },
  { id: 'flipped', label: 'FLIPPED', says: 'turned to face the other way' },
  { id: 'counted', label: 'COUNT CHANGED', says: 'one more or one fewer' },
  { id: 'resized', label: 'RESIZED', says: 'grew or shrank' },
  { id: 'swapped', label: 'SWAPPED', says: 'two things traded colours — click either' },
  { id: 'reworded', label: 'REWORDED', says: 'the lettering on a sign changed' },
  { id: 'lit', label: 'LIGHT SWITCHED', says: 'a window or lamp went dark or lit' },
  { id: 'opened', label: 'LEFT OPEN', says: 'a shut door now stands open' },
  { id: 'patterned', label: 'PATTERN CHANGED', says: 'stripes got wider or narrower' },
];

export const KIND_LABELS = Object.fromEntries(CHANGE_KINDS.map((k) => [k.id, k.label]));

// Tide 1–3 of a coast hunt 3 kinds, 4–6 hunt 6, 7–9 hunt 9, 10–12 hunt all 12.
export function kindsForTide(tideInCoast) {
  const unlocked = 3 * Math.min(4, Math.ceil(tideInCoast / 3));
  return CHANGE_KINDS.slice(0, unlocked).map((k) => k.id);
}

export function tideThatUnlocks(kindId) {
  const index = CHANGE_KINDS.findIndex((k) => k.id === kindId);
  return 1 + 3 * Math.floor(index / 3);
}
