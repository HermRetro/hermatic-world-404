import { at } from '../../kit/place.js'
import { upperRing } from '../parts/arrow.js'
import { plumage } from '../parts/bird.js'
import { drawn } from '../parts/drawn.js'
import { rope } from '../parts/rope.js'

// What is only drawn between the way in and the cliff.

export const west = [
  // 13. A rope whose ring hangs too high for a hand.
  drawn({
    id: 'rope',
    ring: [24, 48],
    // From the ledge the rope leads to she can bend down for the pot.
    reach: 62,
    parts: [
      {
        area: [
          [27.3, 41],
          [27.7, 41],
          [27.7, 55],
          [27.3, 55],
        ],
        tone: '#d48a59',
      },
    ],
    strokes: [
      [
        [27.3, 46.6],
        [26.4, 47.4],
        [25.4, 47.2],
        [24.8, 48.3],
      ],
    ],
    along: ['rope-hung'],
  }),
  at(27, 48, rope({ id: 'rope-hung', from: -8, to: 6 })),

  // 11. The large bird. It holds ink only with the square of the Edge in its wing.
  drawn({
    id: 'bird',
    ...plumage,
    alive: true,
    gaps: [{ at: [26.5, 26], way: [0, -1], shut: 'home:edge-3' }],
    along: ['bird-ride'],
  }),

  // 2. Three boards on the face of the cliff.
  drawn({
    id: 'stair',
    ring: [57, 28],
    // On the outside of the cliff. Above and below can both reach its lip.
    mouth: [14, -10],
    reel: upperRing,
    reach: 45,
    parts: [
      {
        area: [
          [58, 29],
          [62, 29],
          [62, 29.5],
          [58, 29.5],
        ],
        tone: '#9f514b',
        shade: '#6d3945',
      },
      {
        area: [
          [58, 27],
          [60, 27],
          [60, 27.5],
          [58, 27.5],
        ],
        tone: '#9f514b',
        shade: '#6d3945',
      },
      {
        area: [
          [58, 29.5],
          [58.5, 29.5],
          [60.6, 29.5],
          [58, 31],
        ],
        tone: '#6d3945',
        rim: null,
      },
      {
        area: [
          [58, 27.5],
          [59.4, 27.5],
          [58, 28.6],
        ],
        tone: '#6d3945',
        rim: null,
      },
    ],
    boards: [
      [58, 61, 29],
      [58, 59, 27],
    ],
  }),

  // A tree with a flat crown one can stand on.
  drawn({
    id: 'tree',
    ring: [71, 35],
    parts: [
      {
        area: [
          [71.1, 33.6],
          [72, 33.6],
          [72.1, 35.4],
          [72.7, 36],
          [70.5, 36],
          [71.1, 35.4],
        ],
        tone: '#694459',
        shade: '#3a3656',
        rim: null,
      },
      {
        area: [
          [69, 33.8],
          [69.4, 33.2],
          [70, 33],
          [74, 33],
          [74.8, 33.3],
          [75.2, 33.9],
          [74.4, 34.4],
          [73.4, 34.2],
          [72.6, 34.7],
          [71.4, 34.4],
          [70.4, 34.7],
          [69.6, 34.3],
        ],
        tone: '#7a5a4e',
        shade: '#5c4450',
        rim: '#ffcc87',
      },
    ],
    strokes: [
      [
        [71.5, 34.6],
        [70.8, 34],
      ],
      [
        [71.6, 34.5],
        [72.6, 34],
      ],
    ],
    boards: [[70, 73, 33]],
  }),

  // 3. A hole for a mouse in the side of the plan chest.
  drawn({
    id: 'mouse-hole',
    beside: -14,
    ring: [55, 52],
    upon: true,
    parts: [
      {
        area: [
          [56, 54],
          [56, 52.7],
          [56.3, 52.2],
          [56.7, 52.2],
          [57, 52.7],
          [57, 54],
        ],
        tone: '#0e1530',
        rim: null,
      },
    ],
    strokes: [
      [
        [55.8, 52.6],
        [56.1, 52.6],
      ],
    ],
    opens: { at: [56, 52], hole: ['.', '.'], whole: ['=', '='] },
  }),
]
