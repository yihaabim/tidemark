// The paint box every coast is painted from, each colour with the name the found log says aloud
// ("the red door was painted blue"), so a recolour always swaps one named colour for another.

export const PAINT = {
  red: '#e0533d',
  brick: '#c2553f',
  coral: '#e79a7a',
  orange: '#e08a3c',
  amber: '#f2b134',
  yellow: '#f6d35b',
  sand: '#f2c46d',
  cream: '#f4ece0',
  white: '#ffffff',
  mint: '#8fc7c0',
  green: '#3f9a54',
  teal: '#2f8a8a',
  sky: '#7fc4e8',
  blue: '#3d7fc0',
  navy: '#2e4a7a',
  slate: '#5a6f8c',
  violet: '#8a5bc4',
  pink: '#d96aa0',
  brown: '#7a4b2a',
  chestnut: '#8a5a30',
};

const NAME_OF = new Map(Object.entries(PAINT).map(([name, hex]) => [hex, name]));

export function colourName(hex) {
  return NAME_OF.get(hex) ?? 'painted';
}

// Families a recolour may swap within: a wall stays a wall colour, a door a door colour.
export const PALETTES = {
  wall: ['sand', 'mint', 'cream', 'coral', 'brick', 'sky', 'yellow'],
  roof: ['brick', 'slate', 'teal', 'brown', 'navy', 'red'],
  trim: ['blue', 'red', 'green', 'amber', 'teal', 'violet', 'orange', 'navy'],
  bright: ['red', 'yellow', 'blue', 'green', 'orange', 'pink', 'violet', 'white'],
  hull: ['teal', 'orange', 'blue', 'red', 'green', 'navy', 'yellow'],
};

export function paintFrom(family, rng, not = []) {
  const choices = PALETTES[family].map((n) => PAINT[n]).filter((hex) => !not.includes(hex));
  return rng.pick(choices);
}
