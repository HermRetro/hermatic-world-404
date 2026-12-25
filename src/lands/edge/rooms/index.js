import * as border from './border.js'
import * as caves from './caves.js'
import * as far from './far.js'
import * as road from './road.js'
import * as terrace from './terrace.js'
import { then } from './then.js'

const [wide, tall] = [6, 5]
const built = [road, caves, terrace, far, border].flatMap((one) => Object.values(one))
const air = Array(20).fill(':'.repeat(40))
const at = (col, row) =>
  built.find((one) => one.at[0] === col && one.at[1] === row) ?? {
    at: [col, row],
    map: air,
    // Down there it is quiet; up here goes the wind.
    ...(row > 2 && { air: 'white' }),
    // The sky goes on to the right, and below is the White.
    fine: ['edge 39,0', 'edge 0,19'],
  }

/** All rooms. Where nothing stands there is a room of open air: without one there would be rock. */
export const rooms = Array.from({ length: wide * tall }, (_, n) => {
  const room = at(n % wide, Math.floor(n / wide))
  const old = then[room.at.join()]
  return old ? { ...room, then: old } : room
})
