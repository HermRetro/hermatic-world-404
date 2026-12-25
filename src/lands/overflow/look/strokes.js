// Somebody has kept count on the wall, in fives.
const cut = '#c4d3e4'
const deep = '#131a38'

const kind = {
  layer: -5,
  paint(it, b) {
    const [x, y] = [Math.round(it.x) - it.w / 2, Math.round(it.y) - it.h]
    for (let n = 0; n < it.count; n++) {
      const [five, k] = [Math.floor(n / 5), n % 5]
      const [u, v] = [x + (five % 3) * 18, y + Math.floor(five / 3) * 13]
      // Every one a little different from the one before.
      const off = (n * 7) % 3
      if (k === 4) {
        b.line(deep, u - 2, v + 8, u + 12, v + 3, 2)
        b.line(cut, u - 2, v + 7, u + 12, v + 2, 1)
        continue
      }
      b.d(deep, u + k * 3 + 1, v + off, 1, 9)
      b.d(cut, u + k * 3, v + off, 1, 8 + (n % 2))
    }
  },
}

export const strokes = (count, more = {}) => ({ kind, count, w: 50, h: 37, free: true, ...more })
