import { xOf, yOf } from './where.js'

// Inside the great cupboard the floors are the backs of its doors. They hang in their hinges, on nothing else.
const ink = '#1d1229'
const [left, right] = [xOf(97), xOf(112)]
const [top, bottom] = [yOf(59), yOf(75)]
const inside = (s) => s.x > left && s.x < right && s.y >= top && s.y < bottom

/** `fittings` everywhere but in the cupboard, where boards are doors. */
export function joined(fittings) {
  function pass(b, s, k, scene) {
    if (!(s.flags & k.ledge) || !inside(s)) return fittings(b, s, k, scene)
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
  pass.along = fittings.along
  pass.across = fittings.across
  return pass
}
