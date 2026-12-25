// A thin arrow with a point at both ends: this goes up, and it goes down again.
const thin = '#a9cdf0'
const kind = {
  layer: 1,
  paint(it, { d }) {
    const x = Math.round(it.x)
    const [top, foot] = [Math.round(it.y) - it.long, Math.round(it.y)]
    for (let y = top; y <= foot; y++) if ((y - top) % 6 < 4) d(thin, x, y)
    for (let n = 1; n < 4; n++) {
      d(thin, x - n, top + n)
      d(thin, x + n, top + n)
      d(thin, x - n, foot - n)
      d(thin, x + n, foot - n)
    }
  },
}
/** `long` pixels upwards from its foot. */
export const bothWays = (options) => ({ kind, free: true, ...options })
