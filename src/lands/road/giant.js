import { cream, ink, peach } from '../../art/brush.js'
import { limb, smooth } from '../kit/behind/marks.js'

// Stilt from close by, as she is in the last scene: two legs that come out of the haze, and an eye as large as a
// window with somebody small in it.
const R = Math.round
const S = Math.sin
const far = '#34304f'
const near = '#443f63'
const rim = '#77708f'

/** One leg behind the bridge. `lift` is how high its foot is over the water. */
export function leg({ d }, x, foot, top, lift, light) {
  const y = foot - lift
  const knee = R(y - 168 + lift * 0.5)
  const back = R(lift * 0.22)
  const thigh = (from, to, wide, u, v) => {
    for (let n = R(from); n < to; n++) {
      const at = R(u + ((v - u) * (n - from)) / (to - from))
      d(ink, x + at - 1 - (wide >> 1), n, wide + 2)
      d(light ? near : far, x + at - (wide >> 1), n, wide)
      d(rim, x + at - (wide >> 1), n, 2)
      // Scales, one ring after the other.
      if (n % 9 === 0) d(ink, x + at - (wide >> 1) + 2, n, wide - 3)
    }
  }
  thigh(top, knee, 9, -14, back)
  thigh(knee, y, 7, back, 0)
  d(ink, x + back - 9, knee - 9, 19, 19)
  d(light ? near : far, x + back - 7, knee - 7, 15, 15)
  d(rim, x + back - 7, knee - 7, 4, 13)
  for (const [u, wide] of [
    [-20, 16],
    [2, 22],
  ]) {
    d(ink, x + u, y - 4, wide, 5)
    d(rim, x + u + 1, y - 3, wide - 3)
  }
  if (lift > 1) return
  for (const u of [-34, -18, 12, 27]) d('#8ca0bd', x + u, foot + 1, 12)
}

// The white of the page around the pupil belongs to the girl who stands in it.
function reflection(d, x, y) {
  d(cream, x - 2, y - 4, 5, 4)
  d(ink, x - 1, y - 3, 1, 1)
  d(ink, x + 1, y - 3, 1, 1)
  d(cream, x - 1, y, 3, 4)
}

/**
 * Her head. `x`, `y` is the tip of the beak, `from` where the neck comes out of the sky, `open` how far the lid is
 * open, `look` where the pupil goes, `holds` what is in the beak: `(x, y) => void`.
 */
export function head(b, { x, y, from, open, look, holds }) {
  const { d, disk } = b
  const [hx, hy] = [x + 176, y - 26]
  const neck = [
    [hx + 40, hy - 40, 36],
    [hx + 74, hy - 130, 30],
    [from.x, from.y - 60, 34],
  ]
  limb(b, ink, neck, 3)
  limb(b, near, neck)
  limb(b, rim, neck, -26, -9)
  // The crest lies back over her neck.
  for (let n = 0; n < 5; n++) b.line(ink, hx + 30, hy - 60 + n * 5, hx + 128, hy - 84 + n * 13, 4)
  for (let n = 0; n < 5; n++) b.line(rim, hx + 30, hy - 60 + n * 5, hx + 126, hy - 84 + n * 13)
  // The beak: two long halves, a little apart when they hold something.
  const long = 128
  for (let u = 0; u < long; u++) {
    const high = 3 + R((u / long) * 25)
    const at = x + u
    const line = y + R((u / long) * -8)
    d(ink, at, line - high - 1, 1, high * 2 + 3)
    d('#e69468', at, line - high, 1, high)
    d('#ffb27e', at, line - high, 1, 2)
    d('#c57351', at, line + 1, 1, high)
    d(ink, at, line)
  }
  disk(ink, hx, hy, 76, 66)
  disk(near, hx, hy, 73, 63)
  disk(far, hx + 8, hy + 14, 62, 46)
  disk(near, hx - 2, hy - 6, 62, 48)
  for (let n = 0; n < 9; n++) d(rim, hx - 40 + n * 9, hy - 57 - R(5 * S((n / 8) * Math.PI)), 7, 2)
  disk(ink, x + 88, y - 19, 5, 2)
  holds?.(x, y)
  // The eye takes up a third of the picture.
  disk(ink, hx - 4, hy - 8, 56)
  disk('#a45658', hx - 4, hy - 8, 53)
  disk('#e17c50', hx - 4, hy - 8, 50)
  disk('#efa855', hx - 4, hy - 8, 45)
  disk('#ffcc87', hx - 6, hy - 11, 37)
  for (let n = 0; n < 24; n++) {
    const a = (n / 24) * Math.PI * 2
    const [c, s] = [Math.cos(a), S(a)]
    b.line('#e17c50', hx - 4 + c * 31, hy - 8 + s * 31, hx - 4 + c * 45, hy - 8 + s * 45)
  }
  const [px, py] = [hx - 4 + R(look[0] * 13), hy - 8 + R(look[1] * 11)]
  disk(ink, px, py, 25)
  disk('#fff5d9', px - 11, py - 12, 6)
  disk(peach, px + 10, py + 11, 2)
  reflection(d, px - 1, py + 3)
  // The lid comes down slowly, like a curtain that has all the time in the world.
  const shut = R(112 * (1 - smooth(open)))
  for (let v = 0; v < shut; v++) {
    const at = v - 56
    const half = R(Math.sqrt(Math.max(0, 56 * 56 - at * at)))
    d(v > shut - 3 ? rim : near, hx - 4 - half, hy - 8 + at, half * 2 + 1)
  }
}
