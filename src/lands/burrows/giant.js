import deep from './rooms/deep.js'

// Once he has turned over he lies on his side with his face to the wall: a shoulder like a hill, a hip, an open
// hand, and no sleeve any more in the way to the drop.
const [from, to] = [6, 121]
const [top, bottom] = [84, 99]

/** Where his surface begins from a column on, as rows of the land. Between two entries it stays as it was. */
const surface = [
  [6, 92],
  [7, 91],
  [9, 90],
  [11, 89],
  [14, 90],
  [15, 91],
  [16, 93],
  [19, 92],
  [21, 91],
  [24, 90],
  [32, 89],
  [33, 88],
  [34, 87],
  [42, 88],
  [43, 89],
  [44, 90],
  [51, 91],
  [72, 90],
  [73, 89],
  [81, 90],
  [82, 91],
  // His hand, up to where the fingers begin.
  [83, 92],
  [92, 91],
  [96, 90],
  [99, 89],
  [104, 90],
  [106, 91],
  [109, 92],
]
const rowAt = (col) => surface.filter(([first]) => first <= col).at(-1)[1]
const stuffAt = (col) => (col < 33 ? '@' : col < 35 ? '+' : col < 99 || col > 115 ? '&' : '+')
// Where one looks past him into the bedchamber, one still does.
const beyond = (col) => {
  const room = deep.find(({ at }) => at[0] === Math.floor(col / 40) && at[1] === 4)
  return room?.map.trim().split('\n')[87 - 80][col % 40] === ':'
}
// The roof hangs too low for a shoulder.
const lifted = (col, row) => row === 84 && (col === 32 || col === 33)

const map = Array.from({ length: bottom - top + 1 }, (_, n) => {
  const row = top + n
  let line = ''
  for (let col = from; col <= to; col++) {
    const [now, solid] = [rowAt(col), row >= rowAt(col)]
    // Only what lies on him is his to change, not the roof above.
    line += solid
      ? col > 115
        ? '#'
        : stuffAt(col)
      : lifted(col, row) || row >= Math.min(now, 87)
        ? beyond(col) && row >= 87
          ? ':'
          : '.'
        : ' '
  }
  return line
})

/** Everything that grows on him lies on his surface, however he lies. */
export function follow(land, w) {
  for (const it of land.things) {
    if (!it.him) continue
    const highest = 644 + 16 * 86
    let y = highest
    while (y < land.bottom && !w.plane.filled(it.x, y, y + 1)) y++
    it.y = it.homeY = y
  }
}

/** Lays him on his side, unless somebody is in the way. Answers whether he lies so now. */
export const turnOver = (land, w) => w.plane.put(land, { at: [from, top], map, if: 'wait' })
