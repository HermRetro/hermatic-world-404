import { bank, margin, shaft } from './margin.js'
import { besideTheHole, papered } from './fall.js'
import { cliff } from './cliff.js'
import { hall, wordsAsGround } from './fields.js'
import { heap, tunnel } from './heap.js'
import { highLedge } from './round.js'
import { booking, cellar, nobodys, seaside } from './foot.js'
import { underTheHill } from './hill.js'

/** Whatever looks as if it would answer, answers: at least three such things in every room. None is needed. */
export const small = [
  ...besideTheHole,
  ...papered,
  ...margin,
  ...shaft,
  ...bank,
  ...cliff,
  ...heap,
  ...tunnel,
  ...highLedge,
  ...wordsAsGround,
  ...hall,
  ...underTheHill,
  ...booking,
  ...cellar,
  ...nobodys,
  ...seaside,
]
