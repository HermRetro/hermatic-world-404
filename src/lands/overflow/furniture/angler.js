import { letters } from '../look/letters.js'
import { still } from '../../kit/paint/decor.js'

// A fishing rod on a forked stick. Its line hangs down into the gap where words go, and beside it stands a bucket.
// Now and then something bites. Nobody is there to see it, unless somebody sits down.
const ink = '#0e1530'
const R = Math.round
const every = 23

const gear = still(70, 56, (b, w, h) => {
  // Bucket, with what has been caught: vowels mostly.
  b.d(ink, 3, h - 17, 22, 17)
  for (let v = 0; v < 15; v++)
    b.d(v % 6 === 4 ? '#605878' : '#7d7497', 4 + R(v / 7), h - 16 + v, 20 - 2 * R(v / 7), 1)
  b.d('#d5cede', 4, h - 16, 20, 1)
  for (const [n, name] of ['e', 'a', 'o'].entries())
    letters
      .get(name)
      .forEach((row, j) =>
        [...row].forEach(
          (sign, i) =>
            sign === '#' && b.d(n % 2 ? '#c9a08a' : '#ffcc87', 6 + n * 6 + i, h - 22 + j, 1, 1),
        ),
      )
  // A folding stool, and the stick.
  b.d(ink, 29, h - 14, 20, 4)
  b.d('#9f5b66', 30, h - 13, 18, 2)
  b.line(ink, 32, h - 11, 45, h - 1, 2)
  b.line(ink, 45, h - 11, 32, h - 1, 2)
  b.line(ink, 58, h - 1, 58, h - 22, 3)
  b.line('#b48f86', 59, h - 1, 59, h - 21, 1)
  b.line(ink, 58, h - 21, 54, h - 27, 2)
  b.line(ink, 59, h - 21, 64, h - 27, 2)
})

const kind = {
  layer: -4,
  start: (it) => (it.pull = 0),
  step(it, w) {
    const at = (w.time + 9) % every
    const before = it.pull
    // Two short tugs, then a long one.
    it.pull = at < 0.4 || (at > 0.9 && at < 1.3) ? 0.5 : at > 2 && at < 4 ? 1 : 0
    if (it.pull > before && it.pull === 1)
      w.noise('plip', it.x + it.reach, it.y + it.long, { volume: 0.4 })
  },
  paint(it, b, w, t) {
    const [x, y] = [R(it.x), R(it.y)]
    gear(b.ctx, x, y)
    const bend = w.reduced ? 2 : 2 + it.pull * 8
    const [bx, by] = [x - 14, y - 11]
    const tip = [x + it.reach, y - 52 + bend]
    // The rod is bent more towards its end.
    const steps = 40
    for (let n = 0; n <= steps; n++) {
      const u = n / steps
      const px = bx + (tip[0] - bx) * u
      const py = by + (tip[1] - bend - by) * u + bend * u * u * u - 6 * Math.sin(u * Math.PI)
      const thick = n < 12 ? 3 : 2
      b.d(ink, px - 1, py - 1, 4, thick + 2)
      b.d(n < 9 ? '#9f5b66' : '#d49a5f', px, py, 3, thick)
    }
    const sway = w.reduced ? 0 : 2 * Math.sin(t * 0.9) + (it.pull ? 2 * Math.sin(t * 13) : 0)
    const foot = y + it.long + it.pull * 5
    for (let v = tip[1]; v < foot; v += 6) {
      const u = (v - tip[1]) / (foot - tip[1])
      b.d('#c4d3e4', tip[0] + 1 + sway * u, v, 1, Math.min(6, foot - v))
    }
    const [hx, hy] = [R(tip[0] + sway), R(foot)]
    b.d('#e4f0f5', hx, hy, 3, 4)
    b.d('#e4f0f5', hx - 3, hy + 4, 5, 1)
    b.d('#e4f0f5', hx - 3, hy + 2, 1, 2)
    // The float lies on nothing, exactly level with the ground.
    b.d(ink, tip[0] - 2 + sway * 0.4, y - 2 + it.pull * 6, 7, 8)
    b.d('#ff8a66', tip[0] - 1 + sway * 0.4, y - 1 + it.pull * 6, 5, 3)
    b.d('#fff3d6', tip[0] - 1 + sway * 0.4, y + 2 + it.pull * 6, 5, 3)
  },
}

/** `reach` is how far the rod goes out to the right of its square, `long` how deep the line hangs under the floor. */
export const angler = ({ reach, long, ...more }) => ({ kind, reach, long, w: 70, h: 56, ...more })
