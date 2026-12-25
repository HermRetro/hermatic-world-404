import { drift, speck, tint } from '../../kit/paint/raster.js'
import { earth, masonry } from '../../kit/paint/matter.js'
import { bandAt } from './inside.js'

// The hill in lamplight. It is the most carefully painted ground there is, because beside it are eighty dots.

// Where the edges have ended the layers of the hill begin, with thin bright seams between some of them.
function layered(rock, sign, seam) {
  const deep = tint(rock.deep)
  const line = tint(seam)
  return {
    ...rock,
    tone(x, y, up, down, across) {
      const own = rock.tone(x, y, up, down, across)
      if (own !== deep) return own
      const band = tint(bandAt(x, y, sign))
      if (tint(bandAt(x, y - 1, sign)) !== band)
        return drift(x * 0.05, y * 0.02, 33) > 0.45 ? line : band
      return speck(x, y, 34) > 0.992 ? line : band
    },
  }
}

/** Grass on brown soil, gold on its tips. */
export const turf = layered(
  earth({
    floor: ['#e8dc8c', '#b3ab5c', '#7d7f49', '#4d5d3c', '#33443a'],
    floorDepths: [2, 5, 9, 15, 23],
    roof: ['#7a6248', '#4b4438', '#2a3334'],
    side: ['#8d7d4c', '#55603f', '#2c3b36'],
    sideDepths: [2, 8, 15],
    deep: '#1d2a2b',
    joint: '#5d6a40',
    every: 7,
    fleck: '#fff3bb',
  }),
  '#',
  '#33443a',
)

/** Warm stone inside the hill. */
export const stone = layered(
  earth({
    floor: ['#ffcc87', '#c08a5e', '#84614f', '#5d4a55', '#3b3550'],
    floorDepths: [2, 4, 9, 14, 21],
    roof: ['#a06a55', '#5d4a55', '#332f49'],
    roofDepths: [2, 8, 17],
    side: ['#84614f', '#4c3f52', '#2c2a45'],
    sideDepths: [2, 7, 14],
    deep: '#1c1f37',
    joint: '#3b3550',
    every: 14,
  }),
  '&',
  '#33304c',
)

/** What leaks out of four hundred bottles has gone into the rock round the cellar. */
export const blue = layered(
  earth({
    floor: ['#c4f0e2', '#6fb6bd', '#3a7f92', '#24587a', '#1b3d5e'],
    floorDepths: [2, 4, 8, 14, 21],
    roof: ['#3f8399', '#235272', '#183654'],
    roofDepths: [2, 8, 17],
    side: ['#3a7f92', '#22506f', '#183654'],
    sideDepths: [2, 7, 14],
    deep: '#12203b',
    joint: '#2f6c86',
    every: 11,
    fleck: '#ffffff',
  }),
  '@',
  '#23507a',
)

export const brick = masonry({
  face: '#6b3440',
  light: '#9f514b',
  rim: '#ed965b',
  mortar: '#2b1a33',
  worn: '#56293b',
  cap: ['#ffcc87', '#c57351'],
  course: 8,
  fade: 46,
  deep: '#33203a',
})

/** Glass that was poured down the hill and set: streams along the slope, and the evening in them. */
export const glass = (() => {
  const inks = ['#0e1530', '#173a5c', '#24607f', '#2f7f97', '#6fb6bd', '#d6f0e0'].map((one) => tint(one))
  const [peach, rose] = [tint('#ffcc87'), tint('#c57351')]
  return {
    soft: false,
    deep: '#173a5c',
    tone(x, y, up, down, across) {
      if (up < 2) return inks[5]
      if (up < 4) return inks[4]
      // Along the slope and into it.
      const [u, v] = [x - y, x + y]
      const stream = drift(u * 0.009, v * 0.085, 51)
      if (stream > 0.68 && stream < 0.735) return up < 26 ? peach : rose
      if (stream > 0.6 && stream < 0.68) return inks[4]
      if (drift(u * 0.03, v * 0.2, 52) > 0.8) return inks[4]
      const depth = Math.min(up, across * 1.4)
      if (speck(x >> 1, y >> 1, 53) > 0.994) return inks[5]
      return depth < 18 ? inks[3] : depth < 36 ? inks[2] : inks[1]
    },
  }
})()

/** Thin boards, painted once: the wall with the window on it, the bridge, the diving board. */
export const board = (() => {
  const inks = ['#fff3bb', '#e3c08c', '#c9995f', '#8a5a48', '#3a2438'].map((one) => tint(one))
  return {
    soft: false,
    deep: '#8a5a48',
    tone(x, y, up, down, across) {
      if (up < 1) return inks[0]
      if (across < 1 || down < 1) return inks[3]
      if (across < 2) return inks[0]
      const v = (((y - 4) % 16) + 16) % 16
      if (v === 15) return inks[3]
      if (v === 0) return inks[0]
      return drift(x * 0.35, y * 0.05, 61) > 0.62 ? inks[2] : inks[1]
    },
  }
})()
