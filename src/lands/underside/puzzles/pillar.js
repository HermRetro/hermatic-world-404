import { ducks } from '../parts/ducks.js'
import { leapfrog } from '../parts/leapfrog.js'

// A pillar shuts the way, and the pond before it is the way round. A frog goes through it every few seconds
// without thinking anything of it, and two ducks have lived on it for years without having met.
const land = { at: [1200, 2564] }
const rows = [5, 9]

export const pillar = [
  leapfrog({ id: 'frog', land, bank: 32.95, middle: 30.6, rows }),
  ducks({ id: 'ducks', land, from: 26, to: 31, rows }),
]
