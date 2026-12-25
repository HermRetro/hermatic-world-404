import { at } from '../../kit/place.js'
import { cream, ink, peach } from '../../../art/brush.js'
import { drawn } from '../parts/drawn.js'
import { loft } from '../parts/loft.js'
import { pencilled } from '../parts/pencil.js'

// Two versions of one tower, line over line. They share the wall at column 108, and its foot is pencil: as long as
// that stands, each is a house of its own, and only one can hold ink at a time.
const wall = 108

const stones = (b, px, [c0, c1], [r0, r1], light, dark) => {
  for (let r = r0; r < r1; r++)
    for (let c = c0; c < c1; c++) {
      const n = (c * 7 + r * 13) % 11
      const [x, y] = px(c, r)
      if (n < 3) b.d(n ? dark : light, x + 3 + n * 2, y + 6, 7, 1)
      if (n === 5) b.d(dark, x + 1, y + 11, 11, 1)
    }
}
const lit = (b, x, y, w, h) => {
  b.d(ink, x - 1, y - 1, w + 2, h + 2)
  b.d('#ed965b', x, y, w, h)
  b.d(peach, x, y, w, h >> 1)
  b.d(cream, x + 1, y + 1, w >> 1, 2)
  b.d(ink, x + (w >> 1), y, 1, h)
}
const round = (b, x, y, r, tone) => {
  b.disk(ink, x, y, r + 1)
  b.disk(tone, x, y, r)
  b.d(ink, x - r, y, 2 * r, 1)
  b.d(ink, x, y - r, 1, 2 * r)
  b.d('#a87a88', x - (r >> 1), y - (r >> 1) - 1, 3, 1)
}
const planks = (b, px, boards) => {
  for (const [a, z, r] of boards) {
    const [x, y] = px(a, r)
    const wide = (z + 1 - a) * 16
    b.d(ink, x, y - 1, wide, 7)
    b.d('#9f514b', x, y, wide, 4)
    b.d(peach, x, y, wide, 1)
  }
}

const eyes = [
  [111, 28.4],
  [118, 28.4],
  [111, 22.4],
  [118, 22.4],
]
const circle = ([c, r]) =>
  Array.from({ length: 17 }, (_, n) => [
    c + 0.9 * Math.cos((n * Math.PI) / 8),
    r + 0.9 * Math.sin((n * Math.PI) / 8),
  ])

const windows = [31, 25, 19.2, 13]

const slim = [33, 30, 27, 24, 21, 18, 15, 12, 9].map((r) => [100, 107, r])
const broad = [
  ...[33, 30, 27, 24, 21].map((r) => [108, 121, r]),
  [115, 121, 19],
  [115, 121, 16],
  [108, 121, 13],
]

export const towers = [
  // 7, 12. Version 1: slim, with a pointed roof, a balcony, and a door that opens on nothing.
  drawn({
    id: 'tower-a',
    ring: [102, 34],
    sets: 'tower-a',
    not: 'tower-b',
    parts: [
      {
        area: [
          [100, 9],
          [wall, 9],
          [wall, 36],
          [100, 36],
        ],
        tone: '#6b4a66',
        shade: '#4e3857',
        lines: [
          [
            [wall, 34],
            [wall, 9],
            [100, 9],
            [100, 36],
            [wall, 36],
          ],
        ],
      },
      // Its roof stands on the left half, so that the top can be walked.
      {
        area: [
          [100, 9],
          [101.7, 3],
          [103.4, 9],
        ],
        tone: '#a45658',
        shade: '#7a3a4c',
      },
      {
        area: [
          [98.8, 18],
          [100, 18],
          [100, 18.6],
          [98.8, 18.6],
        ],
        tone: '#9f514b',
      },
    ],
    strokes: [
      ...slim.slice(0, -1).map(([a, , r]) => [
        [a, r],
        [wall, r],
      ]),
      [
        [106.6, 18],
        [106.6, 16],
        [107.6, 16],
        [107.6, 18],
      ],
      [
        [98.8, 18],
        [98.8, 17],
        [100, 17],
      ],
      [
        [104, 36],
        [104, 34],
        [105.4, 34],
        [105.4, 36],
      ],
      ...windows.map((r) => [
        [101.4, r],
        [102.2, r],
        [102.2, r + 1.2],
        [101.4, r + 1.2],
        [101.4, r],
      ]),
      [
        [101.7, 3],
        [101.7, 1.8],
        [102.8, 2.2],
        [101.7, 2.5],
      ],
    ],
    detail(b, px) {
      stones(b, px, [100, 106], [9, 36], '#8a6278', '#4e3857')
      for (const r of windows) {
        const [x, y] = px(101.4, r)
        lit(b, x, y, 12, 18)
      }
      const [x, y] = px(106.6, 16)
      b.d(ink, x, y, 17, 32)
      b.d('#2a1c33', x + 2, y + 2, 13, 30)
      planks(b, px, slim)
    },
    boards: slim,
    joins: [{ to: 'tower-b', open: 'foot' }],
    along: ['string'],
  }),
  // Version 2: broad, with a flat roof, round windows and a small room under the roof that has no door.
  drawn({
    id: 'tower-b',
    ring: [122, 34],
    sets: 'tower-b',
    not: 'tower-a',
    parts: [
      {
        area: [
          [wall, 13],
          [122, 13],
          [122, 36],
          [wall, 36],
        ],
        tone: '#7d5560',
        shade: '#5c3f56',
        lines: [
          [
            [118, 36],
            [wall, 36],
          ],
          [
            [wall, 34],
            [wall, 13],
            [122, 13],
            [122, 36],
            [120, 36],
          ],
        ],
      },
      {
        area: [
          [117, 13],
          [118.6, 13],
          [118.6, 11],
          [117, 11],
        ],
        tone: '#5c3f56',
        shade: '#3a3656',
      },
    ],
    strokes: [
      ...broad.slice(0, -1).map(([a, z, r]) => [
        [a, r],
        [z + 1, r],
      ]),
      [
        [wall, 17],
        [115, 17],
        [115, 13],
      ],
      [
        [111, 15],
        [113, 15],
        [113, 16.4],
        [111, 16.4],
        [111, 15],
      ],
      ...eyes.map(circle),
    ],
    detail(b, px) {
      stones(b, px, [108, 121], [13, 36], '#9a6c70', '#5c3f56')
      for (const [c, r, tone] of [
        [111, 28.5, '#ed965b'],
        [118, 28.5, '#33507a'],
        [111, 22.5, '#33507a'],
        [118, 22.5, '#ed965b'],
      ])
        round(b, ...px(c, r), 14, tone)
      const [x, y] = px(108.4, 14)
      b.d(ink, x, y - 6, 104, 54)
      b.d('#41234b', x + 1, y - 5, 102, 52)
      b.d('#6d3945', x + 1, y + 41, 102, 6)
      const [u, v] = px(111, 15)
      lit(b, u, v, 30, 20)
      planks(b, px, broad)
    },
    boards: broad,
    joins: [{ to: 'tower-a', open: 'foot' }],
    gaps: [{ at: [119, 36], wide: 2 }],
  }),
  at(wall, 35, pencilled({ id: 'foot-line', dx: -8, to: [0, -2], until: 'foot' })),
  // 12. The lit room in the broad tower has its door in the slim one.
  at(wall, 16, loft({ id: 'loft', between: ['tower-a', 'tower-b'], wide: 7, high: 4 })),

  // The steps to the top of the one thing in colour.
  drawn({
    id: 'kitchen-steps',
    ring: [124, 9],
    parts: [
      {
        area: [
          [125, 8],
          [127, 8],
          [127, 10],
          [126.4, 10],
          [126.4, 8.6],
          [125.6, 8.6],
          [125.6, 10],
          [125, 10],
        ],
        tone: '#9f514b',
        shade: '#6d3945',
      },
    ],
    strokes: [
      [
        [125.6, 9.2],
        [126.4, 9.2],
      ],
      [
        [124.8, 9.5],
        [125, 9.5],
      ],
    ],
    boards: [[125, 126, 8]],
  }),
]
