import { cream, ink, peach } from '../../../art/brush.js'
import { drawn } from '../parts/drawn.js'

const pane = (b, x, y, w, h) => {
  b.d(ink, x - 1, y - 1, w + 2, h + 2)
  b.d('#ed965b', x, y, w, h)
  b.d(peach, x, y, w, h >> 1)
  b.d(cream, x + 2, y + 2, 5, 2)
  b.d(ink, x + (w >> 1), y, 1, h)
  b.d(ink, x, y + (h >> 1), w, 1)
}

export const street = [
  // 5. The manhole. Whoever has learned that ink gives her something to stand on falls in.
  drawn({
    id: 'manhole',
    ring: [162, 35],
    mouth: [18, -4],
    reach: 18,
    parts: [
      {
        area: [
          [163, 36],
          [166, 36],
          [165.8, 36.5],
          [163.2, 36.5],
        ],
        tone: '#0e1530',
        rim: null,
      },
    ],
    strokes: [
      [
        [162.8, 35.8],
        [166.2, 35.8],
      ],
    ],
    opens: {
      at: [163, 36],
      hole: ['...', '...', '...', '...'],
      whole: ['###', '###', '###', '###'],
    },
  }),
  // The one house of the street that has a ring. Its front has a roof and window boards, and no inside.
  drawn({
    id: 'house',
    ring: [182, 34],
    parts: [
      {
        area: [
          [183, 34],
          [183, 28.4],
          [191, 28.4],
          [191, 34],
        ],
        tone: '#7d5560',
        shade: '#5c3f56',
        rim: null,
      },
      {
        area: [
          [182.4, 28.5],
          [183, 27],
          [191, 27],
          [191.6, 28.5],
        ],
        tone: '#a45658',
        shade: '#7a3a4c',
      },
      {
        area: [
          [188.4, 27],
          [189.6, 27],
          [189.6, 25.4],
          [188.4, 25.4],
        ],
        tone: '#5c3f56',
        shade: '#3a3656',
      },
    ],
    strokes: [
      [
        [186.2, 34],
        [186.2, 31],
        [187.8, 31],
        [187.8, 34],
      ],
      [
        [183, 32],
        [185.8, 32],
      ],
      [
        [188.2, 32],
        [191, 32],
      ],
      [
        [183, 29],
        [191, 29],
      ],
      ...[183.6, 188.6].map((c) => [
        [c, 29.6],
        [c + 1.8, 29.6],
        [c + 1.8, 31.4],
        [c, 31.4],
        [c, 29.6],
      ]),
    ],
    detail(b, px) {
      for (const c of [183.6, 188.6]) {
        const [x, y] = px(c, 29.6)
        pane(b, x, y, 29, 28)
      }
      const [x, y] = px(186.2, 31)
      b.d(ink, x, y, 26, 48)
      b.d('#41234b', x + 2, y + 2, 22, 46)
      b.d(peach, x + 18, y + 24, 2, 3)
      for (const [c, r, n] of [
        [183, 32, 45],
        [188.2, 32, 45],
        [183, 29, 128],
      ]) {
        const [u, v] = px(c, r)
        b.d(ink, u, v - 1, n, 6)
        b.d('#9f514b', u, v, n, 3)
        b.d(peach, u, v, n, 1)
      }
    },
    boards: [
      [183, 190, 27],
      [183, 185, 32],
      [188, 190, 32],
      [183, 190, 29],
    ],
  }),
]
