import { write } from '../../kit/text/write.js'

// Writing in the margin.
const white = '#a9cdf0'
const thin = '#6fa4d8'
const corner = (it) => [Math.round(it.x - 8), Math.round(it.y - 16)]

function arrow({ line }, x, y, [a, z, u, v]) {
  const [x0, y0, x1, y1] = [x + a * 16, y + z * 16, x + u * 16, y + v * 16]
  line(thin, x0, y0, x1, y1, 1)
  const turn = Math.atan2(y1 - y0, x1 - x0)
  for (const way of [-2.6, 2.6])
    line(thin, x1, y1, x1 + 5 * Math.cos(turn + way), y1 + 5 * Math.sin(turn + way), 1)
}

const kind = {
  layer: -3,
  paint(it, b) {
    const [x, y] = corner(it)
    write(b, it.text, x, y, { color: white, font: 'lean', width: it.width })
    if (it.arrow) arrow(b, x, y, it.arrow)
  },
}

/** `arrow` from and to, in squares from the corner of the writing. */
export const note = ({ width = 120, arrow = null, ...more }) => ({
  ...more,
  width,
  arrow,
  free: true,
  kind,
})

const [wide, tall] = [84, 12]
const plate = {
  layer: -3,
  paint(it, b, w) {
    const [x, y] = corner(it)
    const [n, signal, text] = it.later
    const lines = w.on(it.land, signal) ? it.lines.with(n, text) : it.lines
    const high = lines.length * tall
    b.d('#1b3566', x, y, wide, high)
    for (let n = 0; n <= lines.length; n++) b.d(thin, x, y + n * tall, wide, 1)
    for (const u of [0, wide]) b.d(thin, x + u, y, 1, high + 1)
    for (const [n, text] of lines.entries())
      write(b, text, x + 5, y + 3 + n * tall, { color: white, font: 'small' })
  },
}

/**
 * The block every sheet has in a corner, printed, a line for each thing that has to be said about it.
 * `later: [n, signal, text]` what line `n` says from the signal on.
 */
export const block = (options) => ({ ...options, free: true, kind: plate })
