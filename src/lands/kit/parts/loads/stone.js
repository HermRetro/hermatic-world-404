import { ink, plum, violet, rose, peach, cream } from '../../../../art/brush.js'
import { plot } from './pictures.js'
import { load } from './load.js'

const boulder = [
  '....KKKKKKK.....',
  '..KKPPPPCPPKK...',
  '.KPPRVVPPVVRPK..',
  'KPRVVVVVVVVVVRK.',
  'KRVVVDVVVVVDVVVK',
  'KVVVVVDVVVVDDVDK',
  'KVVVVVDDVVVVDVDK',
  'KDVVVVVDVVVVVDDK',
  'KDVVDVVVVVVVVDDK',
  'KDDVVDVVVVVVDDBK',
  'KBDDVVVVVVVDDBBK',
  '.KBDDDDDDDDDBBK.',
  '.KKBBBBBBBBBKK..',
  '...KKKKKKKKK....',
]
const paintStone = (b) =>
  plot(b, boulder, { K: ink, P: peach, C: cream, R: rose, V: violet, D: plum, B: '#242644' })

/** A heavy stone. It sinks, drags her down with it, and lands hard enough to break what is cracked. */
export const stone = (more = {}) =>
  load({ name: 'stone', w: 16, h: 14, weight: 2, paint: paintStone, solid: true, ...more })
