import { cool } from '@hermretro/hermatic-engine/rendering/batch'
import { ink } from '../../../../art/brush.js'
import { emit } from '../../../../lighting/lights.js'
import { speck } from '../../paint/raster.js'
import { still } from '../../paint/decor.js'
import { sizeOfText, mention, inscribe } from './shared.js'

/**
 * Words cut into the wall or the rock behind the letter.
 *
 * - `font`, `width` as for `sign`; `up` how high the lowest line is above the ground
 * - `glows` a signal, or true: the grooves fill with cool light
 * @param {{ text: string, font?: string, width?: number, up?: number, glows?: string | boolean, [more: string]: any }} options
 */
export function carving({ text, font = 'plain', width = 130, up = 28, glows = false, ...more }) {
  const size = sizeOfText(text, font, width)
  const on = (it, w) => glows === true || (!!glows && w.on(it.land, glows))
  const bed = still(size.w + 18, size.h + 14, (b, w, h) => {
    // One block of the wall was dressed for it. The mason ran out of patience at the corners.
    b.d(ink, 1, 0, w - 2, h)
    b.d(ink, 0, 2, w, h - 5)
    b.d('#4d4870', 1, 1, w - 2, h - 3)
    b.d('#6a6489', 2, 1, w - 7)
    b.d('#6a6489', 1, 2, 1, h - 7)
    b.d('#37335a', 2, h - 3, w - 4)
    b.d('#37335a', w - 2, 4, 1, h - 7)
    b.d(ink, w - 6, 1, 5)
    b.d(ink, w - 3, 2, 2, 2)
    b.d(ink, 1, h - 5, 2, 3)
    for (let i = 0; i < 9; i++)
      b.d(i % 2 ? '#575179' : '#443f66', 5 + speck(i, 4) * (w - 20), 3 + speck(i, 5) * (h - 8), 5)
  })
  return {
    ...more,
    w: size.w + 14,
    h: size.h + up,
    kind: {
      layer: -2,
      start(it, w) {
        it.beside = false
        it.level = on(it, w) ? 1 : 0
      },
      step(it, w, dt) {
        mention(it, w, text)
        it.level += Math.max(-dt * 1.4, Math.min(dt * 1.4, Number(on(it, w)) - it.level))
      },
      light: (it) =>
        it.level > 0.3
          ? { x: it.x, y: it.y - up - size.h / 2, radius: 60 * it.level, hot: false }
          : null,
      paint(it, b, w) {
        const y = it.y - up - size.h
        bed(b.ctx, it.x, y + size.h + 7)
        inscribe(b, w, text, it.x, y + 1, { font, width, color: '#8a83aa' })
        inscribe(b, w, text, it.x, y, { font, width, color: ink })
        if (it.level < 0.05) return
        b.ctx.globalAlpha = it.level
        inscribe(b, w, text, it.x, y, { font, width, color: '#99e3ca' })
        b.ctx.globalAlpha = 1
        emit(b.ctx, it.x, y + size.h / 2, 60 * it.level, cool, 0.9 * it.level)
      },
    },
  }
}
