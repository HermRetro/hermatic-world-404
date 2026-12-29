// The fronts along the Street that nobody has poured ink into: where each begins, how wide it is, its eaves and
// its ridge, its windows counted from its corner, and its door. The wall draws them and the evening lights them.
const front = (c, w, eaves, roof, windows, door = null) => ({ c, w, eaves, roof, windows, door })

export const houses = [
  front(
    154,
    5.4,
    28,
    25,
    [
      [0.8, 29.4],
      [3.2, 29.4],
    ],
    1.9,
  ),
  front(160.4, 6, 26, 25.6, [
    [0.8, 27.4, 'lamp'],
    [3.6, 27.4],
    [0.8, 30.6],
    [3.6, 30.6],
  ]),
  front(
    167.4,
    5,
    29,
    24.6,
    [
      [1.8, 27],
      [0.6, 30.4, 'somebody'],
      [3, 30.4, 'table'],
    ],
    2.8,
  ),
  front(
    173.2,
    6.6,
    27,
    26.4,
    [
      [0.8, 28.6, 'chair'],
      [2.8, 28.6],
      [4.8, 28.6],
    ],
    4,
  ),
  front(191.6, 5, 28.4, 25.4, [
    [0.8, 29.8],
    [3, 29.8],
  ]),
]

/** How wide and high a window is, in squares. */
/** @type {[number, number]} */
export const pane = [1.3, 1.8]
/** Column and row of the upper left corner of each. */
export const windows = houses.flatMap(({ c, windows: own }) =>
  own.map(([u, v, forRing]) => ({ x: c + u, y: v, forRing })),
)
