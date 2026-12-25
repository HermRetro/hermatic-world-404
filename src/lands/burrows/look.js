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
  // On the old page what the moles have laid is still the brick of the town.
  pages: {
    then: {
      materials: { ...materials, 2: oldBrick, 6: linen },
      backs: { ...backs, ...brick },
      back: walls.boots,
    },
  },
}
