// Weed on the floor of the Nave. It stands as high as the water lets it, and lies down when that goes.
const tones = ['#0b2a33', '#1a4d53', '#2f7f7a']

/** How long one of them can be now, in pixels. */
export const stands = (it, w) => {
  const level = w.levelAt(it.x, it.y - 4)
  return level === null ? 6 : Math.max(6, Math.min(it.h, it.y - level - 8))
}

const kind = {
  layer: -3,
  paint(it, b, w, t) {
    const tall = stands(it, w)
    for (let n = 0; n < 4; n++) {
      const high = tall * (1 - 0.17 * n)
      const root = it.x - 9 + n * 6
      for (let v = 0; v < high; v += 3) {
        // The higher, the farther it leans with whatever goes by.
        const x = root + (v / 26) * Math.sin(t * 0.6 + it.x * 0.05 + n * 1.3 - v * 0.035) * 2.4
        const y = it.y - v - 3
        // Ribbons with a wavy edge that end in a point.
        const wide = Math.min((high - v) / 5, 3.5 + 1.8 * Math.sin(v * 0.24 + n * 2))
        b.d(tones[0], x - wide / 2 - 1, y, wide + 2, 3)
        b.d(tones[(n % 2) + 1], x - wide / 2, y, wide, 3)
      }
    }
  },
}

/** `tall` squares of it, if there is water for that. */
export const weed = ({ tall, ...more }) => ({ kind, w: 26, h: tall * 16, ...more })
