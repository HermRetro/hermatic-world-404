// What the pencil draws on the wall while it goes its round, in pixels from the foot of each, y upwards below 0.
// Every list is one idea, thought over again.
const circle = (x, y, r, n = 12) =>
  Array.from({ length: n + 1 }, (_, i) => [
    Math.round(x + r * Math.cos((i / n) * 2 * Math.PI)),
    Math.round(y + r * Math.sin((i / n) * 2 * Math.PI)),
  ])
const spiral = (x, y, r) =>
  Array.from({ length: 27 }, (_, i) => [
    Math.round(x + r * (1 - i / 30) * Math.cos(i * 0.55)),
    Math.round(y + r * (1 - i / 30) * Math.sin(i * 0.55)),
  ])
const zigzag = (x, y, wide, high, n) =>
  Array.from({ length: n }, (_, i) => [x + (i * wide) / n, y - (i % 2 ? high : 0)])

const pup = [
  [-13, -8],
  [-16, -11],
  [-16, -19],
  [-21, -25],
  [-16, -19],
  [8, -19],
  [10, -27],
  [14, -30],
  [15, -26],
  [23, -23],
  [22, -20],
  [15, -19],
  [12, -8],
]
const legs = (...all) =>
  all.map((x) => [
    [x, -8],
    [x, 0],
    [x + 3, 0],
  ])

const front = [
  [-14, 0],
  [-14, -17],
  [14, -17],
  [14, 0],
]
const door = [
  [-4, 0],
  [-4, -9],
  [2, -9],
  [2, 0],
]
const roof = (tip) => [
  [-17, -16],
  [tip, -28],
  [17, -16],
]

const body = [
  [-12, -6],
  [-20, -10],
  [-10, -13],
  [0, -13],
  [5, -18],
  [10, -17],
  [14, -14],
  [9, -13],
  [6, -6],
  [-3, -3],
  [-12, -6],
]

const head = circle(0, -23, 6)
const phones = [
  [-6, -23],
  [-6, -28],
  [0, -31],
  [6, -28],
  [6, -23],
]
const dress = [
  [0, -17],
  [-5, -7],
  [5, -7],
  [0, -17],
]

const shell = spiral(-2, -11, 10)
const sole = [
  [-16, -1],
  [14, -1],
  [18, -6],
  [17, -13],
]

export const sketches = {
  hatches: [
    [zigzag(-16, -6, 36, 16, 13)],
    [zigzag(-16, -4, 30, 20, 9), zigzag(-10, -8, 32, 8, 15)],
    [spiral(0, -14, 13)],
  ],
  // Half a bird, a whole one, and one that has thought better of it.
  bird: [
    [body.slice(3, 9)],
    [
      body,
      [
        [-2, -3],
        [-2, 0],
        [2, 0],
      ],
      [
        [-8, -10],
        [-1, -7],
        [3, -11],
      ],
    ],
    [
      body,
      [
        [-20, -20],
        [14, -1],
      ],
      [
        [-18, -1],
        [14, -21],
      ],
    ],
  ],
  // How many legs does a dog need?
  dog: [
    [pup],
    [pup, ...legs(-12, 8)],
    [pup, ...legs(-14, -10, -6, -2, 2, 6, 10)],
    [pup, circle(-9, -4, 4), circle(8, -4, 4)],
  ],
  girl: [
    [head, phones],
    [
      head,
      phones,
      dress,
      [
        [-3, -7],
        [-3, 0],
      ],
      [
        [3, -7],
        [3, 0],
      ],
      [
        [-2, -13],
        [-9, -9],
      ],
      [
        [2, -13],
        [9, -20],
      ],
    ],
    [
      head,
      phones,
      dress,
      [
        [-5, -7],
        [9, -7],
        [9, 0],
        [12, 0],
      ],
      [
        [5, -14],
        [10, -9],
      ],
    ],
  ],
  house: [
    [front, roof(0), door],
    [
      front,
      roof(9),
      door,
      [
        [-10, -22],
        [-10, -30],
        [-6, -30],
        [-6, -25],
      ],
    ],
    [
      [
        [-14, 0],
        [-10, -17],
        [17, -18],
        [14, 0],
      ],
      [
        [-14, -16],
        [6, -29],
        [20, -18],
      ],
      door,
    ],
  ],
  snail: [
    [shell, sole],
    [
      shell,
      sole,
      [
        [-24, -6],
        [-17, -6],
      ],
      [
        [-28, -11],
        [-17, -11],
      ],
      [
        [-25, -16],
        [-15, -16],
      ],
    ],
    [
      circle(-2, -10, 9),
      sole,
      [
        [-5, -1],
        [-5, -8],
        [0, -8],
        [0, -1],
      ],
    ],
  ],
}
