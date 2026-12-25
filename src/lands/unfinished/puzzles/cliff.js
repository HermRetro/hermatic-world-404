import { at } from '../../kit/place.js'
import { col, row } from '../look/place.js'
import { bothWays } from '../parts/arrow.js'
import { tick } from '../parts/tick.js'

// 2. Over the step. The pot seems to be the price for the stair, but its ring is in reach from the top as well.
const top = { left: col(50), right: col(58) + 6, y: row(26) }
const stairOf = (land) => land.things.find((it) => it.name === 'stair')

export const cliff = [
  at(56, 27, bothWays({ dx: 2, dy: -2, long: 30 })),
  at(
    61,
    27,
    tick({
      id: 'over-the-step',
      dx: 26,
      dy: 10,
      once(w, it) {
        const { real } = stairOf(it.land)
        const was = it.stood
        it.stood = real
        const { x, y } = w.hero
        return was && !real && y <= top.y + 2 && x > top.left && x < top.right
      },
    }),
  ),
]
