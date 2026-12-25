import { kettleDown } from './kettle.js'
import { fourthRope } from './ship.js'
import { silence } from './silence.js'
import { theLid } from './storm.js'

/** Puzzles 9 to 15. */
export const puzzles2 = [kettleDown, fourthRope, theLid, silence].flat(2)
