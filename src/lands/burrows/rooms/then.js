// The cellars of the town that stood here: the same rooms in swept brick, with straight floors, and in some
// places a stair, a pillar or a bed where there is none today.
const empty = (wide, tall) => Array(tall).fill('.'.repeat(wide))
const full = (wide, tall) => Array(tall).fill('='.repeat(wide))

/** The room as it is today, but laid in brick. What is open stays open, and over row `free` no root grows. */
const laid = (room, free = 0) => ({
  at: [0, 0],
  map: room.map
    .trim()
    .split('\n')
    .map((row, n) =>
      [...row]
        .map((sign) => (sign === '@' ? (n < free ? '.' : '=') : '#%&'.includes(sign) ? '=' : ' '))
        .join(''),
    ),
})

/** A solid stair of `long` squares from a place on, up to the right with `way` -1 and down to it with 1. */
function stair(col, row, long, way) {
  const list = []
  for (let n = 0; n < long; n++) {
    const [c, r] = [col + n, row + n * way]
    list.push({ at: [c, r - 4], map: empty(1, 4) })
    list.push({ at: [c, r], map: [way > 0 ? ']' : '['] })
    list.push({ at: [c, r + 1], map: full(1, 2) })
  }
  return list
}

/** What of these pieces lies within a room; the rest belongs to the room above or below. */
const within = (pieces) =>
  pieces
    .map(({ at: [c, r], map }) => ({
      at: [c, Math.max(0, r)],
      map: map.filter((_, n) => r + n >= 0 && r + n < 20),
    }))
    .filter(({ map }) => map.length)

// Round the pillar of the hall goes a stair of single steps, from one floor to the next.
const steps = [2, 5, 11, 14, 17, 20, 26, 29, 32]
const spiral = [
  ...steps.map((r, n) => ({ at: [n % 2 ? 42 : 34, r], map: ['-----'] })),
  { at: [32, 8], map: ['-'.repeat(17)] },
  { at: [32, 23], map: ['-'.repeat(17)] },
]

const bed = (from, to) => [
  { at: [from, 7], map: empty(to - from, 5) },
  { at: [from, 12], map: Array(5).fill('+'.repeat(to - from)) },
]

/** What differs there besides the brick, by the room's column and row. */
const differs = {
  // The porter's lodge has a level floor.
  '3,0': [{ at: [13, 14], map: empty(6, 1) }],
  '1,1': spiral,
  // The way out: through four clean bricks and down to the corridor.
  '0,3': [{ at: [14, 3], map: empty(3, 3) }, ...stair(14, 6, 10, 1)],
  // The whole stair stands, from the boots up into the cellar, and beside it a cage goes up to the pantry.
  '3,2': [{ at: [20, 16], map: full(3, 1) }, ...within(stair(11, 31, 16, -1))],
  '3,3': [{ at: [7, 1], map: empty(3, 11) }, ...within(stair(11, 11, 16, -1))],
  // The step the sign speaks of.
  '3,4': [
    { at: [16, 12], map: full(6, 8) },
    { at: [19, 11], map: full(3, 1) },
  ],
  '0,4': bed(6, 40),
  '1,4': bed(0, 40),
  '2,4': bed(0, 36),
}

/** Gives a room its old page. The hare's cave was a cave then as well. */
export const withThen = (room) => {
  const name = String(room.at)
  if (name === '0,0') return room
  return { ...room, then: [laid(room, name === '1,1' ? 36 : 0), ...(differs[name] ?? [])] }
}
