// What she has done here, in as few strokes as possible, in pixels from the foot of each. The pencil puts one of them on
// the wall on every visit once there is nothing else to do.
const round = (x, y, r, n = 14) =>
  Array.from({ length: n + 1 }, (_, i) => [
    Math.round(x + r * Math.cos((i / n) * 2 * Math.PI)),
    Math.round(y + r * Math.sin((i / n) * 2 * Math.PI)),
  ])
const box = (x, y, w, h) => [
  [x, y],
  [x + w, y],
  [x + w, y - h],
  [x, y - h],
  [x, y],
]
/** Somebody with headphones: a round head, a skirt, two legs. */
const her = (x, y) => [
  round(x, y - 17, 5, 10),
  [
    [x - 5, y - 17],
    [x - 5, y - 21],
    [x, y - 24],
    [x + 5, y - 21],
    [x + 5, y - 17],
  ],
  [
    [x, y - 12],
    [x - 4, y - 5],
    [x + 4, y - 5],
    [x, y - 12],
  ],
  [
    [x - 2, y - 5],
    [x - 2, y],
  ],
  [
    [x + 2, y - 5],
    [x + 2, y],
  ],
]

const deeds = [
  // Supper: she, a table, and somebody on the other side.
  [
    'on:unfinished/supper',
    [
      ...her(-11, 0),
      box(-4, 0, 8, 8),
      round(11, -17, 5, 10),
      [
        [11, -12],
        [6, 0],
        [16, 0],
        [11, -12],
      ],
    ],
  ],
  // The round thing, and she on top of it.
  ['square:unfinished-2', [round(0, -8, 8), ...her(0, -16)]],
  // The dog, who has legs.
  [
    'unfinished/hound',
    [
      [
        [-10, -8],
        [-14, -14],
        [-10, -8],
        [6, -8],
        [9, -15],
        [15, -12],
        [8, -8],
      ],
      ...[-9, -5, 3, 7].map((x) => [
        [x, -8],
        [x, 0],
      ]),
    ],
  ],
  // Both towers in one, with a window.
  [
    'on:unfinished/loft',
    [
      box(-9, 0, 9, 26),
      box(0, 0, 11, 20),
      [
        [-9, -26],
        [-5, -34],
        [0, -26],
      ],
      box(3, -11, 4, 5),
    ],
  ],
  // The bird with somebody between its wings.
  [
    'home:edge-3',
    [
      [
        [-16, -20],
        [-6, -12],
        [0, -10],
        [7, -13],
        [17, -21],
      ],
      [
        [7, -13],
        [13, -11],
      ],
      round(0, -16, 3, 8),
    ],
  ],
  // The square of green, on its way.
  [
    'road/home-unfinished',
    [
      box(-8, -4, 16, 16),
      [
        [-8, -10],
        [-5, -16],
        [0, -18],
        [5, -16],
        [8, -10],
      ],
      [
        [-14, 0],
        [-20, 2],
      ],
      [
        [-13, -8],
        [-20, -7],
      ],
    ],
  ],
]
const duck = [
  [
    [-10, -4],
    [-14, -8],
    [-6, -9],
    [2, -8],
    [3, -15],
    [8, -17],
    [13, -14],
    [7, -12],
    [6, -4],
    [-10, -4],
  ],
  box(2, -17, 7, 6),
]

/** Those she has done, in order; the duck comes first, for everybody has met the duck. */
export const doneWith = (w) => [
  duck,
  ...deeds.filter(([name]) => w.found.has(name)).map(([, art]) => art),
]
