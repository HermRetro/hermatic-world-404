const R = Math.round

/**
 * Small bare footprints in the dust of a stair, one step after another: `marks` in pixels from here. They are the
 * way she went, and they end where she sits.
 */
export const footprints = ({ marks, ...more }) => ({
  kind: {
    layer: 1,
    paint(it, b) {
      for (const [n, [dx, dy]] of marks.entries()) {
        const [x, y] = [R(it.x + dx), R(it.y + dy)]
        const side = n % 2 ? 1 : -1
        b.d('#dfeee0', x + side, y, 4, 2)
        for (const u of [0, 2]) b.d('#dfeee0', x + side + 5, y - 1 + u)
      }
    },
  },
  w: 150,
  h: 130,
  free: true,
  era: 'then',
  ...more,
})
