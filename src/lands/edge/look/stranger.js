import { ink } from '../../../art/brush.js'

// Somebody who is a line. Before rock one sees him well, before the pale evening only the shadow side of the
// line, so he has one: that much everybody needs who wants to be seen.
const R = Math.round
const S = Math.sin
const pale = '#fff6ea'
const shadow = '#7c7290'

/** A square stone, once he has it in his hands: a line like all he owns. */
function stone(l, x, y) {
  l([x - 8, y, x - 8, y - 11, x + 7, y - 11, x + 7, y, x - 8, y])
  l([x - 4, y - 4, x - 1, y - 8, x + 3, y - 4])
}
function hat(l, x, y) {
  l([x - 7, y, x + 7, y])
  l([x - 4, y - 1, x - 4, y - 7, x + 4, y - 7, x + 4, y - 1])
}

/**
 * - `dir` where he looks, `gait` how far he has walked, or null while he stands
 * - `bow` 0 to 1 how far he bends down, `lifts` 0 to 1 his hand at the hat he does not have
 * - `load` a stone over his head, `sits`, `wears` a hat that is really there
 * @param {any} b
 */
export function drawStranger(
  b,
  x,
  y,
  { dir = 1, gait = null, bow = 0, lifts = 0, load = 0, sits = 0, wears },
) {
  for (const tone of [shadow, pale]) {
    const aside = tone === shadow ? 1 : 0
    const l = (points) => {
      for (let n = 0; n + 3 < points.length; n += 2)
        b.line(
          tone,
          R(x + dir * points[n]) + aside,
          R(y + points[n + 1]) + aside,
          R(x + dir * points[n + 2]) + aside,
          R(y + points[n + 3]) + aside,
        )
    }
    const hip = sits ? -5 : -15
    const a = gait === null ? null : gait * 0.16
    if (sits) l([0, hip, 9, hip - 1, 11, 0, 14, 0])
    else if (a === null) l([-6, 0, -4, 0, 0, hip, 4, 0, 7, 0])
    else {
      const [f, g] = [6 * S(a), 6 * S(a + Math.PI)]
      const up = (v) => -Math.max(0, R(2 * Math.cos(v)))
      l([0, hip, f / 2 + 2, hip / 2, f, up(a), f + 3, up(a)])
      l([0, hip, g / 2 + 2, hip / 2, g, up(a + Math.PI), g + 3, up(a + Math.PI)])
    }
    const lean = 11 * bow
    const neck = [lean, hip - 14 + 6 * bow]
    l([0, hip, ...neck])
    const [u, v] = [neck[0] + 1 + 3 * bow, neck[1] - 2 + 4 * bow]
    l([
      u - 4,
      v,
      u - 5,
      v - 5,
      u - 3,
      v - 9,
      u + 2,
      v - 10,
      u + 5,
      v - 7,
      u + 5,
      v - 3,
      u + 2,
      v,
      u - 4,
      v,
    ])
    if (tone === pale) b.d(shadow, R(x + dir * (u + 2)), R(y + v) - 6, 1, 2)
    const shoulder = [neck[0], neck[1] + 2]
    if (load) {
      l([...shoulder, 8, v - 6, 6, v - 14])
      l([...shoulder, -8, v - 6, -6, v - 14])
      stone(l, 0, v - 15)
    } else if (bow > 0.2) {
      l([...shoulder, neck[0] + 6, -9, neck[0] + 9, -3])
      l([...shoulder, neck[0] + 2, -8, neck[0] + 5, -2])
    } else {
      const at = [u + 5 * lifts, v - 10 - 10 * lifts]
      l(
        lifts > 0.05
          ? [...shoulder, u + 9, neck[1] - 4, ...at]
          : [...shoulder, 5, neck[1] + 8, 6, neck[1] + 13],
      )
      l([...shoulder, -5, neck[1] + 7, -5, neck[1] + 13])
      if (wears) hat(l, u + 1 + 4 * lifts, v - 10 - 10 * lifts)
    }
  }
  if (load) return
  // While he lifts what is not there, one sees where it would be.
  if (lifts < 0.6 || wears) return
  for (const [u, v] of [
    [-3, -58],
    [3, -61],
    [10, -58],
  ])
    b.d(ink + '55', R(x + dir * u), R(y + v), 2, 1)
}
