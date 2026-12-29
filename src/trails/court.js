import { floorAt } from './atlas.js'
import { sill } from './districts/east/craft.js'

// The gate and the last span of the aqueduct carry people as well as
// water. Art and footing share the upper edge of each beam.
export const gate = { x: 3508, half: 21 }
export const sluiceTop = (ground) => sill({ground}, gate.x, 14) - 47
export const lastSpan = { left: 3544, right: 3630, top: floorAt(3575) - 86 }
