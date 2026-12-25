// The old page: noon in the town in the trees. Every board of the Street is there, every door has its ladder, and
// nobody has begun to put one on top of another. Columns and rows are those of the land.
export const doors = [
  [39, 29],
  [90, 32],
  [109, 27],
  [120, 30],
  [149, 33],
  [156, 28],
  [162, 31],
]
const street = 36

const upright = (col, from, to, sign) => ({ at: [col, from], map: Array(to - from + 1).fill(sign) })
const lying = (col, row, wide, sign = '_') => ({ at: [col, row], map: [sign.repeat(wide)] })

const differs = [
  ...doors.flatMap(([col, row]) => [lying(col - 1, row, 3), upright(col, row, street - 1, ';')]),
  // The gaps in the Street.
  lying(31, street, 5),
  lying(73, street + 1, 6),
  lying(113, street, 4),
  // The stair from the market to the loft, a ladder in Old Hollow, and none beside the stump.
  ...[33, 30, 27].map((row, n) => lying(97 + (n % 2) * 2, row, 2, '-')),
  { at: [97, 25], map: ['---'] },
  upright(51, 37, 78, '$'),
  upright(17, 3, 45, ':'),
  lying(17, 5, 1),
  lying(17, street, 1),
  // The finches have no cellar yet, and nobody cut a flap into the floor of the inn.
  upright(96, 36, 39, '#'),
  upright(97, 36, 39, '#'),
  // Nobody has found the door in the last tree yet, or nobody has made one.
  upright(14, 25, 28, '#'),
  upright(15, 25, 28, '#'),
  // With the screen in her hands she cannot jump. So that nobody is shut up under the Hill there are steps up to the
  // meadow, each as high as she walks.
  lying(88, 15, 3, '&'),
  lying(89, 14, 2, '&'),
  lying(90, 13, 1, '&'),
]

/** What of a list lies in a room, counted from its own corner. */
function within({ at: [col, row], map }) {
  const [left, top] = [col * 40, row * 20]
  const rows = map.trim().split('\n')
  const [right, bottom] = [left + rows[0].trim().length, top + rows.length]
  return differs.flatMap(({ at: [c, r], map: signs }) =>
    signs.flatMap((line, j) =>
      [...line].flatMap((sign, i) =>
        c + i >= left && c + i < right && r + j >= top && r + j < bottom
          ? [{ at: [c + i - left, r + j - top], map: [sign] }]
          : [],
      ),
    ),
  )
}

export const withThen = (room) => ({ ...room, then: within(room) })
