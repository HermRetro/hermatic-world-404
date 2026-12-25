// The stairs that hang from the roof of the tunnel, with their carpet and the banister. They were built for
// people who stand the other way round, or for a floor that is no longer there.
const ink = '#0e1530'

/** Every tread of slabs that faces down, in the rows of the tunnel and nowhere else. */
export function stairs() {
  function pass(b, s, k, { land }) {
    if (!(s.flags & k.solid) || s.stuff !== 2 || !s.open(0, 1)) return
    const [c, r] = [s.col - land.col0, s.row - land.row0]
    if (c < 130 || c > 146 || r < 48 || r > 53) return
    const [left, y] = [s.x - 8, s.y + 16]
    b.d('#fff3d6', left, y - 2, 16, 1)
    b.d('#a9a2c0', left, y - 1, 16, 1)
    b.d(ink, left, y, 16, 1)
    // The carpet runs over tread and riser and has kept its colour better than the stone.
    b.d('#6d3f5a', left, y - 5, 16, 3)
    b.d('#9f5b66', left, y - 5, 16, 1)
    for (const side of [-1, 1])
      if (s.open(side, 0)) {
        const x = side < 0 ? left : left + 13
        b.d('#6d3f5a', x, s.y, 3, 14)
        b.d('#9f5b66', side < 0 ? left : left + 15, s.y, 1, 14)
      }
    // Rods, and the rail they hold.
    const long = 19
    for (const u of [3, 11]) {
      b.d(ink, left + u - 1, y + 1, 4, long)
      b.d('#7d7497', left + u, y + 1, 2, long)
      b.d('#a9a2c0', left + u, y + 1, 1, long)
    }
    const rise = (side) => (s.open(side, 0) ? -16 : s.open(side, 1) ? 0 : 16)
    for (let u = 0; u < 16; u++) {
      const lean = u < 8 ? (rise(-1) * (8 - u)) / 16 : (rise(1) * (u - 7)) / 16
      const v = Math.round(y + long + lean)
      b.d(ink, left + u, v - 1, 1, 6)
      b.d('#7d7497', left + u, v, 1, 4)
      b.d('#d5cede', left + u, v + 3, 1, 1)
    }
  }
  pass.along = 3
  pass.across = 1
  return pass
}
