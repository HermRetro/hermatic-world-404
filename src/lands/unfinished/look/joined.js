// The third tower, the one nobody has drawn: both versions, wall to wall. Lines in squares of the land, so that a
// small picture of it can be held against the large ones.
export const lines = [
  // The slim one with its roof, its flag and its balcony.
  [
    [100, 36],
    [100, 9],
    [108, 9],
    [108, 36],
    [100, 36],
  ],
  [
    [100, 9],
    [101.7, 3],
    [103.4, 9],
  ],
  [
    [101.7, 3],
    [101.7, 1.8],
    [102.8, 2.2],
    [101.7, 2.5],
  ],
  [
    [100, 18],
    [98.8, 18],
    [98.8, 17],
  ],
  // The broad one.
  [
    [108, 13],
    [122, 13],
    [122, 36],
    [108, 36],
  ],
  [
    [117, 13],
    [117, 11],
    [118.6, 11],
    [118.6, 13],
  ],
  [
    [108, 17],
    [115, 17],
    [115, 13],
  ],
  // Boards of both, one storey through the other.
  ...[33, 30, 27, 24, 21].map((r) => [
    [100, r],
    [122, r],
  ]),
  ...[18, 15, 12].map((r) => [
    [100, r],
    [108, r],
  ]),
  ...[19, 16].map((r) => [
    [115, r],
    [122, r],
  ]),
]
/** The lit room, and the door that leads into it. Column, row, width and height. */
export const room = [108, 13.4, 7, 3.6]
export const door = [107, 15.6, 1, 2.4]
export const corner = [98.8, 1.8]
export const measure = [23.2, 34.2]

/** Draws it at a scale of `s` pixels a square, `u` of it from the ground up. */
export function joined(b, x, y, s, tone, { u = 1 } = {}) {
  const px = ([c, r]) => [x + Math.round((c - corner[0]) * s), y + Math.round((r - corner[1]) * s)]
  const top = 36 - (36 - corner[1]) * u
  for (const line of lines)
    for (let n = 1; n < line.length; n++) {
      const [[c, r], [C, R]] = [line[n - 1], line[n]]
      if (Math.max(r, R) < top) continue
      b.line(tone, ...px([c, Math.max(r, top)]), ...px([C, Math.max(R, top)]), 1)
    }
}
/**
 * Where a piece of it lies in such a picture: `[x, y, w, h]`.
 * @returns {any}
 */
export const boxIn = (/** @type {number[]} */ [c, r, w, h], x, y, s) => [
  x + Math.round((c - corner[0]) * s),
  y + Math.round((r - corner[1]) * s),
  Math.round(w * s),
  Math.round(h * s),
]
