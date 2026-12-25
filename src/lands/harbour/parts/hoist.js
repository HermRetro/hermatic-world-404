import { flying, high } from '../look/flags.js'

const R = Math.round

const hoistKind = {
  layer: -3,
  paint(it, b, w, t) {
    const [x, top] = [R(it.x), R(it.y)]
    const foot = top + it.long
    // The line runs down both sides of the mast.
    b.d('#452b3e', x, top - 6, 1, it.long)
    for (const [n, name] of it.flags.entries())
      flying(b, name, x + it.way, top + n * (high + 7), it.way, t + n * 0.7 + it.x)
    b.d('#6b7ba6', x - 2, foot - 8, 5, 3)
  },
}

/** Flags that fly from a line, the first word at the top. Its square is that of the uppermost flag; `long` is how
 * far the line goes down from there, in pixels, `way` where the wind blows. */
export const hoist = ({ flags, way = 1, long = 160, ...more }) => ({
  kind: hoistKind,
  w: 80,
  h: 16,
  free: true,
  dy: -16,
  ...more,
  flags,
  way,
  long,
})
