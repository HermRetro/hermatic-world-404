import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../../art/brush.js'
import { speck } from '../../kit/paint/raster.js'
import { down, finished, up } from '../look/evening-hills.js'

// While she sits in the empty place the hills behind the Last Line are finished: colour runs out from behind her,
// column after column, and back to her feet when she gets up. `parts/empty-place.js` says how far it has come.
const R = Math.round
const S = Math.sin
const column = 16
const half = 470
// So far it has to run until no picture is left uncovered.
const reach = 420

/** How far the colours are out, 0 to 1. */
export const coloured = (land) => land.state.bloom ?? 0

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
      for (let n = first; n < last; n++) {
        const u = n * column + half
        if (u < 0 || u + column > 2 * half) continue
        const x = middle + n * column
        const far = Math.abs(n * column + 8) + 60 * speck(n, 7, 97)
        const part = calm ? 1 : Math.max(0, Math.min(1, (grown * (reach + 90) - far) / 46))
        if (!part) continue
        // Each column fills from the ground upwards.
        const tall = R((up + down) * part)
        const from = up + down - tall
        if (top > s.top && part === 1) d('#352f51', x, s.top, column, top - s.top + 1)
        ctx.drawImage(all, u, from, column, tall, x, top + from, column, tall)
        if (part < 1) d('#fff3bb', x, top + from, column, 2)
      }
      if (grown > 0.5) alive(it, b, s, middle)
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
