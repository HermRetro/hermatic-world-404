import { coachwork, floors, luggage, tinwork } from './coachwork.js'
import { light } from './evening.js'
import { frames } from './frames.js'
import { panels } from './panels.js'
import { shelves } from './shelves.js'
import { earth } from '../../kit/paint/matter.js'
import { growth } from '../../kit/paint/fittings.js'

export const look = {
  materials: {
    // Odile's garden.
    1: earth({
      floor: ['#a9b27a', '#5d8a5e', '#5c344a', '#3a2233'],
      side: ['#6d3f44', '#4b2a3d', '#3a2233'],
      roof: ['#6d3f44', '#4b2a3d', '#3a2233'],
      deep: '#2a1830',
      joint: '#3a2233',
      stones: ['#21162a', '#3a2233', '#5c344a', '#7c4650'],
    }),
    2: coachwork,
    3: floors,
    4: luggage,
    6: tinwork,
  },
  back: panels,
  life: light,
  passes: [
    frames,
    growth({ spikes: 0, roots: 0, stones: 0, floor: (b, s) => b.tuft(s.x, s.floor(8), 5) }),
    shelves,
  ],
}
