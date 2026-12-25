import { fittings, growth } from '../../kit/paint/fittings.js'
import { frame, lime, planks, shingles } from './built.js'
import { brinks } from './edges.js'
import { buried } from './buried.js'
import { glass } from './glass.js'
import { shore, turf } from './growth.js'
import { basalt } from './rock.js'
import { frames, supports } from './stands.js'
import { wallAt, walls } from './walls.js'

export const look = {
  // 1 rock, 2 lime wash, 3 planks, 4 rock with grass on it, 5 shingles, 6 the glass house's frame.
  materials: { 1: basalt(), 2: lime, 3: planks, 4: basalt({ green: true }), 5: shingles, 6: frame },
  back: walls,
  passes: [
    buried,
    brinks({ wallAt }),
    glass,
    supports,
    growth({ floor: turf, spike: ['#151c39', '#3f4d7c'], spikes: 0.18, roots: 0, stones: 0 }),
    shore,
    fittings({ plank: ['#c57351', '#9f514b', '#6d3945'], cord: '#d48a59' }),
    frames,
  ],
}
