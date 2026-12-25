import { at } from '../../kit/place.js'
import { tell } from '../../kit/parts/folk/talk.js'
import { sparrow } from '../parts/sparrow.js'
import { people } from '../texts.js'

const says = people.luz
const lines = { dull: says.needsKey, hops: says.wound, ticks: says.ticking, sings: says.sparrowSings }

// Puzzle 12: the wind-up bird from the desert, the key from the clockwork, and the note on its foot.
export const bird = [
  at(
    151,
    55,
    sparrow({
      tell(it, w, what) {
        const luz = it.land.things.find((one) => one.name === 'luz')
        if (luz && Math.abs(luz.x - it.x) < 260 && Math.abs(luz.y - it.y) < 60)
          tell(luz, w, { say: lines[what] })
      },
    }),
  ),
]
