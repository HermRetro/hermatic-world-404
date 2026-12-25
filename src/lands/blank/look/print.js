// The little picture on the Stamp: a lake, a cabin, a fire. Everything in lines that lie one way.

/** Its size, inside the teeth. */
export const print = { w: 204, h: 62, dx: 10, dy: 9 }

/**
 * Prints it with its upper left corner at `x, y`.
 * @param {(tone: string, x: number, y: number, w?: number, h?: number) => void} d
 * @param {number} x
 * @param {number} y
 * @param {{ ink: string, grey: string, paper: string }} tones its three tones
 */
export function printed(d, x, y, tones) {
  const { ink, grey, paper } = tones
  const { w, h } = print
  d(ink, x, y, w, 1)
  d(ink, x, y + h - 1, w, 1)
  d(ink, x, y, 1, h)
  d(ink, x + w - 1, y, 1, h)
  const hill = (u) => Math.round(22 + 7 * Math.sin(u * 0.034) + 4 * Math.sin(u * 0.09 + 1))
  for (let u = 2; u < w - 2; u++) {
    const top = hill(u)
    d(ink, x + u, y + top, 1, 1)
    for (let v = top + 2; v < 38; v++) if ((u + v) % 4 === 0) d(grey, x + u, y + v, 1, 1)
    for (let v = 39; v < h - 3; v += 3)
      if (Math.sin(u * 0.11 + v * 1.7) > -0.35) d(v < 45 ? grey : ink, x + u, y + v, 1, 1)
  }
  for (let u = 3; u < w - 3; u += 1) if (u % 5) d(ink, x + u, y + 38, 1, 1)
  // The sun above the lake, half down.
  for (let v = 0; v < 12; v++) {
    const half = Math.round(Math.sqrt(144 - (11 - v) ** 2))
    d(paper, x + 60 - half, y + 26 + v, 2 * half, 1)
    d(ink, x + 60 - half, y + 26 + v, 1, 1)
    d(ink, x + 59 + half, y + 26 + v, 1, 1)
  }
  // The shore with the cabin and its fire.
  d(paper, x + 118, y + 38, 80, 5)
  d(ink, x + 116, y + 43, 84, 2)
  d(ink, x + 150, y + 27, 26, 16)
  for (let n = 0; n < 9; n++) d(ink, x + 147 + n * 2, y + 26 - n, 32 - n * 4, 1)
  d(paper, x + 156, y + 32, 6, 6)
  d(paper, x + 168, y + 31, 5, 12)
  d(ink, x + 134, y + 41, 8, 2)
  for (const [u, v, k] of [
    [136, 36, 5],
    [138, 32, 8],
    [140, 37, 4],
  ])
    d(ink, x + u, y + v, 1, k)
}
