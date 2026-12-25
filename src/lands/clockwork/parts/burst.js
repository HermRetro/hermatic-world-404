import { tint } from '../../kit/paint/raster.js'
import { etched } from '../look/etch.js'

// The dial of another clock, half sunk into the dust, at the moment in which it bursts. Nobody has ever heard the
// bang. It has no hands.
const [R, size] = [104, 300]
const middle = [150, 160]
const slice = Math.PI / 6
const c = (hex, alpha) => tint(hex, alpha)
const metal = ['#17101c', '#e4f1ea', '#8f9cb8', '#5b678a', '#323a58'].map((one) => c(one))
const glass = [c('#eef4ee', 225), c('#c9d8dc', 200), c('#a3b8c8', 185), c('#7f96b0', 175)]
const mark = c('#26304b')

// The numerals, as strokes in a box of ten by fourteen.
const strokes = { I: [[5, 0, 5, 14]], V: [[1, 0, 5, 14], [9, 0, 5, 14]], X: [[1, 0, 9, 14], [9, 0, 1, 14]] } // prettier-ignore
const names = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']
function written(name, x, y) {
  let from = (-name.length * 8) / 2
  for (const sign of name) {
    const [u, v] = [x - from + (sign === 'I' ? 1 : 1), y + 7]
    if (v >= 0 && v <= 14)
      for (const [a, b, e, f] of strokes[sign])
        if (Math.abs(u - (a + ((e - a) * (v - b)) / (f - b))) < 1.6) return true
    from += sign === 'I' ? 6 : 10
  }
  return false
}

/** The whole dial, as if nothing had happened: a colour for a place counted from its middle. */
function whole(x, y) {
  const far = Math.hypot(x, y)
  if (far > R) return 0
  if (far > R - 11) {
    const lit = x + 1.6 * y < 0
    const at = R - far
    return at < 1.5 || at > 9.5
      ? metal[0]
      : at < 3
        ? lit
          ? metal[1]
          : metal[2]
        : at < 7
          ? metal[2]
          : metal[3]
  }
  const turned = Math.atan2(x, -y) + slice / 2
  const hour = (Math.floor(turned / slice) + 12) % 12
  const across = Math.abs(((turned / slice) % 1) + (turned < 0 ? 1 : 0) - 0.0)
  const web = Math.min(across, 1 - across) * slice * far
  if (far < 14)
    return far < 5 ? metal[0] : far > 12.5 || far < 6.5 ? metal[0] : far < 9 ? metal[1] : metal[2]
  if (web < 1.6 || Math.abs(far - 58) < 1.6)
    return web < 0.7 || Math.abs(far - 58) < 0.7 ? metal[2] : metal[0]
  const angle = hour * slice
  if (written(names[hour], x - 76 * Math.sin(angle), y + 76 * Math.cos(angle))) return mark
  const level = 1.1 + (x + y) / 150 + 0.35 * Math.sin(x * 0.045 + y * 0.09)
  const place = Math.max(0, Math.min(3, level))
  const step = Math.floor(place)
  // From one tone to the next in squares.
  return glass[place - step > 0.7 && (x + y) & 1 ? Math.min(3, step + 1) : step]
}

// What has come away from it: from which angle to which, from which radius to which, and how far it has flown.
const flying = [
  [0.1, 0.52, 58, 200, 26, 0.02],
  [0.52, 0.9, 58, 200, 40, 0.1],
  [0.9, 1.25, 80, 200, 58, -0.06],
  [0.9, 1.25, 30, 80, 24, 0],
  [1.25, 1.72, 70, 200, 34, -0.12],
  [1.25, 1.72, 34, 70, 13, 0.06],
  [0.1, 0.9, 30, 58, 11, 0.05],
  [1.72, 2.1, 60, 200, 15, 0.05],
]
const gone = (angle, far) =>
  flying.some(([a, b, from, to]) => angle >= a && angle < b && far >= from && far < to)

const picture = () =>
  etched(size, size, (i, j) => {
    const [x, y] = [i - middle[0] + 0.5, j - middle[1] + 0.5]
    const own = Math.atan2(x, -y)
    if (!gone(own, Math.hypot(x, y))) {
      const tone = whole(x, y)
      if (tone) return tone
    }
    for (const [a, b, from, to, flown, turned] of flying) {
      const way = (a + b) / 2
      const [u, v] = [x - flown * Math.sin(way), y + flown * Math.cos(way)]
      const [s, k] = [Math.sin(-turned), Math.cos(-turned)]
      const [p, q] = [u * k - v * s, u * s + v * k]
      const [angle, far] = [Math.atan2(p, -q), Math.hypot(p, q)]
      if (angle < a || angle >= b || far < from || far >= to) continue
      const tone = whole(p, q)
      if (!tone) continue
      const edge = Math.min((angle - a) * far, (b - angle) * far, far - from)
      return edge < 1.3 ? metal[1] : tone
    }
    return 0
  })

let made = null
const kind = {
  layer: -5,
  paint(it, b) {
    made ??= picture()
    const [left, top] = [Math.round(it.x) - middle[0], Math.round(it.y) - 72 - middle[1]]
    b.ctx.drawImage(made, 0, 0, size, middle[1] + 74, left, top, size, middle[1] + 74)
  },
}

/** Its middle hangs 72 pixels over the floor, so that a quarter of it is in the ground. */
export const burst = (more) => ({ kind, w: size, h: 240, free: true, ...more })
