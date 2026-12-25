import { deep } from './deep.js'
import { high } from './high.js'
import { middle } from './middle.js'
import { strange } from './strange.js'

/** The pictures of the sixty-four squares of the world, by their ids: `(b) => void`, sixteen by sixteen. */
export const cuttings = { ...deep, ...middle, ...high, ...strange }
