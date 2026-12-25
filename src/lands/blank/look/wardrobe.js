// The wardrobe behind the sheet: black wood with an edge of chalk, shut, and what it is like inside. Somebody
// has taken a cloak out of it, a while ago or just now.
import { still } from '../../kit/paint/decor.js'

const chalk = '#d3cdc2'
const dim = '#5b5b66'
const black = '#0b0f22'
const orange = ['#ed965b', '#ffcc87', '#a8554c']

/** Six squares wide and five high, with walls of one square all round but below. */
export const size = { w: 96, h: 80 }
/** The keyhole, from the upper left corner. */
export const hole = [44, 42]

/** Its two doors. `lit` is the keyhole with something orange behind it. */
const doors = (lit) =>
  still(size.w + 4, size.h + 2, ({ d }) => {
    const x = 2
    const { w, h } = size
    d(black, x, 0, w, h + 2)
    d(chalk, x - 2, 0, w + 4, 1)
    d(dim, x - 1, 5, w + 2, 1)
    d(black, x - 1, 1, w + 2, 4)
    d(chalk, x, h, w, 1)
    d(chalk, x, 0, 1, h)
    d(chalk, x + w - 1, 0, 1, h)
    d(chalk, x + 47, 8, 1, h - 12)
    for (const u of [7, 54]) {
      d(dim, x + u, 13, 35, 1)
      d(dim, x + u, 70, 35, 1)
      d(dim, x + u, 13, 1, 57)
      d(dim, x + u + 34, 13, 1, 57)
      d('#171c38', x + u + 2, 15, 31, 54)
      d(black, x + u + 3, 16, 30, 53)
    }
    // A handle on the one, a keyhole in a small plate on the other.
    d(chalk, x + 51, 40, 1, 7)
    d(dim, x + hole[0] - 2, hole[1] - 4, 5, 11)
    d('#05070f', x + hole[0] - 1, hole[1] - 2, 3, 3)
    d('#05070f', x + hole[0], hole[1], 1, 5)
    if (lit) d(orange[0], x + hole[0], hole[1] + 1, 1, 3)
  })
export const front = { lit: doors(true), dark: doors(false) }

/** Its back wall from inside, four squares each way. */
export const inside = still(64, 64, ({ d, rnd }) => {
  d(black, 0, 0, 64, 64)
  for (let x = 9; x < 64; x += 11) {
    d('#171c38', x, 0, 1, 64)
    d('#0e1530', x + 1, 0, 3, 64)
    d('#262c4e', x + 5, Math.floor(rnd() * 46), 1, 7)
  }
  // Where a cloak hung for years the wood has kept its colour, down to the hem.
  const cloak = [2, 4, 5, 5, 4, 6, 8, 9, 10, 10, 11, 11, 11, 12, 12, 12, 12, 13, 13, 13, 13, 13, 14, 14]
  for (const [n, half] of cloak.entries()) d('#1c2148', 40 - half, 15 + n, 2 * half, 1)
  // The rail, and dust on the floor.
  d('#05070f', 0, 7, 64, 4)
  d(chalk, 0, 7, 64, 1)
  d(dim, 0, 8, 64, 1)
  for (const x of [0, 61]) d(dim, x, 5, 3, 7)
  for (const [x, long] of [
    [5, 8],
    [21, 5],
    [44, 12],
  ])
    d('#262c4e', x, 62, long, 1)
})

/** A coat hanger whose hook goes over the rail at `x, y`, swung `far` pixels to one side. */
export function hanger(b, x, y, far, tone = chalk, k = 1) {
  const to = (u, v) => [Math.round(x + u * k + (far * v) / 14), Math.round(y + v * k - (u * far) / 60)]
  b.d(tone, x - k, y - 2 * k, 3 * k, k)
  b.d(tone, x + k, y - k, k, 2 * k)
  const neck = to(0, 4)
  b.line(tone, x + k, y, neck[0], neck[1], k)
  for (const u of [-9, 9]) b.line(tone, neck[0], neck[1], ...to(u, 9), k)
  b.line(tone, ...to(-9, 10), ...to(9, 10), k)
}

/** What of Luz's page can be seen on the old page, where one cannot take it yet. */
export function leaf(b, x, y) {
  b.d('#05070f', x - 6, y - 16, 13, 17)
  b.d('#f5ecd6', x - 5, y - 15, 11, 15)
  for (const [u, v, w] of [
    [-3, 12, 7],
    [-4, 9, 4],
    [1, 8, 3],
    [-3, 5, 6],
  ])
    b.d(orange[0], x + u, y - v, w, 1)
}

/** The narrow side door, seen from the front: `wide` pixels of it, from its hinges to the right. */
export function sideDoor({ d }, x, y, tall, wide) {
  d('#05070f', x, y - tall, wide + 1, tall)
  d(chalk, x, y - tall, wide + 1, 1)
  d(chalk, x + wide, y - tall, 1, tall)
  if (wide < 9) return
  d(dim, x + 3, y - tall + 4, wide - 6, 1)
  d(dim, x + 3, y - 5, wide - 6, 1)
  d(dim, x + 3, y - tall + 4, 1, tall - 9)
  d(dim, x + wide - 4, y - tall + 4, 1, tall - 9)
  d(chalk, x + wide - 3, y - 26, 1, 5)
}

/**
 * What one sees who puts an eye to the keyhole: a large hole over the wardrobe, and in it a hanger that
 * swings. `x, y` is the keyhole itself.
 */
export function peep(b, x, y, far, lit) {
  const [u, v] = [x, y - 104]
  const shape = (tone, more) => {
    b.disk(tone, u, v, 24 + more)
    for (let n = 0; n < 24; n++) {
      const half = 8 + (n >> 2) + more
      b.d(tone, u - half, v + 18 + n, 2 * half + 1, 1)
    }
    b.d(tone, u - 14 - more, v + 41, 29 + 2 * more, 1 + more)
  }
  // Two lines show what is so large here.
  for (const n of [-1, 1]) b.line(dim, x + n, y - 2, u + 17 * n, v + 42)
  shape(chalk, 2)
  shape('#05070f', 0)
  b.d('#0e1530', u - 17, v - 15, 35, 48)
  b.d('#05070f', u - 17, v + 16, 6, 17)
  b.d('#05070f', u + 12, v + 16, 6, 17)
  b.d(chalk, u - 19, v - 12, 39, 2)
  b.d(dim, u - 19, v - 10, 39, 1)
  if (lit) {
    b.d('#f5ecd6', u - 7, v + 18, 17, 23)
    for (const [a, c, long] of [
      [-5, 21, 12],
      [-5, 25, 7],
      [4, 26, 4],
      [-4, 30, 10],
      [-5, 34, 5],
    ])
      b.d(orange[0], u + a, v + c, long, 2)
  }
  hanger(b, u, v - 13, far * 1.6, '#e9e4d4', 2)
}
