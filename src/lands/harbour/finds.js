import { at } from '../kit/place.js'
import { note } from '../kit/parts/notes/note.js'
import { square } from '../kit/parts/squares/square.js'
import { crane } from './secrets/crane.js'
import { nest } from './secrets/eggs.js'
import { stair } from './secrets/lanterns.js'
import { ledges } from './secrets/ledges.js'
import { airship } from './secrets/marmalade.js'
import { harbourThen } from './secrets/old.js'
import { pocket } from './secrets/pocket.js'
import { row } from './secrets/row.js'
import { station } from './secrets/station.js'
import { parlour } from './secrets/wireless.js'

/** Whatever can be found here: loose squares and their holes, leaves, and every secret with what it is about. */
export const finds = [
  // Grey snow that has come down from the mast, among the pegged kites.
  at(232, 32, square({ art: 'harbour-3', roam: 60 })),
  // On the sewing table of the loft.
  at(85, 36, note({ id: 'page:nell-5', dy: -22 })),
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
].flat(3)
