import { ink } from '../../../art/brush.js'

// A rope that is only there while something else is real.
export const rope = ({ from, to, ...more }) => ({
  ...more,
  free: true,
  gone: true,
  kind: {
    always: true,
    layer: -1,
    rope: (it) => [Math.round(it.x), it.y + from * 16, it.y + to * 16],
    paint(it, { d }) {
      const x = Math.round(it.x)
      for (let y = it.y + from * 16; y < it.y + to * 16; y++) {
        d(ink, x - 2, y, 4)
        d((y >> 1) % 3 ? '#d48a59' : '#ffcc87', x - 1, y, 2)
      }
      d(ink, x - 3, it.y + to * 16 - 6, 6, 5)
      d('#ffcc87', x - 2, it.y + to * 16 - 5, 4, 2)
    },
  },
})
