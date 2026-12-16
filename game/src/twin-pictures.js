// Builds a tide's twin pictures: the village the coast composer paints for it on the left, the same
// village with every planned change applied on the right, and where each change can be clicked.
import { composeVillage } from './coasts/village-composer.js';
import { planChanges } from './change-planner.js';
import { applyDifferences, differenceSpots } from './difference-kinds.js';

export function buildTwin(tide) {
  const leftProps = composeVillage(tide);
  const sun = leftProps.find((p) => p.id === 'sun');
  if (sun) sun.label = tide.hourKey === 'night' ? 'the moon' : 'the sun';
  const planned = planChanges(tide, leftProps);
  const rightProps = applyDifferences(leftProps, planned);
  const differences = planned.map((d) => ({ ...d, spots: differenceSpots(leftProps, rightProps, d) }));
  return { set: tide, leftProps, rightProps, differences };
}
