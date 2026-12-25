const rock = '#5c6991'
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
      const [left, top] = [it.x - it.w / 2, it.y - it.h]
      const floor = top - shaft * 16
      const x = it.x - 16
      // A little more than the room, because its edge is drawn on the squares around it.
      d(rock, left - 5, top - 5, it.w + 10, it.h + 12)
      d(rock, x - 20, floor, 40, shaft * 16)
      for (const [from, tall, tone] of crust) d(tone, x - 20, floor + from, 40, tall)
      d(edge, x - 20, floor, 40, 1)
      for (const u of [-17, 16]) d(edge, x + u, floor + 1, 1, 9)
    },
  },
  w: cols * 16,
  h: rows * 16,
  free: true,
  opens: when,
  when,
  ...more,
})
