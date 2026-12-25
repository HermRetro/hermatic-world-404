import { earth, masonry, timber, backing } from '../../src/lands/kit/paint/matter.js'
import { fittings, growth } from '../../src/lands/kit/paint/fittings.js'

/** Plain ground, walls and timber for benches: what no land has to look like. */
export const look = {
  materials: {
    1: earth(),
    2: masonry(),
    3: timber(),
    4: earth({ floor: ['#a8f4cb', '#52b19b', '#3d4f6e', '#2c3555'] }),
  },
  back: backing(),
  passes: [fittings(), growth({ floor: (b, s) => s.chance() < 0.6 && b.tuft(s.x, s.floor(8), 5) })],
}
