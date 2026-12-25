import { xOf, yOf } from './where.js'

// Boards she stands on that belong to something: the back of a cupboard door, the side of a wardrobe, a table.
// The piece itself is painted in `furniture/` and shows what carries them; here is only what her feet touch.
const ink = '#1d1229'
const [left, right] = [xOf(97), xOf(112)]
const [top, bottom] = [yOf(59), yOf(75)]
const inside = (s) => s.x > left && s.x < right && s.y >= top && s.y < bottom

// light edge, face, lower part
const wood = ['#ffdcae', '#a55d50', '#6d3945']
const pale = ['#ffe9cf', '#c9906a', '#8a5a52']
const brass = ['#fff0b8', '#d99a4e', '#8a5236']
const iron = ['#d9cfe0', '#6f6680', '#3f3a5e']

/**
 * From which column to which, at which row, and what of. The old page has boards of its own. A test holds them
 * against the maps.
 *
 * @type {[number, number, number, string[]][]}
 */
export const pieces = [
  [12, 15, 14, brass], // the chandelier of Number 11, standing on its rose
  [82, 85, 19, iron], // the street lamp that grows out of a wall
  [91, 94, 13, wood], // the sideboard of Number 3
  [96, 109, 10, wood], // its upper floor
  [117, 119, 16, wood], // the shelf of Number 4
  [146, 151, 8, pale], // the tall clock of the school
  [148, 151, 11, iron], // a locker
  [146, 151, 14, wood], // the bookcase
  [92, 99, 26, pale], // the rack of the post office
  [92, 99, 28, pale],
  [92, 99, 30, pale],
  [92, 99, 32, pale],
  [92, 99, 34, pale],
  [122, 129, 29, wood], // the balcony of the theatre
  [126, 132, 47, wood], // shelves of the lamp shop
  [126, 131, 53, wood],
  [134, 141, 50, wood],
  [126, 136, 74, pale], // the long table
]
const known = new Map()
for (const [from, to, row, tones] of pieces)
  for (let col = from; col <= to; col++) known.set(col + ',' + row, tones)

const pieceAt = (s) => known.get(Math.floor((s.x - xOf(0)) / 16) + ',' + Math.round((s.y - yOf(0)) / 16))

/** The edge of a piece, as wide and as pale as every other edge that carries her. */
function edge(b, s, k, [rim, face, low]) {
  const [x, y] = [s.x - 8, s.y]
  b.d(ink, x, y - 1, 16, 8)
  b.d(low, x, y, 16, 6)
  b.d(face, x, y, 16, 4)
  b.d(rim, x, y, 16, 2)
  for (const side of [-1, 1])
    if (!s.is(side, 0, k.ledge)) b.d(ink, s.x + (side < 0 ? -9 : 8), y - 1, 1, 8)
}

function hinges(b, s, k) {
  const [x, y] = [s.x - 8, s.y]
  b.d(ink, x, y - 1, 16, 8)
  b.d('#8a4d4c', x, y, 16, 6)
  b.d('#a55d50', x, y, 16, 3)
  b.d('#ffd9a8', x, y, 16, 1)
  b.d('#5a3546', x, y + 5, 16, 1)
  for (const side of [-1, 1]) {
    if (s.is(side, 0, k.ledge)) continue
    const u = side < 0 ? x : x + 12
    b.d(ink, u, y - 1, 4, 9)
    b.d('#cfa467', u, y, 3, 6)
    b.d(ink, u + 1, y + 2, 1, 1)
  }
}

/** `fittings` for all boards that are nothing but boards. */
export function joined(fittings) {
  function pass(b, s, k, scene) {
    const plain = !(s.flags & k.ledge) || s.flags & k.climb
    // In the great cupboard the floors are the backs of its doors. They hang in their hinges.
    if (!plain && inside(s)) return hinges(b, s, k)
    const tones = plain ? null : pieceAt(s)
    if (tones) return edge(b, s, k, tones)
    return fittings(b, s, k, scene)
  }
  pass.along = fittings.along
  pass.across = fittings.across
  return pass
}
