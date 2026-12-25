import { piece } from '../../kit/parts/pieces/index.js'
import { timed } from '../parts/timed.js'
import { bent, chimes } from '../look/belfry.js'
import { broken, falls } from './times.js'

// The top storey: arches at both ends, the frame of the bell on the left with two beams to climb, and a hole in
// the roof and another in the floor where something five by five has gone through. She stands on its row 11.
const map = [
  '=========:::::==========',
  '==....................==',
  '==....................==',
  '==.......r............==',
  '==....................==',
  '==...----.............==',
  '........................',
  '........................',
  '.....----...............',
  '........................',
  '........................',
  '=========:::::--------==',
  '=========:::::........==',
]

/** Until T 10 it is the top of the tower. Then it slides off, sails over the valley, and comes down. */
const cols = [
  [10, 26],
  [16, 34],
  [20, 62],
  [24, 92],
  [33, 94],
]
const rows = [
  [11.2, 13],
  [16, 14],
  [20, 17],
  [24, 23],
  [35, 53],
]

// Bent aside when the roof came in, it springs back once there is room again. From it she gets out.
const rafter = timed({
  id: 'rafter',
  from: broken.rafter,
  map: ['--'],
  bare: true,
  draw: bent,
  crumbs: false,
})

export const belfry = piece({
  id: 'belfry',
  corner: [26, 13],
  back: 'belfry',
  map,
  things: { r: rafter },
  draw: chimes,
  ...falls(cols, rows),
})
