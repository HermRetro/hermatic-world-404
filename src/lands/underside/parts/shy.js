import { half } from '../../kit/body.js'
import { size } from '../../kit/tiles.js'

// A wall one can walk through and not fly through. The rock before the hidden room is only paint, and past it
// everybody falls who turns over in this land; whoever has her feet on something, goes in.
// She may be a fraction of a pixel in a wall before it stops her.
const slack = 2
const kind = {
  layer: -2,
  always: true,
  box(it, w) {
    const h = w.hero
    const outside = h && !h.ground && h.x + half <= it.left + slack
    return outside ? { left: it.left, right: it.left + size, top: it.y - it.h, bottom: it.y } : null
  },
  paint() {},
}

/** Closes the rows `from` to `to` at the left edge of column `col`. */
export const shy = ({ land, col, from, to, ...more }) => ({
  kind,
  x: land.at[0] + (col + 0.5) * size,
  y: land.at[1] + (to + 1) * size,
  w: size,
  h: (to + 1 - from) * size,
  left: land.at[0] + col * size,
  ...more,
})
