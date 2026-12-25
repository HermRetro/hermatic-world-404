// Where a floor of the tower was, its beams still stick out of the wall, and a wall that was broken off
// ends in single stones and not in a cut.
const [ink, dark, face, light] = ['#2a2440', '#7e6258', '#b8926f', '#ffe3a3']

export function hinges() {
  return function pass(b, s, k) {
    if (!(s.flags & k.solid) || s.stuff !== 2) return
    if (s.open(0, -1) || !s.is(0, -1, k.solid)) {
      // Loose stones on a crown that nobody walks on.
      if (s.open(-1, 0) && s.open(1, 0)) b.d(light, s.x - 5, s.y - 2, 6, 2)
    }
    if (!s.open(0, 1) || s.chance() > 0.24) return
    const wide = 5 + Math.round(s.chance() * 6)
    const long = 3 + Math.round(s.chance() * 3)
    b.d(ink, s.x - 6, s.y + 16, wide + 2, long + 1)
    b.d(dark, s.x - 5, s.y + 16, wide, long)
    b.d(face, s.x - 5, s.y + 16, 2, long)
  }
}

const [wall, worn, lit] = ['#352d49', '#423852', '#8b7873']
const reach = [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5]

/** How many squares farther out than here the wall ends in another row. */
function beyond(s, k, side, dr) {
  const ends = (n) =>
    s.open(n * side, dr) && !s.is(n * side, dr, k.air) && s.is((n + 1) * side, dr, k.air)
  return reach.find(ends) ?? 0
}

// Under it the lowest stones hang down as far as each of them likes.
function hanging(b, s) {
  for (let u = -8; u < 8; u += 4) {
    const x = s.x + u
    const long = Math.round(Math.max(1, 4 + 2.4 * Math.sin(x * 0.13) + 2 * Math.sin(x * 0.41 + 2)))
    b.d(u % 8 ? wall : worn, x, s.y + 16, 4, long)
    b.d(lit, x, s.y + 15 + long, 4, 1)
  }
}

/** Where the wall behind a cave ends and the open air begins, it is broken and not cut. */
export function frayed() {
  function pass(b, s, k, scene) {
    if (s.flags & (k.solid | k.air | k.hidden)) return
    const { land } = scene
    const col = s.col - land.col0
    // The tower was built, its windows have straight sides.
    if (land.id !== 'still' || (col > 25 && col < 52)) return
    if (s.is(0, 1, k.air)) hanging(b, s)
    for (const side of [-1, 1]) {
      if (!s.is(side, 0, k.air)) continue
      const edge = s.x + side * 8
      const [over, under] = [beyond(s, k, side, -1), beyond(s, k, side, 1)]
      for (let v = 0; v < 16; v += 2) {
        const y = s.y + v
        // From the middle of this row to the middle of the next one it runs straight.
        const slope = 16 * (v < 8 ? over * ((7 - v) / 16) : under * ((v - 7) / 16))
        const chips = 4 + 2.4 * Math.sin(y * 0.11) + 2 * Math.sin(y * 0.37 + 1)
        const long = Math.round(Math.max(0, slope) + chips)
        if (long < 1) continue
        const from = side > 0 ? edge : edge - long
        b.d(v % 6 ? wall : worn, from, y, long, 2)
        b.d(lit, side > 0 ? edge + long - 1 : from, y, 1, 2)
      }
    }
  }
  pass.across = 6
  pass.along = 2
  return pass
}
