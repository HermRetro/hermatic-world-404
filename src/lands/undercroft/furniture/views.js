import { at } from '../../kit/place.js'
import { eye } from '../parts/eye.js'
import { neighbour } from '../parts/neighbour.js'
import { outside } from '../parts/outside.js'
import { painted } from '../parts/painted.js'
import { piano } from '../parts/piano.js'
import { swimmer } from '../parts/swimmer.js'
import { tube } from '../parts/tube.js'

// What moves in the walls and behind the panes: the evening of the fall, the post on its way, whoever lives across.
export const views = [
  outside('three', 'moon'),
  outside('eleven', 'rain'),
  outside('school', 'leaves'),
  outside('post', 'snow'),
  outside('inn', 'guest'),
  outside('shop', 'lamps'),
  at(94, 49, neighbour({ id: 'neighbour' })),
  // Out of the post office, down to the lane and along it to the shop; west under the gate and over the bath.
  tube(0, [100, 24], [107, 24]),
  tube(4, [103, 44], [96, 44], [96, 46], [86, 46], [86, 44], [80, 44]),
  tube(9, [79, 53], [70, 53]),
  tube(16, [120, 45], [125, 45], [125, 43], [133, 43]),
  tube(26, [39, 31], [29, 31], [29, 29], [10, 29], [10, 27]),
  tube(34, [35, 44], [26, 44], [26, 42], [21, 42]),
  swimmer(),
  painted(),
  at(65, 72, piano({ dx: 8 })),
  // The head
  at(54, 94, eye(50, 44, { id: 'lower-eye', when: 'statue', late: 1.6, dx: 11 })),
  at(56, 89, eye(26, 9, { id: 'upper-eye', when: 'statue', dx: 14, dy: -1 })),
]
