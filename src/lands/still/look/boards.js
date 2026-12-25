// The stairs of the tower are boards let into its east wall, one over the other. A board that reaches a wall is
// held there by an iron strut; only one that reaches none stands on posts or hangs on cords. What has nothing
// near it at all is falling, and holds itself.
const R = Math.round
const [ink, plank, face, dark, rim] = ['#2a2440', '#d99a5f', '#a8664f', '#6e3f46', '#ffe3a3']
const [iron, shine] = ['#5e5470', '#c99e78']
const tallest = 9

function strut({ d }, x, y, way, long) {
  // From the wall below up to the board, a quarter of a circle.
  for (let i = 0; i <= long; i++) {
    const u = i / long
    const v = R(15 * (1 - Math.sqrt(1 - (1 - u) ** 2)))
    d(ink, x - way * i - 1, y + 7 + v - 1, 3, 4)
  }
  for (let i = 0; i <= long; i++) {
    const u = i / long
    d(i % 5 ? iron : shine, x - way * i, y + 7 + R(15 * (1 - Math.sqrt(1 - (1 - u) ** 2))), 1, 2)
  }
}

function post({ d }, x, from, to) {
  d(ink, x - 3, from, 6, to - from)
  d(dark, x - 2, from, 4, to - from)
  d(plank, x - 2, from, 1, to - from)
}

function cord({ d }, x, from, to) {
  d(ink, x - 1, from, 3, to - from)
  d(shine, x, from, 1, to - from)
}

/** What holds the end of a board on one side, if that end is free. */
function support(b, s, k, side) {
  const { x, y } = s
  let long = 1
  while (s.is(-side * long, 0, k.ledge)) long++
  // The other end is let into a wall and carries it.
  if (!s.open(-side * long, 0)) return
  const stand = x + side * 3
  let [above, below] = [1, 1]
  while (above < tallest && !s.is(0, -above, k.solid | k.ledge)) above++
  while (below < tallest && !s.is(0, below, k.solid | k.ledge)) below++
  if (below < tallest) post(b, stand, y + 6, y + below * 16 + 1)
  else if (above < tallest)
    cord(b, stand, y - (above - 1) * 16 - (s.is(0, -above, k.ledge) ? 9 : 2), y + 1)
}

export function boards() {
  function pass(b, s, k) {
    if (!(s.flags & k.ledge) || s.flags & k.climb) return
    const [l, y] = [s.x - 8, s.y]
    for (const side of [-1, 1]) {
      if (s.is(side, 0, k.ledge)) continue
      if (s.open(side, 0)) support(b, s, k, side)
      else {
        let long = 1
        while (s.is(-side * long, 0, k.ledge)) long++
        strut(b, s.x + side * 8, y, side, Math.min(26, long * 16 - 4))
      }
    }
    b.d(ink, l, y - 1, 16, 9)
    b.d(dark, l, y, 16, 7)
    b.d(face, l, y, 16, 5)
    b.d(plank, l, y, 5 + R(s.chance() * 9), 4)
    b.d(ink, l + 3 + R(s.chance() * 10), y + 1, 1, 6)
    if (s.chance() < 0.4) b.d(ink, l + 12, y + 3)
    for (const side of [-1, 1])
      if (!s.is(side, 0, k.ledge) && s.open(side, 0)) b.d(ink, side < 0 ? l : l + 15, y, 1, 7)
    b.d(rim, l, y, 16, 1)
  }
  pass.along = tallest
  pass.across = 9
  return pass
}
