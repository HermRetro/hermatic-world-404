import { calmAt } from '../places.js'

const rock = '#5c6991'
const cellar = '#1c1a30'
const edge = '#fff8e0'
/** @type {[number, number, string][]} The tones of the rock under a floor, from its upper edge down. */
const crust = [
  [0, 3, '#f1f3f6'],
  [3, 3, '#c9d3e6'],
  [6, 5, '#a4b1d2'],
  [11, 7, '#8593b9'],
]

/**
 * Rock painted over a hidden room and over the way down to it, until its hatch has been opened. `cols` and `rows`
 * are the room, `shaft` the squares between it and the floor above. Only two seams in the floor are to be seen.
 */
export const cover = ({ cols, rows, shaft, when, ...more }) => ({
  kind: {
    layer: 9,
    paint(it, { d }, w) {
      if (w.meets(it)) return
      // Wider than the room, because its edge is drawn on the squares around it.
      const [left, wide] = [it.x - it.w / 2 - 18, it.w + 36]
      const floor = it.y - it.h - shaft * 16
      d(rock, left, floor, wide, it.y - floor)
      // Below its floor the snow frays out into the dark rock, a small square at a time.
      for (let y = it.y - 4; y < it.y + 28; y += 8)
        for (let x = left & ~7; x < left + wide; x += 8)
          d(calmAt(x + 4, y + 4) ? cellar : rock, x, y, 8, 8)
      for (const [from, tall, tone] of crust) d(tone, left, floor + from, wide, tall)
      d(edge, left, floor, wide, 1)
      for (const u of [-33, 0]) d(edge, it.x + u, floor + 1, 1, 9)
    },
  },
  w: cols * 16,
  h: rows * 16,
  free: true,
  opens: when,
  when,
  ...more,
})
