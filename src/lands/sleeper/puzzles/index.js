import { mind } from './bass.js'
import { works } from './board.js'
import { cases } from './cases.js'
import { cordsAndStrips } from './cords.js'
import { compartment } from './four.js'
import { drink } from './drink.js'
import { gangway } from './gangway.js'
import { upperLane } from './lane.js'
import { nap } from './nap.js'
import { seated } from './seated.js'

/** Every puzzle of the train, from the tail to the front. */
export const puzzles = [
  cordsAndStrips,
  mind,
  gangway,
  seated,
  upperLane,
  drink,
  works,
  cases,
  nap,
  compartment,
]
