import { at } from '../../kit/place.js'
import { gust } from '../../kit/parts/currents/winds.js'
import { lever } from '../../kit/parts/switches/lever.js'
import { wheel } from '../parts/wheel.js'

// Puzzle 10. At night a ring of lamps stands in the black lake, and no wheel over it. It is no reflection: a
// seat comes up in the gap of the boards, waits, and goes down again. The lever in the ticket cabin at the bottom
// lets it run by day as well.
export const wheelPuzzle = [
  wheel({ id: 'wheel', col: 199.5, at: 41 }),
  // The same air that tugs at the old pennant still blows west.
  // A narrow band leaves a clean vertical drop without the umbrella.
  at(192, 8, gust({ id:'high-air', w:176, h:80, speed:194, dir:-1, grass:false, free:true, era:'now' })),
  at(215, 53, lever({ id: 'wheel-lever', sets: 'wheel', keep: true, style: 'brass' })),
]

// Puzzle 15. On the old page the same wheel stands upright in a meadow, and its seats carry whoever keeps looking.
export const highSeat = wheel({ id: 'old-wheel', col: 199.5, at: 13, era: 'then' })
