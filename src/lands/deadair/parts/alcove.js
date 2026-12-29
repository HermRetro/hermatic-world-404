import { brush, ink } from '../../../art/brush.js'
import { stands } from '../channels.js'
import { decor } from '../../kit/paint/decor.js'
import { speck } from '../../kit/paint/raster.js'

// Where Sol used to sit, before it became too draughty: a chart on two poles, lit by a lamp nobody has switched off.
const chart = decor({
  w: 62,
  h: 62,
  light: { y: -44, radius: 70, color: '#ffcc87', power: 0.6 },
  paint({ d, line, disk }) {
    for (const x of [5, 54]) {
      d(ink, x, 6, 4, 56)
      d('#7d7497', x + 1, 7, 2, 54)
      d(ink, x - 3, 59, 10, 3)
    }
    d(ink, 0, 4, 62, 40)
    d('#121a45', 1, 5, 60, 38)
    d('#24387a', 1, 5, 60, 1)
    for (let n = 0; n < 15; n++) {
      const [x, y] = [6 + Math.floor(speck(n, 2) * 50), 9 + Math.floor(speck(n, 7) * 30)]
      d('#fff8e0', x, y, 2, 2)
      line('#c57351', x - 2, y + 3, x + 3, y - 2)
    }
    // The one that has a ring round it instead of a stroke is not among the stars but below them.
    disk('#c57351', 44, 36, 5)
    disk('#121a45', 44, 36, 4)
    d('#ffdc92', 43, 35, 3, 3)
    d(ink, 24, 0, 14, 5)
    d('#ffcc87', 25, 1, 12, 3)
  },
})
export const starChart = (options) => ({ kind: chart, w: 62, h: 62, clears: 52, ...options })

const seat = decor({
  w: 34,
  h: 34,
  layer: -1,
  paint({ d, disk }) {
    disk(ink, 13, 14, 13, 14)
    disk('#63548a', 13, 14, 12, 13)
    disk('#a285be', 11, 9, 8, 6)
    d(ink, 1, 16, 32, 14)
    d('#63548a', 2, 17, 30, 12)
    d('#a285be', 5, 17, 26, 3)
    d(ink, 27, 12, 6, 18)
    d('#a285be', 28, 13, 4, 16)
    for (const x of [4, 27]) d(ink, x, 30, 4, 4)
    // A star or two, like those on the blanket.
    for (const [x, y] of [
      [8, 8],
      [14, 13],
      [10, 24],
      [22, 23],
    ])
      d('#ffdc92', x, y, 2, 2)
  },
})
export const oldSeat = (options) => ({ kind: seat, w: 34, h: 30, ...options })

/** A line of pinholes between the true stars, cast by a lens. It goes
 * away on the next channel and points to Sol's circled star. */
export function constellation(ctx, { w, land }) {
  if (land.state.shown !== 'fifth' || w.hero.old || !(land.state.trace > w.time)) return
  const stars = land.things.filter((it) => it.name?.startsWith('star-') && it.name !== 'star-chart')
  const chart = land.things.find((it) => it.name === 'star-chart')
  const path = stars.map((it) => [it.x, it.y - 3])
  path.push([chart.x + 13, chart.y - 26])
  const { d } = brush(ctx)
  for (let i = 1; i < path.length; i++) {
    const [x, y] = path[i - 1]
    const [dx, dy] = [path[i][0] - x, path[i][1] - y]
    const many = Math.ceil(Math.hypot(dx, dy) / 6)
    for (let n = 1; n < many; n++) d('#8d9cc4', x + (dx * n) / many, y + (dy * n) / many, 2, 1)
  }
}

/**
 * The light of a star that bears her on the fifth channel. While she stands the star itself has gone, and this is all
 * that is left of it: in a night full of grain it is the only thing that twinkles.
 */
export const twinkle = ({ beat = 0, ...options }) => ({
  kind: {
    layer: 2,
    touchedBy: {
      lens(it, w) {
        it.land.state.trace = w.time + 9
        w.noise('lens-click', it.x, it.y)
      },
    },
    step(it, w) {
      it.clears = it.land.state.trace > w.time || stands(it.land, w) ? 13 : 0
    },
    paint(it, { d }, w, t) {
      if (!it.clears) return
      const [x, y] = [Math.round(it.x), Math.round(it.y) - 3]
      const arm = w.reduced ? 4 : [2, 4, 8, 4][Math.floor(t * 2.2 + beat) % 4]
      d('#fff8e0', x - 1, y - arm, 2, arm * 2)
      d('#fff8e0', x - arm - 2, y - 1, arm * 2 + 4, 2)
      d('#fff8e0', x - 2, y - 2, 4, 4)
    },
  },
  w: 20,
  h: 2,
  free: true,
  ...options,
})
