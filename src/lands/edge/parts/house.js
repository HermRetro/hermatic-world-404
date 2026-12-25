import { drawHouse } from '../look/slabs.js'
import { hut } from '../look/index.js'
import { slab } from './slab.js'

// Ori's house, with the ground it stands on: the largest slab there is. One iron pin holds it, from below.
const map = `
::::::%%%%%%%:::::::::::::
::::::%.....%:::::::::::::
::::::%.....%:::::::::::::
::::::.......:::::::::::::
::::::.......:::::::::::::
::::::.......:::::::::::::
##########################
`

/** Its square is the thirteenth of the ground, in the row of the terrace. It leaves once `pin` is out. */
export const house = () =>
  slab({ id: 'house', map, when: 'pin', sink: 20, drift: 64, turn: 1.2, draw: drawHouse, look: hut })
