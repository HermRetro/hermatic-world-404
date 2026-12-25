// A pile of dictionaries, laid down by somebody who wanted to get higher.
const ink = '#0e1530'
const R = Math.round
const cloth = {
  red: ['#9f514b', '#694459'],
  blue: ['#3d4f7c', '#1f2a50'],
  sand: ['#c9a08a', '#9f514b'],
  plum: ['#605878', '#3a3656'],
}
// From below: cloth, how thick, how far it sticks out left and right of the pile, and where its back is.
/** @type {["red" | "blue" | "sand" | "plum", number, number, number, number][]} */
const pile = [
  ['blue', 11, 2, 1, 1],
  ['red', 9, 0, 2, -1],
  ['plum', 8, 1, -1, 1],
  ['sand', 11, -2, 1, 1],
  ['blue', 9, 1, 0, -1],
]

const kind = {
  layer: -2,
  steps: 'wood',
  box: (it) => ({ left: R(it.x) - 16, right: R(it.x) + 16, top: R(it.y) - 48, bottom: R(it.y) }),
  paint(it, b) {
    const x = R(it.x) - 16
    let y = R(it.y)
    for (const [name, thick, out, on, back] of pile) {
      const [tone, shade] = cloth[name]
      const [left, long] = [x - out, 32 + out + on]
      y -= thick
      b.d(ink, left - 1, y - 1, long + 2, thick + 2)
      b.d(tone, left, y, long, thick)
      b.d(shade, left, y + thick - 2, long, 2)
      // The leaves lie open on the side where the back is not.
      const from = back > 0 ? left : left + 3
      b.d('#e4f0f5', from, y + 2, long - 3, thick - 4)
      for (let v = 3; v < thick - 3; v += 2) b.d('#a9bfd6', from, y + v, long - 3, 1)
      const spine = back > 0 ? left + long - 9 : left
      b.d(tone, spine, y, 9, thick)
      b.d('#ffcc87', spine + 2, y + 2, 5, 1)
      b.d('#ffcc87', spine + 2, y + thick - 4, 5, 1)
      b.d('#fff3d6', left, y, long, 1)
    }
  },
}

/** Two squares wide and three high, set down between the two squares it lies on with `dx`. */
export const books = (more = {}) => ({ kind, w: 32, h: 48, free: true, ...more })
