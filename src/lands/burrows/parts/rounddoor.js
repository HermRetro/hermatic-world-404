import { ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { speck } from '../../kit/paint/raster.js'
import { write } from '../../kit/text/write.js'

/** A round door of boards in a frame of root, with a mat before it. */
const door = (half) =>
  still(2 * half + 16, 2 * half + 8, (b, w, h) => {
    const x = w >> 1
    const y = h - half - 4
    b.disk(ink, x, y, half + 4, half + 3)
    b.disk('#54303f', x, y, half + 3, half + 2)
    b.disk('#7b4442', x - 1, y - 1, half + 2, half + 1)
    b.disk('#c57351', x - 1, y - 2, half + 1, half)
    b.disk(ink, x, y, half, half)
    for (let u = -half + 1; u < half; u++) {
      const tall = Math.floor(Math.sqrt(half * half - u * u)) - 1
      const board = Math.floor((u + 40) / 6)
      const gap = (u + 40) % 6 === 0
      b.d(
        gap ? '#35203a' : speck(board, half, 4) < 0.4 ? '#5f3444' : '#6d3945',
        x + u,
        y - tall,
        1,
        2 * tall,
      )
      if (!gap) b.d('#8d4c47', x + u, y - tall, 1, 1)
    }
    b.d(ink, x + half - 6, y + 1, 4, 4)
    b.d('#ffcc87', x + half - 5, y + 2, 2, 2)
    b.d(ink, x - half - 2, h - 4, 2 * half + 5, 4)
    b.d('#a65d4a', x - half - 1, h - 3, 2 * half + 3, 2)
    for (let u = -half; u < half; u += 3) b.d('#d08a5c', x + u, h - 3, 1, 1)
  })

const sizes = new Map()
const chalk = /** @type {const} */ ({ font: 'small', color: '#f3e0bb', align: 'center' })

/**
 * Somebody's front door, `half` as wide as `half` pixels. The number on it is written in chalk.
 * @param {{ number: string, half?: number, [more: string]: any }} options
 */
export const roundDoor = ({ number, half = 13, ...more }) => {
  if (!sizes.has(half)) sizes.set(half, door(half))
  const picture = sizes.get(half)
  const lines = number.split(' ')
  return {
    w: 2 * half,
    h: 2 * half + 6,
    kind: {
      layer: -4,
      paint(it, b) {
        picture(b.ctx, it.x, it.y + 2)
        for (const [n, line] of lines.entries())
          write(
            b,
            line,
            Math.round(it.x),
            Math.round(it.y) - half - 7 + n * 7 - (lines.length - 1) * 4,
            chalk,
          )
      },
    },
    ...more,
  }
}
