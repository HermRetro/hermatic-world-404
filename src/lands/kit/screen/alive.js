import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../../art/brush.js'
import { speck } from '../paint/raster.js'
import { living } from './effects.js'

/**
 * Somebody who lives in the snow: a silhouette filled with grain of its own, in the two key colours that
 * `snow` knows. The grain is part of the picture and moves with it, so one sees them as long as the snow
 * round them does something else.
 *
 *   const dog = alive(24, 16, ({ d }) => d('#000', 4, 4, 14, 8))
 *   paint: (it, b) => dog(b.ctx, it.x, it.y, it.dir)
 *
 * Painted when it is first seen, with its feet at the place it is given.
 *
 * @param {number} w
 * @param {number} h
 * @param {(b: ReturnType<typeof brush>) => void} paint fills the shape, in any colour, looking right
 */
export function alive(w, h, paint, { tones = living, grain = 2, seed = 0 } = {}) {
  let image
  function make() {
    image = canvas(w, h)
    const b = brush(image.getContext('2d'), 31 + seed)
    paint(b)
    b.ctx.globalCompositeOperation = 'source-atop'
    for (let y = 0; y < h; y += grain)
      for (let x = 0; x < w; x += grain)
        b.d(tones[speck(x / grain, y / grain, 71 + seed) < 0.5 ? 0 : 1], x, y, grain, grain)
  }
  return (ctx, x, y, dir = 1) => {
    if (!image) make()
    ctx.save()
    ctx.translate(Math.round(x), Math.round(y))
    ctx.scale(dir < 0 ? -1 : 1, 1)
    ctx.drawImage(image, -Math.round(w / 2), -h)
    ctx.restore()
  }
}
