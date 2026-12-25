import { at } from '../../kit/place.js'
import { cream, ink } from '../../../art/brush.js'
import { drawn } from '../parts/drawn.js'
import { pencilled } from '../parts/pencil.js'

const books = ['#a45658', '#3d6a72', '#c57351', '#555073', '#d9a24e', '#6b4460']

// Once somebody has been down there, the pencil cannot draw this line any more without a small grin.
function grin(it, b, w, color) {
  if (!w.found.has('unfinished/forgotten-ring')) return
  for (let n = -6; n <= 6; n++) b.d(color, it.x + 9 + n, it.y - 24 - Math.round((n * n) / 9))
  for (const u of [4, 13]) b.d(color, it.x + u, it.y - 36, 1, 3)
}

export const below = [
  // 4. The bookcase. Its base has a gap of two squares, as wide as a dog.
  drawn({
    id: 'bookcase',
    ring: [98, 52],
    parts: [
      {
        area: [
          [100, 45],
          [106, 45],
          [106, 54],
          [100, 54],
        ],
        tone: '#6d3945',
        shade: '#41234b',
        lines: [
          [
            [102, 54],
            [100, 54],
            [100, 45],
            [106, 45],
            [106, 54],
            [104, 54],
          ],
        ],
      },
    ],
    strokes: [
      [
        [100, 48],
        [106, 48],
      ],
      [
        [100, 51],
        [106, 51],
      ],
      [
        [100, 52.5],
        [99, 52.5],
      ],
    ],
    detail({ d }, px) {
      for (const [n, row] of [48, 51, 54].entries()) {
        const [x, y] = px(100, row)
        d('#2a1c33', x + 3, y - 43, 90, 40)
        d('#c57351', x + 2, y - 3, 92, 2)
        for (let u = 5, k = n * 2; u < 84; k++) {
          const [wide, tall] = [5 + ((k * 7) % 5), 20 + ((k * 11) % 13)]
          if (k % 6 !== 5) {
            d(ink, x + u - 1, y - 4 - tall, wide + 2, tall + 1)
            d(books[k % books.length], x + u, y - 3 - tall, wide, tall)
            d(cream, x + u + 1, y + 1 - tall, wide - 2, 1)
          }
          u += wide + 1
        }
      }
    },
    boards: [
      [100, 105, 51],
      [100, 105, 48],
      [100, 105, 45],
    ],
    gaps: [{ at: [103, 54], wide: 2 }],
  }),

  // 6. A cupboard whose right side is the open lid of a hatch, and only pencil.
  drawn({
    id: 'cupboard',
    ring: [125, 52],
    parts: [
      {
        area: [
          [123, 49],
          [128, 49],
          [128, 54],
          [123, 54],
        ],
        tone: '#7a4a55',
        shade: '#5c344a',
        lines: [
          [
            [128, 51],
            [128, 49],
            [123, 49],
            [123, 54],
            [128, 54],
          ],
        ],
      },
    ],
    strokes: [
      [
        [124.6, 49.6],
        [124.6, 53.4],
      ],
      [
        [126.4, 49.6],
        [126.4, 53.4],
      ],
    ],
    detail({ d, line }, px) {
      const [x, y] = px(125.5, 50)
      d('#2a1c33', x - 14, y - 4, 28, 54)
      d('#c57351', x - 14, y, 28, 2)
      line(cream, x, y + 2, x, y + 6)
      line(cream, x, y + 6, x - 8, y + 12)
      line(cream, x, y + 6, x + 8, y + 12)
      d(cream, x - 8, y + 12, 17, 1)
    },
    joins: [{ to: 'hatch', open: 'lid' }],
  }),
  at(128, 53, pencilled({ id: 'lid-line', dx: -8, to: [0, -3], sets: 'lid', more: grin })),
  drawn({
    id: 'hatch',
    ring: [129, 54],
    hidden: true,
    parts: [
      {
        area: [
          [128, 54],
          [131, 54],
          [131, 54.6],
          [128, 54.6],
        ],
        tone: '#0e1530',
        rim: null,
      },
    ],
    strokes: [
      [
        [128, 54.6],
        [128, 55.8],
      ],
      [
        [131, 54.6],
        [131, 55.8],
      ],
    ],
    joins: [{ to: 'cupboard', open: 'lid' }],
    opens: { at: [128, 54], hole: ['...', '...'], whole: ['###', '###'] },
  }),
]
