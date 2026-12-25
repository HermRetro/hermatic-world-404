import { at } from '../../kit/place.js'
import { conduit } from '../parts/conduit.js'
import { control, plugChain } from '../parts/control.js'
import { gauge } from '../parts/gauge.js'
import { house } from '../parts/house.js'
import { beam, footPlate } from '../parts/stroke.js'

// The five things that move a mark, the pipes it goes through, and beside each of them two tubes that say how
// high the water stands: on the left where it comes from, on the right where it goes.
const pipes = [
  conduit({ moves: 'plug', into: 'n', path: [[66.5, 20.3], [66.5, 22.5], [80.8, 22.5], [80.8, 36.6]], falls: true }), // prettier-ignore
  conduit({ moves: 'sluice', into: 'w', collars: 2, path: [[155.5, 60.4], [155.5, 61.5], [168.4, 61.5]], falls: true }), // prettier-ignore
  conduit({ moves: 'pump', into: 'b', collars: 3, along: 'flume', path: [[174.6, 45], [174.6, 43.6], [167.6, 43.6], [167.6, 19], [163.4, 19], [163.4, 2.8], [165.6, 2.8], [165.6, 3.6]] }), // prettier-ignore
  conduit({ moves: 'screw', into: 't', path: [[65.6, 50.5], [62.4, 50.5], [62.4, 38.5], [59, 38.5]], falls: true, collars: 2 }), // prettier-ignore
  conduit({ moves: 'tap', into: 'w', collars: 3, path: [[56.6, 60.5], [56.6, 78], [127.4, 78], [127.4, 75.4]] }), // prettier-ignore
]

const controls = [
  at(71, 11, plugChain({ dx: -4 })),
  at(73, 10, gauge('b')),
  at(74, 10, gauge('n', { dx: 10 })),
  at(102, 15, control('sluice')),
  at(100, 13, gauge('n')),
  at(104, 13, gauge('w')),
  at(172, 56, footPlate({ wide: 9 })),
  at(173, 46, beam({ dy: 3, dx: -4 })),
  at(183, 53, gauge('w')),
  at(185, 53, gauge('b')),
  at(51, 35, control('screw')),
  at(49, 34, gauge('n', { dx: 4, dy: 8 })),
  at(53, 34, gauge('t', { dx: -4, dy: 8 })),
  at(56, 71, control('tap')),
  at(54, 69, gauge('t')),
  at(59, 69, gauge('w', { dx: -5 })),
]

// All four of them together, where everybody arrives. The last has lost its glass.
const wall = [
  at(86, 13, gauge('b', { dy: -12 })),
  at(89, 13, gauge('n', { dy: -12 })),
  at(92, 13, gauge('w', { dy: -12 })),
  at(95, 13, gauge('t', { dy: -12, when: 'home:overflow-2' })),
]

export const works = [house(), pipes, controls, wall]
