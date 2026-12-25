// What she carries about on the sheet: the Chair and the Hat. A line begins at the corner of a square, so
// whatever has been set down shifts the last few pixels by itself, until it stands on the squares.
import { boxFits } from '../../kit/boxes.js'
import { size } from '../../kit/tiles.js'
import { fold } from '../look/places.js'

const ink = '#11172f'
const chalk = '#e9e4d4'

/** Two drawings of one thing: ink on the white, and on the black the same with a rim of chalk. */
export const bothSides = (paint) => [
  (b) => paint(b.d),
  (b) => {
    // Only what is ink gets a rim: the paper of a thing is bright enough.
    for (const [u, v] of [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ])
      paint((tone, x, y, w = 1, h = 1) => tone === ink && b.d(chalk, x + u, y + v, w, h))
    paint(b.d)
  },
]

/** Which of the two is shown. */
export const turnToSide = (it) => (it.pose = it.x < fold ? 1 : 0)

/**
 * Moves what has come to rest until its middle lies `off` pixels right of a line between two columns.
 * Where there is no room for that it stays as it is.
 */
export function square(it, w, off = 0) {
  if (w.carried === it || !it.under || it.vx) return
  const x = Math.round((it.x - off) / size) * size + off
  if (x === it.x || !boxFits(w, it, x - it.w / 2, it.y - it.h, x + it.w / 2, it.y)) return
  it.slipX += it.x - x
  it.x = x
  it.under = null
}
