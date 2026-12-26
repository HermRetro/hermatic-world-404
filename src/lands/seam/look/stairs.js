import { shoe } from '../../../art/joinery.js'
import { colOf, rowOf } from '../place.js'
import { iron } from './passes.js'
import { ink } from './tones.js'

// Winding stairs, or what is left of them: an iron post, and treads that reach out from it to one side and the
// other. She sees them from the side, and nothing here stands on air.
const page = (scene) => scene.page ?? 'now'

/** The posts: `[col, top, bottom]`, on the western edge of that column, the floor is below `bottom`. */
export function posts(list) {
  function pass(b, s, k, scene) {
    if (page(scene) !== 'now' || s.flags & k.solid) return
    const [c, r] = [colOf(s.x), rowOf(s.y)]
    const one = list.find(([col, top, bottom]) => c === col && r >= top && r <= bottom)
    if (!one) return
    const x = s.x - 8
    const from = r === one[1] ? 6 : 0
    b.d(ink, x - 4, s.y + from, 8, 16 - from)
    b.d(iron[0], x - 3, s.y + from, 6, 16 - from)
    b.d(iron[1], x - 2, s.y + from, 2, 16 - from)
    if (from) {
      b.disk(ink, x, s.y + 4, 5)
      b.disk(iron[2], x, s.y + 4, 4)
      b.d('#ffcc87', x - 2, s.y + 2, 2, 2)
    }
    if (r % 3 === 1) {
      b.d(ink, x - 5, s.y + 9, 10, 4)
      b.d(iron[1], x - 4, s.y + 10, 8, 2)
    }
    if (r === one[2]) {
      b.d(ink, x - 9, s.y + 9, 18, 7)
      b.d(iron[1], x - 8, s.y + 10, 16, 1)
      b.d(iron[0], x - 8, s.y + 11, 16, 5)
    }
  }
  pass.along = 1
  pass.across = 1
  return pass
}

/** The treads: boards of the map beside one of these posts, each on an iron arm that grows out of it. */
export function treads(list, { tones, rim }) {
  function pass(b, s, k) {
    if (!(s.flags & k.ledge)) return
    const [x, y] = [s.x - 8, s.y]
    const [c, r] = [colOf(s.x), rowOf(s.y)]
    const post = list.find(([col, top, bottom]) => Math.abs(col - c) < 6 && r >= top && r <= bottom)
    if (post) {
      const from = x + (post[0] - c) * 16
      for (let u = 0; u < 16; u++) {
        const far = Math.abs(x + u - from)
        const high = Math.round(17 - far * 0.42)
        if (high < 1) continue
        // An open arm: only its lower edge and the piece next to the post are solid.
        const thick = far < 7 ? high : Math.min(high, 3)
        b.d(ink, x + u, y + 6 + high - thick, 1, thick + 1)
        b.d(iron[1], x + u, y + 6 + high - thick, 1, Math.max(1, thick - 1))
      }
    }
    b.d(ink, x, y - 1, 16, 8)
    b.d(tones[1], x, y, 16, 6)
    b.d(tones[0], x, y, 5 + Math.round(s.chance() * 9), 3)
    b.d(tones[2], x, y + 5, 16, 1)
    b.d(rim, x, y, 16, 1)
    if (s.chance() < 0.4) b.d(ink, x + 4 + Math.round(s.chance() * 8), y + 2, 1, 3)
    for (const side of [-1, 1])
      if (!s.is(side, 0, k.ledge) && s.open(side, 0)) {
        b.d(ink, side < 0 ? x : x + 15, y - 1, 1, 8)
        shoe(b.d, s.x, y, side, rim)
      }
  }
  pass.along = 2
  pass.across = 1
  return pass
}
