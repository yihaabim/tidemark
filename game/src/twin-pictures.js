// Builds a set's twin pictures: the left scene as painted, the right with every difference applied,
// and where each difference can be clicked.
import { STILT_MARKET } from './scenes/stilt-market.js';
import { MUDFLAT_BOATYARD } from './scenes/mudflat-boatyard.js';
import { SALT_FISH_RACKS } from './scenes/salt-fish-racks.js';
import { applyDifferences, differenceSpots } from './difference-kinds.js';

const SCENES = { 'stilt-market': STILT_MARKET, boatyard: MUDFLAT_BOATYARD, 'salt-racks': SALT_FISH_RACKS };

export function buildTwin(set) {
  const scene = SCENES[set.id];
  const leftProps = scene.build();
  const rightProps = applyDifferences(leftProps, scene.differences);
  const differences = scene.differences.map((d) => ({ ...d, spots: differenceSpots(leftProps, rightProps, d) }));
  for (const d of differences) {
    if (!set.kinds.includes(d.kind)) throw new Error(`set ${set.id} does not allow ${d.kind} (${d.id})`);
  }
  return { set, leftProps, rightProps, differences };
}
