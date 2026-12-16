// How each coast is built, so no two coasts look like the same village re-dressed: the walls, roofs and
// footings of its houses, the quay along the front and the ground the tide goes out over. Houses take the
// styles in turn along the row, so the choice never draws on the tide's seed.
export const COAST_STYLES = {
  'stilt-market': { about: 'plank huts on stilts over the mud', walls: ['planks'], roofs: ['gable'], base: 'stilts', walk: 'planks', ground: 'mud' },
  boatyard: { about: 'tin sheds and barrel roofs on braced piles', walls: ['tin', 'planks', 'tin'], roofs: ['barrel', 'leanTo'], base: 'piles', walk: 'planks', ground: 'mud' },
  'salt-racks': { about: 'shingle-hung houses and hipped roofs over the sand', walls: ['shingle'], roofs: ['hip', 'gable'], base: 'stilts', walk: 'planks', ground: 'sand' },
  'lantern-pier': { about: 'half-timbered houses on braced piles', walls: ['timber'], roofs: ['gable', 'hip'], base: 'piles', walk: 'planks', ground: 'mud' },
  'oyster-beds': { about: 'tin lean-tos by the oyster trestles on the sand', walls: ['tin', 'shingle'], roofs: ['leanTo'], base: 'stilts', walk: 'planks', ground: 'sand' },
  'ferry-slip': { about: 'stucco and mansard roofs on a stone quay, shingle beach', walls: ['stucco'], roofs: ['mansard', 'hip'], base: 'plinth', walk: 'stone', ground: 'shingle' },
  'smokehouse-row': { about: 'crow-stepped brick smokehouses on a stone quay', walls: ['brick'], roofs: ['stepped', 'gable'], base: 'plinth', walk: 'stone', ground: 'mud' },
  'lighthouse-point': { about: 'stone cottages on the rocks below the light', walls: ['stone'], roofs: ['gable'], base: 'rocks', walk: 'stone', ground: 'rock' },
};

export function styleHouses(houses, coastId) {
  const look = COAST_STYLES[coastId];
  houses.forEach((house, i) => {
    house.style = { wall: look.walls[i % look.walls.length], roof: look.roofs[i % look.roofs.length], base: look.base };
  });
}
