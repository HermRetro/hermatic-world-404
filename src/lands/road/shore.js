import { frog } from '../kit/parts/creatures/frog.js'
import { floorAt } from '../../trails/atlas.js'
import { bridge } from './bridge.js'
import { fireside } from './fireside.js'
import { flap } from './flap.js'
import { runaway } from './gold.js'
import { passenger } from './passenger.js'

export { sounds, planks, plankAt } from './bridge.js'

// What answers her in the first minutes, round the lake and down to the water under the rocks.

// One falls silent after the other where she runs, and one after the other they begin again.
const croaks = /** @type {any} */ ({ range: 40 })
const choir = [838, 906, 985, 1062, 1128, 1212, 1322].map((x, n) => ({
  ...frog(croaks),
  id: 'frog-' + n,
  x,
  y: Math.round(floorAt(x)),
}))

export const shore = [bridge, flap, choir, fireside, runaway, passenger]
