import { decor } from '../../kit/paint/decor.js'
import { lamp, snail, wood } from '../look/colours.js'

// What makes the room under the hill somebody's room: a picture on the wall, and a pair of boots by the door.
const ink = '#0e1226'
const R = Math.round

/** The hill, cut open, with this room in it and this picture on its wall, and so on. */
function hill({ d }, x, y, w) {
  const h = R(w * 0.72)
  d(ink, x - 1, y - 1, w + 2, h + 2)
  d(wood[3], x, y, w, h)
  if (w < 6) return
  d(wood[4], x, y, w, 1)
  const [left, top, wide, high] = [x + 2, y + 2, w - 4, h - 4]
  d('#a98a94', left, top, wide, high)
  d('#e9b98c', left, top + R(high * 0.34), wide, R(high * 0.2))
  for (let u = 0; u < wide; u++) {
    const v = R(high * (0.42 + 0.34 * Math.abs((2 * u) / wide - 1) ** 2))
    d('#34405f', left + u, top + v, 1, high - v)
  }
  const m = left + (wide >> 1)
  d(wood[1], m - R(wide * 0.18), top + R(high * 0.16), 1, R(high * 0.3))
  d('#4d6078', m - R(wide * 0.18) - 2, top + R(high * 0.1), 5, 2)
  d(lamp[4], m + R(wide * 0.16), top + R(high * 0.26), 1, 1)
  // The room has a light on, and on its wall hangs what else should hang there.
  const inner = R(w * 0.36)
  const [rx, ry] = [m - (inner >> 1), top + high - R(inner * 0.72) - 3]
  d('#5b3142', rx - 2, ry - 2, inner + 4, R(inner * 0.72) + 4)
  hill({ d }, rx, ry, inner)
}

const framed = decor({
  w: 44,
  h: 46,
  paint(b) {
    b.line(ink, 13, 17, 21, 12)
    b.line(ink, 30, 17, 22, 12)
    b.d(snail[3], 21, 11, 2, 2)
    hill(b, 3, 17, 38)
  },
})
/** Hangs on its nail, in the square it is set down in. */
export const picture = (rest = {}) => ({ kind: framed, w: 38, h: 34, free: true, ...rest })

const boot = ({ d }, x, tone, light) => {
  d(ink, x - 1, 1, 11, 21)
  d(ink, x + 8, 13, 7, 9)
  d(ink, x + 14, 15, 3, 7)
  d(ink, x - 2, 20, 20, 4)
  d(tone, x, 4, 9, 16)
  d(tone, x + 8, 14, 6, 6)
  d(tone, x + 13, 16, 3, 4)
  // Turned down at the top, laced in front, and mud on the sole.
  d(light, x - 1, 2, 11, 3)
  d(ink, x + 1, 2, 7)
  d(light, x + 1, 6, 1, 12)
  d(light, x + 9, 14, 4)
  for (let v = 7; v < 14; v += 2) d(wood[4], x + 6, v, 3)
  d(wood[0], x - 1, 21, 18, 2)
  d('#4d6078', x + 2, 22, 5)
  d('#4d6078', x + 11, 22, 3)
}
const pair = decor({
  w: 40,
  h: 24,
  paint(b) {
    boot(b, 3, wood[1], wood[2])
    boot(b, 19, wood[2], wood[3])
  },
})
/** Somebody's boots. They have been put down side by side, and are as tall as a chair. */
export const boots = (rest = {}) => ({ kind: pair, w: 36, h: 22, ...rest })
