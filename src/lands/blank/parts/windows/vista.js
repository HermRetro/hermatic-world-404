// Paints inside a window and nowhere else. What never moves in there is painted once.
import { canvas, pixels } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../../../art/brush.js'
import { tall, wide } from './shutters.js'
import { evening } from './views/evening.js'
import { views } from './views/index.js'

const stills = new Map()

/** The part of a view that stands still, by the name of its land or `evening`. */
export function shown({ ctx }, name, x, y) {
  if (!stills.has(name)) {
    const image = canvas(wide, tall)
    ;(name === 'evening' ? evening : views[name]).still(brush(image.getContext('2d')))
    stills.set(name, image)
  }
  ctx.drawImage(stills.get(name), x, y)
}

/** A brush whose corner is the window's and that stops at its frame. `turned` paints as seen from the front. */
export function vista(b, x, y, turned = false) {
  const put = pixels(b.ctx)
  const d = (tone, u, v, w = 1, h = 1) => {
    const [l, r] = turned ? [wide - u - w, wide - u] : [u, u + w]
    const left = Math.max(0, Math.round(l))
    const top = Math.max(0, Math.round(v))
    const right = Math.min(wide, Math.round(r))
    const bottom = Math.min(tall, Math.round(v + h))
    if (right > left && bottom > top) put(tone, x + left, y + top, right - left, bottom - top)
  }
  return {
    d,
    line(tone, u, v, U, V, thick = 1) {
      const long = Math.max(Math.abs(U - u), Math.abs(V - v), 1)
      for (let n = 0; n <= long; n++)
        d(tone, Math.round(u + ((U - u) * n) / long), Math.round(v + ((V - v) * n) / long), thick, thick)
    },
    disk(tone, u, v, r, h = r) {
      for (let n = -Math.round(h); n <= Math.round(h); n++) {
        const half = Math.round(r * Math.sqrt(Math.max(0, 1 - (n * n) / (h * h))))
        d(tone, u - half, v + n, 2 * half + 1, 1)
      }
    },
  }
}
vista.evening = evening
