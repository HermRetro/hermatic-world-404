import { size } from '../../kit/tiles.js'
import { span } from '../../kit/parts/movers/machinery.js'

// A piece of sea that kept its shape. It stands on the ground with straight sides, and whoever puts a hand
// out of it is outside.
const skin = '#dff7f4'
const R = Math.round

const block = {
  always: true,
  layer: -2,
  paintsWater: true,
  pool: (it) => ({ left: it.x - it.w / 2, right: it.x + it.w / 2, top: it.y - it.h + 3, bottom: it.y }),
  over(it, b, w, t) {
    const { left, right, bottom, ...pool } = block.pool(it)
    // Whoever pulls at the plug sees it sink for a moment.
    const top = pool.top + R(it.sinks ?? 0)
    const { ctx } = b
    const long = right - left
    ctx.save()
    for (const [from, tone, alpha] of /** @type {[number, string, number][]} */ ([
      [0, '#5fb7c6', 0.34],
      [22, '#2f7f97', 0.2],
      [70, '#1b3a63', 0.24],
      [130, '#1b3a63', 0.2],
    ])) {
      ctx.globalAlpha = alpha
      b.d(tone, left, top + from, long, bottom - top - from)
    }
    const time = w.reduced ? 0 : t
    ctx.globalAlpha = 0.5
    for (let n = 0; n < 11; n++)
      b.d(
        '#8fd4e0',
        left + 14 + ((n * 47) % (long - 40)) + 5 * Math.sin(time * 0.6 + n),
        top + 10 + ((n * 29) % (bottom - top - 20)),
        9 + (n % 3) * 4,
        1,
      )
    // Its skin gives a little, on all three sides.
    ctx.globalAlpha = 0.9
    for (let u = 0; u < long; u += 8)
      b.d(skin, left + u, top + R(1.2 * Math.sin(u * 0.08 + time * 2)), 8, 1)
    for (let v = 6; v < bottom - top; v += 8) {
      const give = R(1.3 * Math.sin(v * 0.07 + time * 1.7))
      b.d(skin, left + give, top + v, 1, 8)
      b.d(skin, right - 1 - give, top + v, 1, 8)
      ctx.globalAlpha = 0.35
      b.d('#5fb7c6', left + give + 1, top + v, 3, 8)
      b.d('#5fb7c6', right - 4 - give, top + v, 3, 8)
      ctx.globalAlpha = 0.9
    }
    for (const x of [left + 1, right - 7]) b.d(skin, x, top + 1, 6, 4)
    ctx.restore()
  },
}

/** `wide` by `tall` squares of standing water. Its square is the middle one of its lowest row. */
export const cube = ({ wide, tall, ...more }) => ({
  kind: block,
  h: tall * size,
  free: true,
  ...more,
  ...span(wide, more),
})
