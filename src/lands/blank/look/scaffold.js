import { shoe } from '../../../art/joinery.js'
// What stands in front of the sky on both sides of the sheet: planks one board wide on poles, stages, and
// the sill the letters stand on. Wood, because somebody had to put the sky up.
const outline = '#1b1430'
const plank = ['#9f514b', '#6d3945', '#472a3c']
const rim = '#ffcc87'
const pole = ['#472a3c', '#7d4450']
const col0 = -85
const row0 = -120
// Poles stand this far apart, in squares, and reach down no farther than this.
const apart = 9
const longest = 20

const inNought = (c) => (c >= 174 && c <= 180) || (c >= 19 && c <= 25)

const below = (s) => {
  let n = 1
  while (n < longest && s.open(0, n)) n++
  return n
}

function upright(b, x, from, to) {
  b.d(outline, x - 2, from, 5, to - from)
  b.d(pole[0], x - 1, from, 3, to - from)
  b.d(pole[1], x - 1, from, 1, to - from)
  // Where two poles are tied together.
  for (let y = from + 60; y < to - 20; y += 84) {
    b.d(outline, x - 3, y, 7, 5)
    b.d('#c57351', x - 2, y + 1, 5, 1)
    b.d('#c57351', x - 2, y + 3, 5, 1)
  }
}

// The windbreak at the way to the harbour ends above her head: two posts and a beam carry it there.
function gateway(b, x, y) {
  for (const u of [-7, 5]) {
    b.d(outline, x + u - 2, y, 6, 64)
    b.d(pole[0], x + u - 1, y, 4, 64)
    b.d(pole[1], x + u - 1, y, 1, 64)
  }
  b.d(outline, x - 13, y - 3, 26, 9)
  b.d(plank[1], x - 12, y - 2, 24, 7)
  b.d(plank[0], x - 12, y - 2, 24, 2)
  b.d('#c57351', x - 8, y + 1, 1, 2)
  b.d('#c57351', x + 7, y + 1, 1, 2)
}

/** Boards, and what they stand on. The barrel is a board to her feet only, so it is not painted here. */
export function scaffold(b, s, k) {
  const c = s.col - col0
  const r = s.row - row0
  if (c === 199 && r === 36) gateway(b, s.x, s.y)
  if (!(s.flags & k.ledge)) return
  if (r === 53 && c > 100 && c < 130) return
  const { x, y } = s
  const left = !s.is(-1, 0, k.ledge)
  const right = !s.is(1, 0, k.ledge)
  const foot = y + below(s) * 16
  if (r === 40 && s.flags & k.air && c % apart === 0) {
    upright(b, x, y + 5, foot)
  } else if (r > 40 && (left || right)) upright(b, x + (left ? -4 : 4), y + 5, foot)
  // Here the letters themselves are what she stands on.
  if (r === 38 || (r === 36 && inNought(c))) return
  b.d(outline, x - 8, y, 16, 8)
  b.d(plank[2], x - 8, y, 16, 7)
  b.d(plank[1], x - 8, y, 16, 5)
  b.d(plank[0], x - 8, y, 5 + Math.floor(s.chance() * 9), 4)
  b.d(rim, x - 8, y, 16, 1)
  if (s.chance() < 0.6) b.d(outline, x - 6 + Math.floor(s.chance() * 11), y + 1, 1, 6)
  if (left) b.d(outline, x - 8, y, 1, 7)
  if (right) b.d(outline, x + 7, y, 1, 7)
  if (left && s.open(-1, 0)) shoe(b.d, x, y, -1, rim)
  if (right && s.open(1, 0)) shoe(b.d, x, y, 1, rim)
}
scaffold.along = longest
