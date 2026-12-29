import { at } from '../kit/place.js'
import { still } from '../kit/paint/decor.js'
import { ink } from '../../art/brush.js'
import { note } from '../kit/parts/notes/note.js'
import { square } from '../kit/parts/squares/square.js'
import { crane } from './secrets/crane.js'
import { nest } from './secrets/eggs.js'
import { stair } from './secrets/lanterns.js'
import { ledges } from './secrets/ledges.js'
import { airship } from './secrets/marmalade.js'
import { harbourThen } from './secrets/old.js'
import { nothing } from './secrets/nothing.js'
import { pocket } from './secrets/pocket.js'
import { row } from './secrets/row.js'
import { station } from './secrets/station.js'
import { parlour } from './secrets/wireless.js'
import { touch } from './touch/index.js'

/** The biscuit tin in which Kit has left her page, open, with its lid leaning on it. */
const tin = still(30, 14, (b, w, h) => {
  b.d(ink, 2, 4, 18, h - 4)
  b.d('#2f7f97', 3, 5, 16, h - 6)
  b.d('#6fa9bd', 3, 5, 16, 1)
  b.d('#ead9b4', 6, 8, 10, 3)
  b.d('#e17c50', 9, 9, 4, 1)
  for (let v = 0; v < 11; v++) b.d(ink, 20 + (v >> 2), h - 11 + v, 4, 1)
  for (let v = 0; v < 9; v++) b.d('#6fa9bd', 21 + ((v + 1) >> 2), h - 10 + v, 2, 1)
})
const kitsTin = { layer: -4, paint: (it, b) => tin(b.ctx, Math.round(it.x), Math.round(it.y)) }

/** Whatever can be found here: loose squares and their holes, leaves, and every secret with what it is about. */
export const finds = [
  // Grey snow that has come down from the mast, among the pegged kites.
  at(233, 32, square({ art: 'harbour-3', roam: 60 })),
  // On the sewing table of the loft.
  at(85, 36, note({ id: 'page:nell-5', dx: 20, dy: -24, free: true })),
  at(160, 30, { kind: kitsTin, w: 30, h: 14 }),
  row,
  crane,
  pocket,
  airship,
  parlour,
  stair,
  ledges,
  station,
  harbourThen,
  nest,
  nothing,
  touch,
].flat(3)
