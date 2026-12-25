import { ink, peach } from '../../../art/brush.js'
import { drawn } from '../parts/drawn.js'

// 12. A watering can. Its spout is as wide as a dog, and whatever goes in runs out there onto the floor of the Hall.
const tin = { tone: '#4a9392', shade: '#2f5f6c' }

export const can = [
  drawn({
    id: 'can',
    ring: [111, 35],
    parts: [
      // The spout, open at its end.
      {
        area: [
          [110.9, 34.7],
          [109.9, 33.7],
          [109.1, 33.7],
          [109.1, 34],
          [110.9, 35.6],
        ],
        ...tin,
        lines: [
          [
            [111, 34.7],
            [110.9, 34],
          ],
          [
            [109.1, 34],
            [109, 33.5],
          ],
          [
            [109.1, 34],
            [111, 35.6],
          ],
        ],
      },
      {
        area: [
          [111, 34.1],
          [113, 34.1],
          [113.3, 36],
          [110.8, 36],
        ],
        ...tin,
      },
    ],
    strokes: [
      // Its handle, over the top and down the back.
      [
        [111.2, 34.1],
        [111.5, 33.3],
        [112.6, 33.2],
        [113.6, 33.8],
        [113.9, 34.8],
        [113.3, 35.4],
      ],
      [
        [110.9, 34.6],
        [113.1, 34.6],
      ],
    ],
    detail({ d }, px) {
      const [x, y] = px(111.1, 34.6)
      d(ink, x, y, 32, 1)
      d(peach, x + 1, y + 1, 22, 1)
    },
    gaps: [{ at: [110, 34], wide: 2, way: [-1, 0] }],
  }),
]
