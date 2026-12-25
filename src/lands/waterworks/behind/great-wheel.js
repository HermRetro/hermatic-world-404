import { limb, smooth } from '../../kit/behind/marks.js'

// Behind everything, so far away that it hardly moves when she walks: a wheel like the one of the main, as large as
// a town. It has stood still for as long as anybody knows. It takes hold two seconds after hers.
const [radius, spokes] = [128, 8]
const c = { shade: '#10243a', body: '#16344c', rim: '#2f6f80' }
const [late, slow] = [2, 0.16]

export const greatWheel = (options) => ({
  act: {
    name: 'great-wheel',
    start(it, w) {
      it.turn = 0.2
      it.at = w.on(it.land, 'main') ? -99 : null
    },
    hold(it, w) {
      if (w.on(it.land, 'main')) it.turn = 0.6
    },
    step(it, w, dt) {
      if (!w.on(it.land, 'main')) return
      it.at ??= w.time
      it.turn += slow * smooth((w.time - it.at - late) / 6) * dt
    },
    paint(it, b) {
      const { d, disk } = b
      const [x, y] = [it.x, it.y]
      // A hoop, row by row: the ring without its middle.
      for (let v = -radius; v <= radius; v++) {
        const out = Math.sqrt(radius ** 2 - v * v)
        const r = radius - 15
        const inner = Math.abs(v) < r ? Math.sqrt(r * r - v * v) : 0
        for (const side of [-1, 1]) {
          const from = side < 0 ? x - out : x + inner
          d(c.body, from, y + v, out - inner, 1)
          d(side < 0 ? c.rim : c.shade, side < 0 ? from : x + out - 3, y + v, 2, 1)
        }
        if (!inner) d(c.body, x - out, y + v, 2 * out, 1)
      }
      for (let n = 0; n < spokes; n++) {
        const a = it.turn + (n * 2 * Math.PI) / spokes
        const [p, q] = [Math.cos(a), Math.sin(a)]
        limb(b, c.body, [
          [x + p * 14, y + q * 14, 5],
          [x + p * (radius - 12), y + q * (radius - 12), 4],
        ])
        // A handle on every spoke: for whose hands?
        disk(c.body, x + p * (radius + 9), y + q * (radius + 9), 7)
        disk(c.rim, x + p * (radius + 9), y + q * (radius + 9) - 4, 3, 1)
      }
      disk(c.shade, x, y, 24)
      disk(c.body, x, y, 21)
      disk(c.rim, x, y - 18, 8, 1)
      disk(c.shade, x, y, 9)
    },
  },
  ...options,
})
