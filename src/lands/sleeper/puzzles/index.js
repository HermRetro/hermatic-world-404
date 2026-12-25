import { mind } from './bass.js'
import { works } from './board.js'
import { cases } from './cases.js'
import { cordsAndStrips } from './cords.js'
import { nap } from './nap.js'

/** Every puzzle of the train, from the tail to the front. */
export const puzzles = [cordsAndStrips, mind, works, cases, nap]
