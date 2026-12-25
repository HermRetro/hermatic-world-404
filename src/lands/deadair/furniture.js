import { at } from '../kit/place.js'
import { campfire } from '../kit/parts/fire/campfire.js'
import { duct } from './furniture/duct.js'
import { interval } from './furniture/interval.js'
import { solsRoom } from './furniture/sol.js'
import { standBy } from './furniture/standby.js'
import { set } from './parts/set.js'

// A set at the bottom of every place one can fall into, and one wherever the way goes on by turning.
const sets = {
  snow: [88, 91],
  ledge: [51, 59],
  cave: [49, 75],
  foot: [114, 75],
  balcony: [113, 55],
  aerials: [144, 35],
  deck: [124, 15],
}

export const furniture = [
  at(149, 95, campfire({ n: 1 })),
  at(149, 55, campfire({ n: 2 })),
  [standBy, interval, duct, solsRoom],
  Object.entries(sets).map(([name, [col, row]]) => at(col, row, set({ id: 'set-' + name, dx: 8 }))),
]
