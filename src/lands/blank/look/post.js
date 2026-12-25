// The post with two hooks behind the fold, and what hangs on it: a hooded cloak, and a lantern.
import { still } from '../../kit/paint/decor.js'

const black = '#05070f'
const cloth = '#0b0f22'
const chalk = '#e9e4d4'
const dim = '#5b5b66'
const wood = ['#1b1430', '#472a3c', '#694459', '#9f514b']
export const flame = { outer: '#ed965b', middle: '#ffcc87', inner: '#fff3bb' }

/**
 * The hooks, from the foot of the post: to the right one at the height of her shoulder, for the cloak and
 * behind it the lantern, and to the left another, a square lower.
 */
export const hooks = { cloak: [10, -38], lantern: [25, -38], small: [-14, -22] }

const arm = (d, x, y, way, long) => {
  d(wood[0], way > 0 ? x : x - long, y - 1, long + 1, 4)
  d(wood[2], way > 0 ? x : x - long + 1, y, long, 1)
  d(wood[1], way > 0 ? x : x - long + 1, y + 1, long, 1)
  d(wood[0], x + way * long - 1, y - 4, 3, 5)
  d(wood[3], x + way * long, y - 3, 1, 3)
}

/** So far below the level of the Hooks it goes down: it stands where the slope already falls away. */
export const deep = 20

/** The bare post, with a pale patch where something small once hung for a long time. */
export const post = still(64, 60 + deep, ({ d }) => {
  d(wood[0], 28, 4, 8, 56 + deep)
  d(wood[1], 29, 5, 6, 55 + deep)
  d(wood[2], 29, 5, 2, 55 + deep)
  d(wood[0], 26, 2, 12, 5)
  d(wood[2], 27, 3, 10, 2)
  d(wood[3], 27, 3, 10, 1)
  for (const [y, long] of [
    [13, 9],
    [33, 7],
    [47, 6],
  ])
    d(wood[0], 33, y, 1, long)
  arm(d, 35, 22, 1, 22)
  d(wood[0], 41, 19, 3, 4)
  d(wood[3], 42, 19, 1, 3)
  arm(d, 28, 38, -1, 10)
  // A stay under the long arm, which has more to carry.
  for (let n = 0; n < 9; n++) d(wood[0], 36 + n, 33 - n, 2, 2)
  // The shape of a small cloak, where the wood has kept its colour.
  for (const [y, half] of [
    [40, 1],
    [41, 2],
    [42, 2],
    [43, 2],
    [44, 1],
    [45, 2],
    [46, 3],
    [47, 3],
    [48, 3],
    [49, 3],
  ])
    d(wood[3], 32 - half, y, 2 * half, 1)
})

const shape = [
  '......kk......',
  '.....kkkk.....',
  '....kkkkkk....',
  '...kkddddkk...',
  '...kddddddk...',
  '...kddddddk...',
  '...kkddddkk...',
  '....kkkkkk....',
  '...kkkkkkkk...',
  '..kkkkkkkkkk..',
  '..kkkkkckkkk..',
  '..kkkkkckkkk..',
  '..kkkckckkkk..',
  '.kkkkckckkckk.',
  '.kkkkckckkckk.',
  '.kkckckkkkckk.',
  '.kkckkkkckckk.',
  '.kkckkkkckkkk.',
  '.kkkkkckckkkk.',
  'kkkkckckckkkkk',
  'kkkkckckkkkckk',
  'kkckckkkkkkckk',
  'kkckkkkkckkckk',
  'kkkkkkkkckkkkk',
  'kkk.kkkkkk.kkk',
  'kk...kkkk...kk',
]
const tones = { k: black, c: '#222848', d: cloth }

/** The cloak on its hook, black with a rim of chalk, the hood hanging empty. */
export const cloak = still(18, 28, ({ d }) => {
  const each = (paint) => {
    for (const [y, row] of shape.entries())
      for (const [x, sign] of [...row].entries()) if (sign !== '.') paint(sign, x + 2, y + 1)
  }
  each((sign, x, y) => {
    d(chalk, x - 1, y, 3, 1)
    d(chalk, x, y - 1, 1, 3)
  })
  each((sign, x, y) => d(tones[sign], x, y, 1, 1))
})

const body = still(13, 20, ({ d }) => {
  d(chalk, 5, 0, 3, 1)
  d(chalk, 4, 1, 1, 2)
  d(chalk, 8, 1, 1, 2)
  d(chalk, 3, 3, 7, 1)
  d(chalk, 2, 4, 9, 13)
  d(black, 3, 4, 7, 2)
  d(wood[3], 4, 4, 5, 1)
  d('#2a1f33', 3, 6, 7, 8)
  d(black, 3, 14, 7, 3)
  d(wood[2], 3, 15, 7, 1)
  // The paper ear on its lid: it hears better than it looks.
  d('#e9e4d4', 9, 0, 3, 1)
  d('#b9b4b0', 9, 1, 2, 1)
  d(dim, 8, 2, 2, 1)
})
/** From the ring she holds it by down to the middle of its flame. */
export const drop = 10

/**
 * The lantern, hanging from a point. `tall` is its flame: 1 while her feet have not left the line, and
 * less from then on.
 */
export function lantern({ ctx, d }, x, y, tall, flicker) {
  const [u, v] = [Math.round(x), Math.round(y)]
  body(ctx, u + 0.5, v + 20)
  const high = tall > 0.75 ? 7 : tall > 0.4 ? 4 : 3
  const foot = v + 14
  d(flame.outer, u - 1, foot - high, 3, high)
  d(flame.middle, u - 1, foot - Math.min(high, 4), 3, Math.min(high, 4) - 1)
  d(flame.inner, u, foot - Math.max(2, high - 2), 1, Math.max(2, high - 2))
  if (high > 4) {
    d('#2a1f33', u - 1, foot - high, 1, 2)
    d('#2a1f33', u + 1, foot - high, 1, 1 + flicker)
  }
}
