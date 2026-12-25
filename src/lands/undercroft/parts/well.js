import { speck } from '../../kit/paint/raster.js'
import { ink } from '../furniture/piece.js'

const chalk = ['#4f4a72', '#8d82a6', '#cfc5d2']

/** A fish seen from the side with its head up, `size` pixels long, drawn in one go with a piece of chalk. */
function fish({ line, d }, x, y, size, tone, lean) {
  const at = (u, v) => [Math.round(x + u * size + lean * v * size * 0.18), Math.round(y - v * size)]
  const go = (...points) => {
    for (let n = 1; n < points.length; n++) line(tone, ...at(...points[n - 1]), ...at(...points[n]), 2)
  }
  go([0, 1], [0.2, 0.75], [0.22, 0.5], [0.04, 0.2], [-0.2, 0])
  go([0, 1], [-0.2, 0.75], [-0.22, 0.5], [-0.04, 0.2], [0.2, 0], [0, 0.06], [-0.2, 0])
  go([-0.16, 0.6], [0.16, 0.6])
  const [u, v] = at(0.07, 0.8)
  d(tone, u, v, 2, 2)
}

/** Three of them on the wall, the farther up the smaller, on their way to a line that somebody drew for the water. */
export function fishes(b, w, h) {
  const { d, line } = b
  const mid = w / 2
  fish(b, mid - 12, h - 8, 30, chalk[2], 1)
  fish(b, mid + 14, h - 40, 24, chalk[1], -1)
  fish(b, mid - 6, h - 66, 18, chalk[1], 1)
  for (const [x, y, r] of [
    [mid + 16, h - 72, 3],
    [mid + 9, h - 84, 2],
    [mid - 17, h - 48, 2],
    [mid + 4, h - 93, 1],
  ]) {
    // prettier-ignore
    for (const [u, v] of [[-r, 0], [r, 0], [0, -r], [0, r]]) d(chalk[1], x + u, y + v, r > 1 ? 2 : 1, 1) // prettier-ignore
  }
  let last = null
  for (let u = 2; u < w - 2; u += 4) {
    const next = [u, 7 + Math.round(2.4 * Math.sin(u * 0.33))]
    if (last) line(chalk[1], ...last, ...next, 2)
    last = next
  }
}

/** What is left of the well in the floor of the lane: a ring of its stones, and a hollow worn round in the middle. */
export function wornRing({ d }, w, h) {
  d(ink, 0, 0, w, h)
  for (let u = 0; u < w; u++) {
    const k = (u - w / 2 + 0.5) / (w / 2)
    const dip = Math.round(5 * Math.sqrt(Math.max(0, 1 - (k / 0.74) ** 2)))
    const stone = Math.abs(k) > 0.76
    if (stone) {
      d(u % 8 === 7 ? ink : '#918799', u, 0, 1, 9)
      if (u % 8 !== 7) d('#d8cddc', u, 0)
    } else {
      d('#5d5680', u, 1, 1, h - 3)
      d(ink, u, 0, 1, dip > 1 ? 1 : 0)
      d('#34304f', u, 1, 1, dip)
      // Still damp, after all this time.
      d('#6f9fb4', u, 1 + dip)
      if (speck(u >> 1, 3, 9) > 0.7) d('#857a9f', u, 4 + dip, 1, 2)
    }
  }
}
