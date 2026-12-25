import { drift, speck } from '../../kit/paint/raster.js'
import { chain } from '../../kit/parts/rides/art.js'

const css = (n) => `rgb(${n & 255},${(n >> 8) & 255},${(n >> 16) & 255})`

// Whatever was built here hangs from something, stands in a frame or is tied to a bar.
const ink = '#0e1530'
const slab = { face: '#3a3656', light: '#605878', rim: '#a9a2c0' }
const wire = { light: '#a9a2c0', face: '#605878', dark: '#3a3656', deep: '#242644' }
const reach = 24

/** Boards of material 3 that lie free in the air hang from the roof by a chain at each end. */
export function hung() {
  function pass(b, s, k) {
    if (!(s.flags & k.solid) || s.stuff !== 3 || !s.open(0, -1) || !s.open(0, 1)) return
    const side = s.open(-1, 0) ? -1 : s.open(1, 0) ? 1 : 0
    if (!side) return
    let up = 1
    while (up < reach && s.open(0, -up)) up++
    if (up === reach) return
    const x = s.x + side * 3
    const from = s.y - (up - 1) * 16
    chain(b, x, from - 3, s.y + 2, 0, wire)
    b.d(ink, x - 4, from - 4, 9, 7)
    b.d(slab.light, x - 3, from - 3, 7, 4)
    b.d(slab.rim, x - 3, from - 3, 7, 1)
    b.d(ink, x - 3, s.y - 2, 7, 8)
    b.d(wire.light, x - 2, s.y - 1, 5, 3)
  }
  pass.along = reach
  pass.across = 1
  return pass
}

/** Where a room with a wall behind it meets open air there is a frame, so that no wall ends in a cut. */
export function jambs() {
  function pass(b, s, k) {
    if (s.flags & k.solid) return
    // Above and below one another they are kept apart by a dark beam at the back.
    for (const [down, y] of [
      [-1, s.y - 3],
      [1, s.y + 13],
    ]) {
      if (s.flags & k.air || !s.is(0, down, k.air)) continue
      b.d(ink, s.x - 8, y, 16, 6)
      b.d('#242644', s.x - 8, y + 1, 16, 4)
      b.d('#3a3656', s.x - 8, y + 1, 16, 1)
    }
    for (const side of [-1, 1]) {
      if (s.flags & k.air || !s.is(side, 0, k.air)) continue
      const x = s.x + side * 8 - 5
      const [roof, floor] = [!s.open(0, -1), !s.open(0, 1)]
      const from = s.y - (roof ? 8 : 0)
      const long = 16 + (roof ? 8 : 0) + (floor ? 8 : 0)
      b.d(ink, x - 1, from, 12, long)
      b.d(slab.face, x, from, 10, long)
      b.d(slab.light, x, from, 3, long)
      b.d(slab.rim, x, from, 1, long)
      if (s.row % 2) b.d(ink, x, s.y + 7, 10, 1)
      if (roof) {
        b.d(ink, x - 5, s.y - 2, 20, 7)
        b.d(slab.light, x - 4, s.y - 1, 18, 5)
        b.d(slab.rim, x - 4, s.y - 1, 18, 1)
      }
      if (floor) {
        b.d(ink, x - 4, s.y + 11, 18, 6)
        b.d(slab.light, x - 3, s.y + 12, 16, 5)
        b.d(slab.rim, x - 3, s.y + 12, 16, 1)
      }
    }
  }
  pass.along = 1
  pass.across = 1
  return pass
}

/** The holes in the roof of the land: the wall of the rock above frays out into the open air over some rows. */
export function mouths(wall) {
  const long = 7 * 16
  function pass(b, s, k, { land }) {
    if (s.row !== land.row0 || !(s.flags & k.air)) return
    const sides = [-1, 1].map((way) => {
      let n = 1
      while (n < 5 && s.open(way * n, 0)) n++
      return s.x + way * (n * 16 - 8)
    })
    for (let v = 0; v < long; v += 2) {
      // Scraps of it hang down farther here and there.
      const gone = v / long
      for (let u = -8; u < 8; u += 2) {
        const [x, y] = [s.x + u, s.y + v]
        const thread = drift(x * 0.06, y * 0.02, 33) * 0.7 + speck(x >> 1, y >> 1, 34) * 0.3
        if (thread < gone * 1.1 - 0.06) continue
        const gap = Math.min(x - sides[0], sides[1] - x)
        b.d(css(wall.tone(x, y, gap * 1.5)), x, y, 2, 2)
      }
    }
  }
  pass.along = 8
  pass.across = 5
  return pass
}

/** A rope that begins in an opening is tied to an iron bar from one side of it to the other. */
export function anchors() {
  function pass(b, s, k) {
    if (!(s.flags & k.climb) || s.is(0, -1, k.climb) || !s.open(0, -1)) return
    const [left, right] = [-1, 1].map((way) => {
      let n = 1
      while (n < 5 && s.open(way * n, 0)) n++
      return n
    })
    if (left === 5 || right === 5) return
    const from = s.x - left * 16 + 5
    const long = (left + right) * 16 - 10
    b.d(ink, from, s.y + 1, long, 5)
    b.d(wire.face, from, s.y + 2, long, 3)
    b.d(wire.light, from, s.y + 2, long, 1)
    b.d(ink, s.x - 4, s.y - 1, 8, 9)
    b.d(wire.light, s.x - 3, s.y, 6, 2)
  }
  pass.along = 1
  pass.across = 5
  return pass
}
