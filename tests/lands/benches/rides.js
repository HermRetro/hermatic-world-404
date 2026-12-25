import { look } from '../../../src/lands/burrows/look.js'
import { crate } from '../../../src/lands/kit/parts/loads/crate.js'
import {
  balloon,
  bird,
  boat,
  bucket,
  cart,
  flume,
  leaf,
  paddles,
  pole,
  ropeway,
  slide,
  tube,
  tunnel,
  zip,
} from '../../../src/lands/kit/parts/rides/index.js'

// Bands of evening and two rows of hills, only so that the valley is not black.
const bands = ['#1c2149', '#262553', '#352a5a', '#4a3260', '#653c66', '#84496a', '#a85a6b', '#c9706c']
function backdrop(ctx, { ox, oy, W, H }) {
  for (const [i, tone] of bands.entries()) {
    const top = 6404 + 40 * i
    ctx.fillStyle = tone
    ctx.fillRect(ox, i ? top : oy, W, H)
  }
  for (const [tone, base, tall, drift] of [
    ['#5a3a66', 6724, 60, 0.5],
    ['#2b2750', 6790, 74, 0.25],
  ]) {
    ctx.fillStyle = tone
    for (let x = 0; x < W; x += 2) {
      const u = ox * (1 - drift) + x
      const v = Math.round(
        base - tall * (0.5 + 0.3 * Math.sin(u * 0.011) + 0.2 * Math.sin(u * 0.031 + 2)),
      )
      ctx.fillRect(ox + x, v, 2, 400)
    }
  }
}

// A valley with a cave under it, and every way there is to get about in them.
const cols = 160
const rows = 60
const grid = Array.from({ length: rows }, () => Array(cols).fill('#'))
const fill = (sign, left, top, right, bottom) => {
  for (let r = top; r <= bottom; r++) for (let c = left; c <= right; c++) grid[r][c] = sign
}
const put = (sign, c, r) => (grid[r][c] = sign)

fill(':', 1, 1, 158, 13)
fill(':', 44, 14, 112, 33)
fill('.', 3, 45, 50, 56)
fill('.', 58, 46, 111, 56)
fill('.', 106, 34, 111, 45)
fill('.', 112, 22, 156, 33)
fill('~', 74, 34, 98, 36)
fill('.', 40, 37, 50, 45)
fill('_', 63, 27, 67, 27)

put('b', 6, 13)
put('o', 14, 13)
put('s', 24, 13)
put('r', 38, 13)
put('z', 42, 13)
put('h', 32, 13)
put('f', 120, 13)
put('k', 22, 56)
put('t', 12, 56)
put('p', 108, 56)
put('x', 17, 56)
put('g', 71, 33)
put('l', 53, 33)
put('w', 48, 33)
put('m', 80, 56)
put('y', 120, 33)

export default {
  id: 'rides',
  at: [36000, 6404],
  look: { ...look, backdrop },
  rooms: [
    {
      at: [0, 0],
      map: grid.map((row) => row.join('')).join('\n'),
      things: {
        b: bucket({ id: 'bucket', to: [0, 43] }),
        o: pole({ id: 'pole', to: [0, 43] }),
        s: slide({
          id: 'slide',
          to: [
            [6, 14],
            [2, 30],
            [9, 43],
          ],
        }),
        r: ropeway({ id: 'ropeway', to: [76, 0], bells: [30, 34, 38] }),
        z: zip({ id: 'zip', to: [16, 20] }),
        h: bird({ id: 'bird', to: [96, 0] }),
        f: flume({
          id: 'flume',
          to: [
            [8, 3],
            [14, 14],
            [26, 20],
          ],
        }),
        k: cart({
          id: 'cart',
          to: [
            [24, -4],
            [30, -4],
            [38, 0],
            [54, 0],
          ],
          bells: [40, 44],
          beams: [33, 52],
          sets: 'carted',
        }),
        t: tube({
          id: 'tube',
          to: [
            [0, -6],
            [16, -6],
            [16, -15],
            [90, -15],
            [96, -23],
            [104, -23],
          ],
        }),
        p: paddles({ id: 'paddles', to: [0, -23] }),
        x: crate({ id: 'crate' }),
        g: boat({ id: 'boat', to: [31, 0], rocks: [16] }),
        l: balloon({
          id: 'balloon',
          to: [
            [0, -10],
            [65, -20],
          ],
          halfway: [13, -7],
        }),
        w: leaf({ id: 'leaf', to: [0, 23] }),
        m: tunnel({ id: 'tunnel', to: [22, 0] }),
        y: tunnel({
          id: 'deep',
          to: [
            [10, 6],
            [24, 0],
          ],
        }),
      },
    },
  ],
}
