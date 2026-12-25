import { size } from '../../kit/tiles.js'

// Below the last rock there is nothing, and it goes on. Who falls into it is wound back to where she stood, and
// what falls into it lies at home again. Once `free` is on, somebody down there does that: see the design, 12.
const deep = 3 * size

const kind = {
  always: true,
  touch(it, w, h) {
    if (!w.on(it.land, 'free')) w.hurt(h, 'fall')
  },
  step(it, w) {
    if (w.ticks % 12) return
    for (const one of w.awake)
      if (one.what !== undefined && one !== w.carried && one.y > it.y - deep && one.land === it.land)
        w.begin(one)
  },
}

/** The nothing under a whole land, `at` its upper left corner, `cols` and `rows` its size. */
export const white = ({ at: [x, y], cols, rows }) => ({
  kind,
  id: 'white',
  free: true,
  x: x + (cols * size) / 2,
  y: y + rows * size,
  w: cols * size,
  h: deep,
})
