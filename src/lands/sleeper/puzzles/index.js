import { mind } from './bass.js'
import { works } from './board.js'
import { cases } from './cases.js'
import { cordsAndStrips } from './cords.js'
import { compartment } from './four.js'
import { gangway } from './gangway.js'
import { nap } from './nap.js'
import { seated } from './seated.js'

/** Every puzzle of the train, from the tail to the front. */
export const puzzles = [cordsAndStrips, mind, gangway, seated, works, cases, nap, compartment]
