import { cream, ink, peach } from '../../../art/brush.js'
import { looks } from '../../kit/parts/folk/index.js'
import { drawn } from '../parts/drawn.js'

// 8. Supper for one: a lamp, somebody on a bench, a table laid for tea and a second chair. Four drawings that are
// one evening.
const wood = { tone: '#9f514b', shade: '#6d3945' }
const slab = (left, top, right, foot) => [
  [left, top],
  [right, top],
  [right, foot],
  [left, foot],
]

/** How high the bench and the chair are, in pixels. */
export const seat = 16

const kettle = [
  [171.6, 34.25],
  [171.45, 33.85],
  [171.7, 33.55],
  [172.5, 33.55],
  [172.75, 33.85],
  [172.6, 34.25],
]

export const supper = [
  drawn({
    id: 'lamp',
    ring: [161, 34],
    mouth: [-6, -22],
    reach: 10,
    sets: 'lamp',
    parts: [
      { area: slab(160.95, 35.7, 162.05, 36), tone: '#5c344a' },
      { area: slab(161.35, 30.9, 161.65, 35.7), tone: '#a85c50', shade: '#5c344a' },
      {
        area: [
          [161.05, 29.9],
          [161.95, 29.9],
          [162.6, 31.1],
          [160.4, 31.1],
        ],
        tone: '#a85c50',
        shade: '#5c344a',
      },
    ],
    strokes: [
      [
        [161.5, 29.9],
        [161.5, 29.5],
      ],
      [
        [161.35, 33.625],
        [161.125, 33.625],
      ],
    ],
    detail({ d }, px) {
      const [x, y] = px(160.6, 31.1)
      d(ink, x - 1, y - 1, 32, 4)
      d(cream, x, y, 30, 2)
    },
  }),

  // Round shoulders and two dots for eyes. Once there is ink, Maybe is somebody who sits there.
  drawn({
    id: 'somebody',
    beside: 24,
    ring: [168, 33],
    mouth: [-11, -4],
    reach: 19,
    sets: 'somebody',
    // Whoever has a stall is not to be rubbed out by mistake.
    quiet: 'stall',
    parts: [
      { area: slab(167.1, 35, 167.35, 36), ...wood },
      { area: slab(169.65, 35, 169.9, 36), ...wood },
      { area: slab(166.9, 34.2, 170.1, 34.5), ...wood },
      { area: slab(166.9, 35, 170.1, 35.25), ...wood },
    ],
    outside: [
      [
        [167.8, 35],
        [167.75, 34.5],
        [168, 34.2],
        [168, 33.65],
        [168.25, 33.45],
        [168.8, 33.45],
        [169, 33.65],
        [169, 34.2],
        [169.2, 34.5],
        [169.3, 35],
        [169.6, 35],
        [169.6, 35.95],
        [169.85, 35.95],
      ],
      [
        [168.45, 33.8],
        [168.45, 33.95],
      ],
      [
        [168.8, 33.8],
        [168.8, 33.95],
      ],
    ],
    rises: (it, b) =>
      looks.maybe.show(b.ctx, it.x, it.y + 32, { act: 'idle', n: 0, seat, wears: 'ink' }, 1),
    along: ['maybe'],
  }),

  drawn({
    id: 'table',
    ring: [172, 33],
    mouth: [-9, -8],
    reach: 16,
    sets: 'table',
    parts: [
      { area: slab(171.15, 34.5, 171.4, 36), ...wood },
      { area: slab(172.6, 34.5, 172.85, 36), ...wood },
      { area: kettle, tone: '#4a9392', shade: '#2f5f6c' },
      { area: slab(170.9, 34.25, 173.1, 34.5), ...wood },
    ],
    strokes: [
      // Spout and handle of the kettle.
      [
        [171.5, 34],
        [171.25, 33.65],
      ],
      [
        [171.8, 33.55],
        [171.9, 33.25],
        [172.3, 33.25],
        [172.4, 33.55],
      ],
    ],
    detail({ d }, px) {
      // Two cups, one to each side.
      for (const c of [170.95, 172.8]) {
        const [x, y] = px(c, 34.25)
        d(ink, x - 1, y - 6, 7, 6)
        d(cream, x, y - 5, 5, 4)
        d(peach, x, y - 2, 5, 1)
      }
    },
    boards: [[171, 172, 34.25]],
  }),

  drawn({
    id: 'chair',
    ring: [174, 34],
    reach: 12,
    sets: 'chair',
    parts: [
      { area: slab(173.35, 35.2, 173.55, 36), ...wood },
      { area: slab(174.4, 35.2, 174.65, 36), ...wood },
      { area: slab(174.35, 33.6, 174.65, 35.2), ...wood },
      { area: slab(173.25, 35, 174.65, 35.2), ...wood },
    ],
    boards: [[173.25, 173.65, 35]],
  }),
]
