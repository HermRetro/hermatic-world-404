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
  fringe: [
    { at: [-30, 0], size: [30, 100], frays: 'left' },
    { at: [-30, 100], size: [190, 14], frays: 'left right bottom' },
    { at: [20, -12], size: [84, 12], frays: 'left right top' },
    { at: [98, -4], size: [28, 4], frays: 'top' },
    { at: [130, -4], size: [34, 4], frays: 'top right' },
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
