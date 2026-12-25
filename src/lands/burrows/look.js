import { linen, materials, oldBrick } from './look/matter.js'
import { walls } from './look/walls.js'
import { passes } from './look/growth.js'

const { earth, ...backs } = walls
// Only the hare's cave and what is wet had other walls than the cellars.
const brick = Object.fromEntries(
  ['rafters', 'row', 'store', 'bark', 'works', 'cellar', 'blanket', 'sleeper'].map((name) => [
    name,
    walls.boots,
  ]),
)

export const look = {
  materials,
  back: earth,
  backs,
  passes,
  // To the west there is only more earth. In the east it ends under the old road, above the waterworks.
  beyond: [
    { at: [-30, 0], size: [30, 100], frays: 'left' },
    { at: [160, 7], size: [24, 13], frays: 'right top' },
    { at: [160, 1], size: [4, 8], frays: 'right top' },
  ],
  // On the old page what the moles have laid is still the brick of the town.
  pages: {
    then: {
      materials: { ...materials, 2: oldBrick, 6: linen },
      backs: { ...backs, ...brick },
      back: walls.boots,
    },
  },
}
