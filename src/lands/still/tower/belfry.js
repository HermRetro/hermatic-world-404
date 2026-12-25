import { piece } from '../../kit/parts/pieces/index.js'
import { bell } from '../parts/bell.js'
import { carillon } from '../parts/carillon.js'
import { crank } from '../parts/crank.js'
import { timed } from '../parts/timed.js'
import { bent, chimes } from '../look/belfry.js'
import { broken, falls } from './times.js'
import { cols, rows } from './way.js'

// The top storey: arches at both ends, the frame of the bell on the left with two beams to climb, and a hole in
// the roof and another in the floor where something five by five has gone through. She stands on its row 11.
export const belfryRows = [
  '=========:::::==========',
  '==....................==',
  '==....................==',
  '==.......r............==',
  '==....................==',
  '==...----.:.:.........==',
  '..........:.:...........',
  '..........:.:...........',
  '.....----.:.:...........',
  '........................',
  '...b..............k.....',
  '=========:::::--------==',
  '=========:::::........==',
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
  map: belfryRows,
  things: { r: rafter, b: bell(), k: [crank(), carillon()] },
  draw: chimes,
  ...falls(cols, rows),
})
