import { emit } from '../../../lighting/lights.js'

// The Old One: white, blind and very long, with three frills on each side of its head that are its ears.
const R = Math.round
const tones = { line: '#694459', deep: '#a98f9e', dim: '#d6c6d2', skin: '#efe4e0', rim: '#fff3bb' }
const [frill, lace] = ['#c57351', '#e29a90']
const line = tones.line

/** Its body from column to column: `top` and `ground` give the heights, `long` the pixels it measures. */
export function body(b, left, long, top, ground, walked) {
  for (let u = 0; u < long; u++) {
    const x = left + u
    const [y, g] = [top(x), ground(x)]
    const high = g - y
    b.d(line, x, y - 1, 1, high + 2)
    if (high < 3) continue
    b.d(tones.skin, x, y, 1, high)
    b.d(tones.dim, x, y + R(high * 0.55), 1, high - R(high * 0.55))
    b.d(tones.deep, x, y + R(high * 0.82), 1, high - R(high * 0.82))
    if (u % 32 > 3) b.d(tones.rim, x, y, 1, 1)
  }
  // Seven soft joints, each of them a crease that does not go all the way round.
  for (let u = 32; u < long - 16; u += 32) {
    const x = left + u
    const [y, g] = [top(x), ground(x)]
    for (let v = 0; v < (g - y) * 0.7; v += 2)
      b.d(tones.deep, x + R(3 * Math.sin((v / 24) * 3)), y + v, 1, 2)
  }
  for (const [n, u] of [44, 74, 146, 176].entries()) {
    const x = left + u
    const lift = Math.max(0, R(3 * Math.sin(walked * 0.12 + n * 2.2)))
    const g = ground(x)
    leg(b, x + R(3 * Math.cos(walked * 0.12 + n * 2.2)), g - lift)
  }
}

function leg(b, x, g) {
  b.d(line, x - 4, g - 13, 8, 12)
  b.d(tones.skin, x - 3, g - 13, 6, 11)
  b.d(tones.dim, x, g - 13, 3, 11)
  b.d(line, x - 6, g - 3, 13, 4)
  b.d(tones.skin, x - 5, g - 2, 11, 2)
  for (const u of [-2, 2]) b.d(tones.deep, x + u, g - 2, 1, 2)
}

/**
 * What makes one end the head: a line for a mouth, and the frills. `way` is where it looks, `open` how far they
 * stand off, and `breath` moves them a little.
 */
export function face(b, tip, way, top, ground, open, breath) {
  const at = (u) => tip - way * u
  const mouth = at(4)
  const y = ground(mouth)
  // A long mouth that turns up at its end, and two holes to smell with.
  for (let u = 3; u < 24; u++) b.d(line, at(u), y - 5 - R(u > 18 ? (u - 18) * 0.6 : 0), 1, 1)
  b.d(line, at(6), y - 9, 1, 1)
  // Where an eye would be there is only a dimple.
  b.d(tones.dim, at(19), ground(at(19)) - 15, 3, 2)
  for (let n = 0; n < 3; n++) {
    const [u, v] = [at(36 + n * 7), top(at(36 + n * 7)) + 6 + n]
    const lean = 0.5 + n * 0.32 - open * 0.35
    const long = 9 + 7 * open + breath
    const [x, z] = [
      u - way * R(long * Math.cos(lean)),
      v - R(long * Math.sin(lean) * (0.35 + 0.65 * open)),
    ]
    b.line(line, u, v, x, z, 5)
    b.line(frill, u, v, x, z, 3)
    // Lace along both sides of the stem.
    for (let k = 2; k <= 5; k++) {
      const [p, q] = [u + ((x - u) * k) / 5, v + ((z - v) * k) / 5]
      b.d(lace, p, q - 2 - R(open * 2), 1, 4 + R(open * 4))
      b.d(tones.rim, p, q - 2 - R(open * 2), 1, 1)
    }
  }
  emit(b.ctx, at(44), top(at(44)), 44 + 26 * open, 0xe29a90, 0.3 + 0.4 * open)
}
