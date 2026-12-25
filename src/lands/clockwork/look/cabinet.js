import { drift, speck, tint } from '../../kit/paint/raster.js'

// The case of the great clock, seen from inside: dark red wood, framed along every edge like a picture, with a
// thread of brass let into it. Further in, the rings of the tree it was made from.
export function cabinet({
  cap = ['#fff0c0', '#f2b56c', '#a35a45'],
  bands = [
    ['#e59a5c', 1],
    ['#a8603f', 4],
    ['#5b2f3b', 6],
    ['#7c443f', 9],
    ['#e0a35a', 10],
    ['#3a1f2f', 12],
    ['#65363d', 21],
    ['#2d1828', 23],
  ],
  wood = ['#4a2838', '#432433', '#3a202f', '#32192b', '#291728', '#211624'],
  ring = ['#573241', '#513040', '#46293a', '#3b2234', '#2f1c2d', '#251828'],
  deep = '#191420',
} = {}) {
  const lid = cap.map((one) => tint(one))
  const edge = new Uint32Array(64)
  let n = 0
  for (const [tone, to] of /** @type {[string, number][]} */ (bands))
    while (n < to) edge[n++] = tint(tone)
  const frame = n
  const [grain, dark] = [wood.map((one) => tint(one)), tint(deep)]
  const rings = ring.map((one) => tint(one))
  return {
    soft: false,
    deep,
    tone(x, y, up, down, across) {
      if (up < lid.length) return lid[up]
      const inside = Math.min(up, down, across)
      if (inside < frame) return edge[inside]
      // Boards stand upright beside each other, each with its own grain.
      const board = Math.floor(x / 48)
      const shade = speck(board, 7, 5)
      if (((x % 48) + 48) % 48 === 0) return dark
      const flow = drift(x * 0.035 + board * 3, y * 0.012, 6) * 9
      const line = flow - Math.floor(flow)
      // The farther in, the darker, until it is as dark as the rock beside it.
      const deeper = 1.5 * drift(x * 0.05, y * 0.05, 4)
      const level = Math.floor((inside - frame) / 6 + shade * 1.4 + deeper)
      if (level >= grain.length) return dark
      return line < 0.12 ? rings[level] : grain[level]
    },
  }
}

/** The wood of a wall one looks at: panels with a bevel, `pattern` 0 keeps them plain. */
export function panels({ tones, wide = 64, tall = 80 }) {
  const [dark, low, base, high] = tones.map((one) => tint(one))
  return {
    tone(x, y, gap) {
      const u = ((x % wide) + wide) % wide
      const v = (((y - 4) % tall) + tall) % tall
      const [a, b] = [Math.min(u, wide - 1 - u), Math.min(v, tall - 1 - v)]
      const near = gap < 10 + 5 * drift(x * 0.08, y * 0.08, 3)
      if (Math.min(a, b) < 1) return dark
      const at = Math.min(a, b)
      if (at === 9) return u < wide / 2 && v < tall / 2 ? dark : near ? low : high
      if (at === 10) return low
      if (near) return dark
      if (at < 9) return low
      return drift(x * 0.02 + 40, y * 0.2, 8) > 0.68 ? low : base
    },
  }
}
