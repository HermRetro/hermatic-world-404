import { arrival } from './arrival.js'
import { kiteOfTheField } from './field.js'
import { kettleDown } from './kettle.js'
import { fourthRope } from './ship.js'
import { silence } from './silence.js'
import { skysMast } from './sky.js'
import { theLid } from './storm.js'
import { withoutFlag } from './whale.js'

/** Puzzles 9 to 15. */
export const puzzles2 = [
  kettleDown,
  fourthRope,
  theLid,
  silence,
  skysMast,
  withoutFlag,
  arrival,
  kiteOfTheField,
].flat(2)
