import { ink } from '../../../art/brush.js'
import { breathOf } from './breath.js'

// What makes a hill a face. All of it is drawn on him; nothing of it can be stood on.
const R = Math.round
const [deep, fold, skin, warm, light] = ['#5a2f4c', '#7a3f49', '#9f514b', '#c57351', '#ed965b']
const hair = ['#54303f', '#7b4442', '#a65d4a', '#d08a5c']

/** A line that is thick in the middle and runs out at both ends, along `bow(v)` for v from -1 to 1. */
function crease(b, tone, x, y, half, thick, bow) {
  for (let u = -half; u <= half; u++) {
    const v = u / half
    const w = Math.max(1, R(thick * (1 - v * v)))
    b.d(tone, x + u, y + R(bow(v)), 1, w)
  }
}

/** Bristles side by side. */
function brush(b, x, y, half, long, lean) {
  for (let u = -half; u <= half; u++) {
    const v = u / half
    const n = Math.abs((u * 7 + 60) % 5)
    const tall = R(long * (1 - v * v * 0.7) * (0.75 + n * 0.08))
    b.line(hair[n % 4], x + u, y - R(3 * (1 - v * v)), x + u + lean * tall * 0.35, y + tall, 1)
  }
}

const parts = {
  /** The eye that is towards her, shut, its brow, the wing of his nose, and a smile that is mostly beard. */
  face(it, b, level, screwed) {
    const { x, y } = it
    const lift = R(level * 1.4 + 5 * screwed)
    // The lid, as large as she is, in the hollow beside his nose.
    const [ex, ey] = [x - 38, y + 40]
    const tight = R(3 * screwed)
    b.disk(fold, ex, ey, 23, 14 - tight)
    b.disk(skin, ex, ey - 1, 22, 13 - tight)
    b.disk(warm, ex - 1, ey - 3, 19, 9)
    b.disk(light, ex - 5, ey - 7, 9, 3)
    crease(b, deep, ex, ey + 2, 22, 4, (v) => 8 * (1 - v * v))
    for (const v of [-0.8, -0.45, -0.1, 0.25, 0.6]) {
      const [u, w] = [ex + v * 21, ey + 5 + 8 * (1 - v * v)]
      b.line(deep, u, w, u + v * 5 - 1, w + 7, 2)
    }
    crease(b, fold, ex, ey + 25 - 2 * tight, 15, 2 + tight, (v) => 4 * (1 - v * v))
    brush(b, ex - 2, ey - 22 + 2 * tight, 19, 10, -1)
    // The tip of his nose is round, whatever the ground under her feet has to be.
    b.disk('#b0624e', x + 20, y - 44, 18, 19)
    b.disk(warm, x + 17, y - 48, 16, 17)
    b.disk('#d08256', x + 13, y - 56, 11, 9)
    // The wing of the nose. It widens a little when he draws.
    const [nx, ny] = [x + 26, y - 4]
    crease(b, deep, nx - 7, ny - 8, 10, 3, (v) => 7 * v * v)
    b.disk(deep, nx + 3, ny + 3, 7 + lift, 4)
    b.disk(ink, nx + 4, ny + 3, 5 + lift, 3)
    // A cheek that is warm from sleeping.
    b.disk('#b85a50', x + 14, y + 50, 17, 9)
    b.disk('#c9665a', x + 12, y + 48, 11, 5)
    // The corner of a mouth.
    crease(b, deep, x + 48, y + 36, 15, 3, (v) => 5 * (1 - v * v) - 4 * v)
  },
  /** A shell of an ear round the mouth of the root. */
  ear(it, b) {
    const { x, y } = it
    const v = y - 22
    b.disk(ink, x + 1, v, 29, 33)
    b.disk(skin, x + 1, v, 28, 32)
    b.disk(warm, x, v - 1, 26, 29)
    b.disk(light, x - 2, v - 14, 17, 13)
    b.disk(warm, x, v - 6, 21, 21)
    b.disk(fold, x + 1, v + 1, 20, 23)
    b.disk(skin, x + 3, v + 5, 17, 18)
  },
  /** The thumb and the cuff of a mitten that lies on his chest. */
  mitten(it, b) {
    const { x, y } = it
    for (let v = 0; v < 40; v++) {
      const w = R(1.5 * Math.sin(v * 0.4))
      b.d('#3b2434', x - 24 + w, y + 14 + v, 1, 1)
      b.d(v % 6 < 3 ? '#fff3bb' : '#c57351', x - 23 + w, y + 14 + v, 7, 1)
      b.d('#3b2434', x - 16 + w, y + 14 + v, 1, 1)
    }
    // The thumb, folded in.
    crease(b, '#3b2434', x + 16, y + 38, 20, 4, (v) => -15 * (1 - v * v))
    crease(b, '#d08a5c', x + 16, y + 40, 16, 2, (v) => -12 * (1 - v * v))
  },
}

/** Seen from behind: the hair on the back of his head, combed down by the pillow, and one lock that stands up. */
function nape(it, b, w) {
  const x = R(it.x)
  it.tops ??= Array.from({ length: 27 }, (_, n) => {
    const at = x + (n - 13) * 5
    let y = it.y - 90
    while (y < it.y && !w.plane.filled(at, y, y + 1)) y++
    return y
  })
  for (const [n, y] of it.tops.entries()) {
    const u = n - 13
    // Behind his ear it is thicker and all of it comes down to one height, over the crease of his neck.
    const neck = u > -2
    const long = (neck ? it.tops[13] + 68 - y : R(46 - 0.16 * u * u)) + ((n * 7) % 5) * 3
    b.line(hair[n % 2], x + u * 5, y + 3, x + u * 6, y + long, neck ? 4 : 2)
    if (n % 2) b.line(hair[n % 4 > 1 ? 3 : 2], x + u * 5 - 1, y + 3, x + u * 5.6, y + long * 0.6, 1)
  }
  const top = it.tops[13]
  const wave = w.reduced ? 0 : R(2 * (breathOf(w)?.level ?? 0))
  const lock = (tone, thick) => {
    b.line(tone, x, top + 3, x - 4, top - 8, thick)
    b.line(tone, x - 4, top - 8, x + 5 + wave, top - 13, thick - 1)
  }
  lock(ink, 5)
  lock(hair[2], 3)
}

const kind = {
  layer: -3,
  paint(it, b, w) {
    if (!w.meets(it)) return
    if (it.part === 'nape') return nape(it, b, w)
    if (it.part === 'face') it.nose ??= it.land.things.find((one) => one.name === 'nose')
    // With something at his nose the whole of his face draws together.
    parts[it.part]({ x: R(it.x), y: R(it.y) }, b, w.reduced ? 0 : (breathOf(w)?.level ?? 0), it.nose?.screwed ?? 0) // prettier-ignore
  },
}

/** `part` 'face', 'ear' or 'mitten', gone once he has turned to the wall, or the 'nape' that is seen then. */
export const features = ({ part = 'face', ...more } = {}) => ({
  kind,
  part,
  w: 60,
  h: 60,
  when: part === 'nape' ? 'giant' : '!giant',
  era: 'now',
  free: true,
  ...more,
})
