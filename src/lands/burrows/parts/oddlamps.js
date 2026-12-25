import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { decor, still } from '../../kit/paint/decor.js'
import { jam } from './jam.js'

// Light where nobody had a candle left.
const R = Math.round
const [gold, amber] = [0xffc75e, 0xff9a51]

const onions = [0, 1, 2].map((n) =>
  still(26, 30, ({ d, disk, line }, w, h) => {
    const [x, y, r] = [w >> 1, h - 10, 8 - (n === 1 ? 1 : 0)]
    disk(ink, x, y, r + 1, r)
    disk('#c5653f', x, y, r, r - 1)
    disk('#ff9a51', x, y, r - 2, r - 1)
    disk('#ffdf85', x, y, r - 4, r - 2)
    // Its skins, seen against the light.
    for (const u of [-r + 2, -2, 3]) line('#c5653f', x + u, y - r + 3, x + u * 0.9, y + r - 4, 1)
    d('#fff3bb', x - 1, y - 2, 2, 5)
    for (let v = 0; v < 8; v++) d(ink, x - 2 + (v > 5 ? 1 : 0), y - r - v, 5 - (v > 5 ? 2 : 0), 1)
    for (let v = 0; v < 7; v++) d(v % 2 ? '#7d8a63' : '#b3ab70', x - 1, y - r - v, 2, 1)
    for (const u of [-3, 0, 2]) line('#e3b98f', x + u, y + r - 1, x + u * 1.6, y + r + 2 + (n + u + 3) % 3, 1)
  }),
) // prettier-ignore

/**
 * An onion that has been hollowed out from below, hung up by its own green, with a light in it. It leans towards him
 * with his breath like every jar.
 * @param {{ cord?: number, radius?: number, sort?: number, [more: string]: any }} [options]
 */
export function onion({ cord = 24, radius = 52, sort = 0, ...more } = {}) {
  const spec = jam({ cord, radius, sound: 'rustle', ...more })
  const { kind } = spec
  return {
    ...spec,
    sort,
    kind: {
      ...kind,
      paint(it, b) {
        const [x, y] = [it.x + it.sway, it.y + it.cord + 22]
        b.d(ink, it.x - 3, it.y - 2, 6, 4)
        for (let u = 0; u < it.cord + 5; u++) {
          const at = R(it.x + (it.sway * u) / (it.cord + 5) + Math.sin(u * 0.4))
          b.d(ink, at - 1, it.y + u, 3, 1)
          b.d(u % 6 < 4 ? '#7d8a63' : '#b3ab70', at, it.y + u, 1, 1)
        }
        onions[it.sort](b.ctx, x, y + 3)
        emit(b.ctx, R(x), R(y) - 7, it.radius, amber, 1)
      },
    },
    radius,
  }
}

const potato = decor({
  w: 34,
  h: 26,
  layer: -1,
  paint({ d, disk, line }, w, h) {
    const x = w >> 1
    disk(ink, x + 1, h - 6, 12, 6)
    disk('#7b4442', x + 1, h - 6, 11, 5)
    disk('#a65d4a', x - 1, h - 7, 8, 4)
    d('#d08a5c', x - 7, h - 10, 8, 1)
    for (const [u, v] of [[-6, 5], [4, 4], [8, 7]]) d(ink, x + u, h - v, 2, 1) // prettier-ignore
    // The bulb is screwed into it, and a fork is all the wire there is.
    d(ink, x - 3, h - 14, 6, 4)
    d('#8a7f9e', x - 2, h - 13, 4, 2)
    disk(ink, x, h - 19, 6, 6)
    disk('#ffc75e', x, h - 19, 5, 5)
    disk('#fff3bb', x - 1, h - 19, 3, 3)
    line(ink, x + 6, h - 8, x + 14, h - 16, 3)
    line('#c9b3c0', x + 6, h - 8, x + 14, h - 16, 1)
    d('#c9b3c0', x + 13, h - 20, 1, 5)
    d('#c9b3c0', x + 15, h - 18, 1, 4)
  },
  light: { y: -19, radius: 64, color: gold, power: 0.9 },
})
/** A light bulb in a potato. It shines if it is fed. */
export const potatoLamp = (more = {}) => ({ kind: potato, w: 22, h: 24, ...more })

const hole = still(30, 22, ({ d, disk }, w, h) => {
  const x = w >> 1
  disk(ink, x, h - 7, 11, 11)
  disk('#7b4442', x, h - 7, 10, 10)
  disk(ink, x, h - 6, 7, 8)
  disk('#ff9a51', x, h - 5, 6, 7)
  disk('#ffdf85', x + 1, h - 4, 4, 5)
  // Nobody is to look in: a curtain as large as a handkerchief, because it is one.
  for (let u = -6; u < 1; u++) d(u % 3 ? '#a04a68' : '#7a3458', x + u, h - 12 + Math.abs(u + 3), 1, 11 - Math.abs(u + 3))
  d('#ffcc87', x - 8, h - 1, 17, 1)
}) // prettier-ignore

const lit = {
  layer: -3,
  light: (it) => ({ x: it.x, y: it.y - 6, radius: 46, hot: false }),
  paint(it, b) {
    hole(b.ctx, it.x, it.y + 1)
    // What falls out of the door lies on the floor before it.
    for (const [wide, tone] of /** @type {[number, string][]} */ ([[24, '#ffcc8730'], [15, '#ffdf8548']])) b.d(tone, it.x - wide / 2, it.y, wide, 2) // prettier-ignore
    emit(b.ctx, R(it.x), R(it.y) - 6, 46, amber, 0.9)
  },
}
/** A lit door for somebody very small, at the foot of a wall. */
export const mouseDoor = (more = {}) => ({ kind: lit, w: 20, h: 18, ...more })
