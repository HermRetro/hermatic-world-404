// The old page: dry land. Wherever there is water now lay a meadow, mown in stripes, at the height of the road.
// The Needle and the nest had not been thought of. Columns and rows of the whole land, both ends included.

/** What was different: from, to, first row, last row, and the sign of the map that stood there. */
const then = /** @type {[number, number, number, number, string][]} */ ([
  [17, 59, 28, 39, '#'],
  [80, 112, 28, 39, '#'],
  [143, 238, 28, 59, '#'],
  [278, 283, 28, 39, '#'],
  [296, 332, 28, 39, '#'],
  // Under the meadow there was no room for people without coats either.
  [84, 101, 40, 48, '#'],
  [239, 266, 41, 59, '#'],
  [173, 182, 14, 27, ':'],
  [216, 229, 8, 11, ':'],
]).reverse()

const [wide, tall] = [40, 20]

/** Gives every room that was different its old page. */
export const withOldPage = (rooms) =>
  rooms.map((room) => {
    const [left, top] = [room.at[0] * wide, room.at[1] * tall]
    const signAt = (col, row) =>
      then.find(([a, z, from, to]) => col >= a && col <= z && row >= from && row <= to)?.[4] ?? ' '
    const map = Array.from({ length: tall }, (_, r) =>
      Array.from({ length: wide }, (_, c) => signAt(left + c, top + r)).join(''),
    )
    return map.join('').trim() ? { ...room, then: [{ at: [0, 0], map }] } : room
  })
