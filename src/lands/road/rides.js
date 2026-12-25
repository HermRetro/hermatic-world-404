import { byKey } from '../../trails/atlas.js'
import { barrel } from './vehicles/barrel.js'
import { cage } from './vehicles/cage.js'
import { cart, stones } from './vehicles/cart.js'
import { chain } from './vehicles/chain.js'
import { disc } from './vehicles/disc.js'
import { earth } from './vehicles/earth.js'
import { lantern } from './vehicles/lantern.js'
import { lid } from './vehicles/lid.js'
import { seat } from './vehicles/seat.js'
import { sled } from './vehicles/sled.js'
import { tub } from './vehicles/tub.js'

// The ways through the rock, each from one old mouth or door of the road to the other. The first end is the
// one the vehicle waits at in a new game.
const mouth = (key) => {
  const { trail, x } = byKey.get(key)
  return { trail, x }
}

// Where her feet are on the way, for those that do not go straight down.
const roots = [
  [-2010, 420],
  [-1560, 600],
  [-1240, 612],
  [-1000, 600],
]
const pipe = [
  [1330, 640],
  [1560, 560],
  [1600, 400],
]
const rail = [
  [6150, 110],
  [6000, 150],
  [5800, 190],
  [5600, 210],
  [5440, 235],
  [5280, 250],
  [5060, 258],
  [4740, 305],
  [4300, 285],
  [4060, 235],
]
// How far down the stones hang before the rail.
const hung = [
  [4180, 262],
  [4420, 280],
  [4640, 290],
  [4880, 268],
  [5190, 240],
  [5390, 232],
  [5690, 196],
]

/**
 * A ride between two old places by their names. Beside the options of a ride, `through` lists the points in between.
 * @param {string} id
 * @param {Function} vehicle
 * @param {string} from
 * @param {string} to
 * @param {any} options
 */
function between(id, vehicle, from, to, { through = [], ...more } = {}) {
  const { x, y } = byKey.get(from)
  const way = [...through.map(([u, v]) => ({ x: u, y: v })), mouth(to)]
  return vehicle({ id, x, y, free: true, from: mouth(from), to: way, ...more })
}

export const rides = [
  between('earth', earth, 'main:-14', 'root-hollow:0', { hook: -1, halfway: { x: -1440, y: 340 } }),
  between('seat', seat, 'main:-8', 'root-hollow:6', {
    hook: -1,
    halfway: { x: -784, y: 372, when: 'dug' },
  }),
  between('tub', tub, 'main:4', 'sunken-wharf:0', { halfway: { x: 470, y: 459 } }),
  between('chain', chain, 'main:12', 'sunken-wharf:8', { hook: -1, halfway: { x: 1424, y: 516 } }),
  between('lantern', lantern, 'main:32', 'mirror-grotto:0', { hook: -1, halfway: { x: 3630, y: 436 } }),
  between('lid', lid, 'main:40', 'mirror-grotto:8', { halfway: { x: 4406, y: 500 } }),
  between('cage', cage, 'main:42', 'crystal-deep:0', { hook: -1, halfway: { x: 4732, y: 644 } }),
  between('disc', disc, 'main:50', 'crystal-deep:8', { hook: -1, halfway: { x: 5612, y: 596 } }),
  // These two would lead past two blocks at once. Each stays at its far end until she has come there on foot.
  between('sled', sled, 'main:-19', 'root-hollow:5', { through: roots, held: 'sled' }),
  between('barrel', barrel, 'sunken-wharf:7', 'main:14', {
    through: pipe,
    hook: -1,
    halfway: { x: 1646, y: 484 },
  }),
  between('cart', cart, 'main:57', 'main:35', {
    through: rail,
    held: 'cart',
    halfway: { x: 5060, y: 269 },
  }),
  ...hung.map(([x, y], n) => stones(x, y, 60 + ((n * 23) % 40))),
]
