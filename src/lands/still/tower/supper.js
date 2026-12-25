import { piece } from '../../kit/parts/pieces/index.js'
import { clock } from '../parts/clock.js'
import { guests } from '../parts/guests.js'
import { sixth } from '../parts/sixth.js'
import { table } from '../look/supper.js'
import { falls } from './times.js'

// The middle storey, cut open like a doll's house. Its door on the left leads to the footbridge while the
// tower stands. When the workshop below is gone it sinks onto the stump and stays there with its lamps lit.
export const supperRows = [
  '=========:::::........==',
  '==................----==',
  '==........:::.........==',
  '==.....c..:::.........==',
  '==........:::.--------==',
  '..........:::.........==',
  '......................==',
  '..................----==',
  '.....s................==',
  '=========:::::--------==',
]

/** The row of its roof at a time. */
export const rows = [
  [11.2, 26],
  [16, 36],
]

export const supper = piece({
  id: 'supper',
  corner: [26, 26],
  back: 'supper',
  map: supperRows,
  things: { c: clock({ lift: 0 }), s: [guests(), sixth()] },
  draw: table,
  ...falls([[0, 26]], rows),
})
