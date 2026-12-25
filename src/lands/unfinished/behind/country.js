import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../../art/brush.js'
import { speck } from '../../kit/paint/raster.js'
import { down, finished, up } from '../look/evening-hills.js'

// While she sits in the empty place the hills behind the Last Line are finished: colour runs out from behind her,
// column after column, and back to her feet when she gets up. `parts/empty-place.js` says how far it has come.
const R = Math.round
const S = Math.sin
const [column, strand] = [16, 4]
const half = 470
/** So far `coloured` has come when the first of it is seen. Whatever hangs before the hills has to be gone by then. */
export const ready = 0.22
// How the colours soak in: every pixel to the side holds them up by `aside` pixels of height, and each column takes them
// up a little faster or slower than its neighbours. So the ground comes first, then the hills, and the sky last of all.
const [aside, uneven, drips] = [0.62, 84, 26]

/** How far the colours are out, 0 to 1. */
export const coloured = (land) => land.state.bloom ?? 0

const whole = up + down + half * aside + uneven + drips

let image = null
let own = null
/** Made when it is needed for the first time, and for one place only. */
function picture(x) {
  if (own === x) return image
  own = x
  image = canvas(2 * half, up + down)
  const ctx = image.getContext('2d')
  ctx.translate(half - x, up)
  finished(brush(ctx, 53), {
    x0: x - half,
    wide: 2 * half,
    sun: x + 118,
    lake: [x + 10, x + 360, -12],
    town: [
      [x - 262, 15, 0.9],
      [x - 240, 20, 0.7],
      [x - 214, 13, 1.6],
      [x - 196, 18, 0.8],
      [x - 172, 24, 0.7],
      [x - 143, 14, 1.1],
      [x + 262, 17, 0.8],
      [x + 288, 13, 1],
    ],
    tower: x - 104,
  })
  return image
}

/** `x` a place in the world: the seat. */
export const colours = ({ on, x }) => ({
  on,
  x,
  act: {
    name: 'colours',
    paint(it, b, s) {
      const grown = coloured(it.land)
      if (!grown) return
      const { ctx, d } = b
      const middle = R(it.homeX)
      const all = picture(middle)
      const alpha = ctx.globalAlpha
      const top = s.foot - up
      // Columns stand still in the picture of the hills, so nothing swims while the camera moves.
      const first = Math.floor((s.left - middle) / column)
      const last = Math.ceil((s.right - middle) / column)
      const calm = s.w.reduced || grown === 1
      if (calm) ctx.globalAlpha = alpha * grown
      const soaked = Math.max(0, (grown - ready) / (1 - ready)) * whole
      for (let n = first; n < last; n++) {
        const u = n * column + half
        if (u < 0 || u + column > 2 * half) continue
        const x = middle + n * column
        const slow = Math.abs(n * column + 8) * aside + uneven * speck(n, 7, 97)
        if (calm || soaked - slow - drips > up + down) {
          if (top > s.top) d('#352f51', x, s.top, column, top - s.top + 1)
          ctx.drawImage(all, u, 0, column, up + down, x, top, column, up + down)
          continue
        }
        for (let v = 0; v < column; v += strand) {
          const tall = Math.min(up + down, R(soaked - slow - drips * speck(n * 4 + v / strand, 8, 97)))
          if (tall <= 0) continue
          const from = up + down - tall
          ctx.drawImage(all, u + v, from, strand, tall, x + v, top + from, strand, tall)
          // The paper is wet before the colour is there.
          const wet = 5 + R(12 * speck(n * 4 + v / strand, 9, 97))
          d('#16244f', x + v, top + from - wet, strand, wet)
          d('#5b92c4', x + v, top + from - wet, strand, 1)
        }
      }
      ctx.globalAlpha = alpha * Math.max(0, (grown - 0.8) / 0.2)
      if (grown > 0.8) alive(it, b, s, middle)
      ctx.globalAlpha = alpha
    },
  },
})

/** Smoke over the town, birds on their way home, and one window that somebody walks past. */
function alive(it, { d }, s, x) {
  const { foot, t } = s
  for (let n = 0; n < 9; n++) {
    const u = (t * 0.07 + n / 9) % 1
    d('#d9a07a', x - 158 + R(5 * S(u * 6 + n) + 16 * u), foot - 56 - R(60 * u), 3 - R(u * 2), 2)
  }
  for (let n = 0; n < 7; n++) {
    const u = x - 210 + ((t * 9 + n * 17 + 90) % 460)
    const y = foot - 150 + n * 5 + R(5 * S(u * 0.03 + n))
    const flap = Math.floor(t * 2.2 + n * 0.6) % 2
    d('#4a2f52', u, y, 2, 1)
    d('#4a2f52', u - 3, y - 1 + 2 * flap, 3, 1)
    d('#4a2f52', u + 2, y - 1 + 2 * flap, 3, 1)
  }
  s.shine(x + 118, foot - 50, 100, '#ffcc87', 0.7 * coloured(it.land))
}
