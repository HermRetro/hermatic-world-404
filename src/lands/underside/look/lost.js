import { lone } from './pair.js'

// What was dropped into the lake lies on nothing, in a row in the middle of it, half of it the one way up and
// half the other. Against the light one sees the shapes, and a warm edge where the light comes from.
const [dark, body, edge] = ['#3a1c38', '#552746', '#f3a672']

const wheel = (p, x, y, r) => {
  for (let n = 0; n < 40; n++) {
    const a = (n * Math.PI) / 20
    const [u, v] = [x + r * Math.cos(a), y + r * Math.sin(a)]
    p(Math.sin(a) > 0.6 ? edge : dark, Math.round(u), Math.round(v), 2, 2)
  }
  for (let n = -r + 2; n < r - 1; n += 2) {
    p(body, x + n, y)
    p(body, x, y + n)
  }
  p(dark, x - 1, y - 1, 3, 3)
}

const bell = {
  wide: 30,
  tall: 32,
  paint(p) {
    p(dark, 12, 0, 6, 4)
    for (let j = 0; j < 22; j++) {
      const half = j < 4 ? 14 - j : j < 16 ? 10 - Math.floor(j / 8) : 9 - (j - 15) * 1.1
      p(dark, 15 - half, 3 + j, 2 * half, 1)
      p(edge, 15 + half - 1, 3 + j, 1, 1)
    }
    p(body, 7, 9, 16, 2)
    p(edge, 11, 25, 8, 1)
    p(dark, 12, 25, 2, 6)
    p(dark, 17, 25, 2, 6)
    p(edge, 12, 30, 7, 1)
  },
}

const bicycle = {
  wide: 62,
  tall: 38,
  paint(p) {
    wheel(p, 13, 12, 11)
    wheel(p, 47, 12, 11)
    const bar = (x, y, X, Y) => {
      const long = Math.max(Math.abs(X - x), Math.abs(Y - y))
      for (let n = 0; n <= long; n++)
        p(dark, Math.round(x + ((X - x) * n) / long), Math.round(y + ((Y - y) * n) / long), 2, 2)
    }
    bar(13, 12, 22, 27)
    bar(13, 12, 29, 12)
    bar(29, 12, 21, 27)
    bar(29, 12, 41, 28)
    bar(22, 26, 41, 28)
    bar(47, 12, 40, 33)
    p(dark, 17, 29, 10, 3)
    p(edge, 17, 32, 10, 1)
    p(dark, 34, 33, 9, 2)
    p(edge, 34, 35, 9, 1)
    // A basket at the front, with a loaf in it.
    p(dark, 45, 23, 12, 8)
    p(body, 46, 25, 10, 1)
    p(body, 46, 28, 10, 1)
    p(edge, 47, 31, 8, 2)
  },
}

const piano = {
  wide: 62,
  tall: 52,
  paint(p) {
    p(dark, 3, 0, 5, 24)
    p(dark, 54, 0, 5, 24)
    p(dark, 1, 4, 60, 5)
    p(dark, 1, 22, 60, 6)
    p(dark, 4, 9, 54, 40)
    p(dark, 2, 48, 58, 3)
    p(edge, 2, 51, 58, 1)
    p(edge, 0, 28, 62, 1)
    for (let x = 4; x < 58; x += 4) p('#ffcc87', x, 25, 3, 3)
    for (const x of [7, 11, 19, 23, 27, 35, 39, 47, 51]) p(dark, x, 26, 2, 2)
    p(body, 9, 32, 18, 13)
    p(body, 35, 32, 18, 13)
    p(edge, 22, 36, 18, 1)
    p('#c3695c', 24, 37, 14, 8)
    p(body, 25, 4, 5, 2)
    p(body, 33, 4, 5, 2)
  },
}

const bath = {
  wide: 46,
  tall: 34,
  paint(p) {
    for (const x of [8, 33]) {
      p(dark, x, 0, 5, 3)
      p(dark, x + 1, 2, 3, 4)
    }
    for (let j = 0; j < 15; j++) {
      const less = Math.round(8 * (1 - j / 14) ** 2)
      p(dark, 3 + less, 4 + j, 40 - 2 * less, 1)
    }
    p(dark, 0, 18, 46, 4)
    p(edge, 0, 22, 46, 1)
    p(body, 7, 14, 32, 1)
    p(dark, 40, 22, 2, 9)
    p(dark, 35, 29, 7, 2)
    p(edge, 35, 31, 7, 1)
    p(dark, 35, 26, 2, 3)
  },
}

const boots = {
  wide: 76,
  tall: 18,
  paint(p) {
    for (const [n, tall] of [14, 10, 16, 9, 12].entries()) {
      const x = n * 15 + 1
      p(dark, x, 0, 11, 4)
      p(dark, x, 3, 6, tall - 3)
      p(edge, x, tall, 6, 1)
      p(body, x + 6, 3, 4, 1)
      p(body, x + 1, tall - 3, 4, 1)
    }
  },
}

const anchor = {
  wide: 38,
  tall: 44,
  paint(p) {
    p(dark, 17, 4, 4, 32)
    p(dark, 9, 30, 20, 3)
    p(edge, 9, 33, 20, 1)
    for (let n = 0; n < 30; n++) {
      const a = Math.PI * (1.08 + (0.84 * n) / 29)
      p(dark, Math.round(18 + 15 * Math.cos(a)), Math.round(17 + 15 * Math.sin(a)), 3, 4)
    }
    p(dark, 0, 11, 6, 6)
    p(dark, 32, 11, 6, 6)
    wheel(p, 18, 39, 3)
  },
}

const cage = {
  wide: 26,
  tall: 40,
  paint(p) {
    p(dark, 2, 0, 22, 4)
    p(edge, 2, 4, 22, 1)
    for (let x = 3; x < 24; x += 4) p(dark, x, 4, 1, 22)
    for (let j = 0; j < 9; j++) p(j > 7 ? edge : dark, 3 + j, 26 + j, 20 - 2 * j, 1)
    p(dark, 2, 14, 22, 1)
    // The perch is empty, and its door is open.
    p(body, 8, 10, 10, 1)
    p(dark, 24, 6, 1, 8)
    p(dark, 12, 34, 2, 5)
    p(edge, 11, 39, 4, 1)
  },
}

/**
 * The row of them in the lake whose middle line is the upper edge of row 28. Columns 103 and 110 are left free
 * for the two heavy stones.
 */
export const lost = (land) =>
  [
    ['bell', 97.4, bell],
    ['bicycle', 100.2, bicycle],
    ['piano', 106.4, piano],
    ['bath', 111.9, bath],
    ['boots', 98.6, boots, true],
    ['anchor', 105.4, anchor, true],
    ['cage', 107.8, cage, true],
  ].map(([id, col, shape, turned = false]) =>
    lone({ id: 'lost-' + id, land, col, row: 28, turned, layer: 5, .../** @type {object} */ (shape) }),
  )
