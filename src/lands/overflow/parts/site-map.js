import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { drawSquare } from '../../kit/parts/squares/faces.js'
import { allSquares } from '../../squares/index.js'
import { squares } from '../../squares/list.js'
import { still } from '../../kit/paint/decor.js'
import { write } from '../../kit/text/write.js'
import { icon } from '../look/icons.js'
import { signs } from '../texts.js'

// A wall with the whole world on it: one small picture for every land, the old road through the middle, and
// beside each picture the squares that belong there. One that is not home yet is painted faint.
const ink = '#0e1530'
const line = '#5b78b8'
const [wide, high] = [288, 80]
const cell = 8
const R = Math.round

// Above the road, beside it and below it, from left to right as they lie.
const rows = [
  ['thumbnail', 'canopy', 'blank', 'harbour', 'deadair', 'sleeper', 'edge'],
  ['samehill', 'marsh', 'road', 'clockwork', 'unfinished'],
  ['burrows', 'overflow', 'waterworks', 'underside', 'undercroft', 'seam', 'mines', 'still'],
]
const middle = [18, 54, 144, 234, 270]
const roadY = high / 2
const spots = rows.flatMap((names, row) =>
  names.map((name, n) => ({
    name,
    x: row === 1 ? middle[n] : R(((n + 0.5) * wide) / names.length),
    y: [13, roadY, high - 13][row],
  })),
)

const belonging = (name) => Object.keys(squares).filter((id) => squares[id].home[0] === name)

/** Where every square has its place on the wall: `[id, x, y]`, its upper left corner. */
export const places = /** @type {[string, number, number][]} */ (
  spots.flatMap(({ name, x, y }) =>
    belonging(name).map((id, n, all) =>
      name === 'road'
        ? [id, R(x - (all.length * (cell + 2)) / 2) + n * (cell + 2), y - cell / 2]
        : [
            id,
            x + 1 + (n % 2) * (cell + 1),
            y - cell + (n >> 1) * (cell + 1) + (all.length < 3 ? 4 : 0),
          ],
    ),
  )
)

// Every square at half its size, four of its pixels in one.
const halves = new Map()
function half(id) {
  if (halves.has(id)) return halves.get(id)
  const side = 2 * cell
  const from = canvas(side, side)
  const ctx = from.getContext('2d')
  drawSquare(ctx, id, 0, 0, allSquares.loose[id].picture)
  const { data } = ctx.getImageData(0, 0, side, side)
  const made = canvas(cell, cell)
  const small = made.getContext('2d')
  for (let y = 0; y < cell; y++)
    for (let x = 0; x < cell; x++) {
      const four = [0, 1, side, side + 1].map((n) => (y * 2 * side + x * 2 + n) * 4)
      const mean = (part) => R(four.reduce((sum, at) => sum + data[at + part], 0) / 4)
      small.fillStyle = `rgb(${mean(0)},${mean(1)},${mean(2)})`
      small.fillRect(x, y, 1, 1)
    }
  halves.set(id, made)
  return made
}

const wall = still(wide, high, (b) => {
  // Every land hangs on the road by a line of its own.
  b.d(line, 6, roadY, wide - 12, 1)
  b.d(line, 6, roadY + 2, wide - 12, 1)
  for (const { x, y } of spots)
    if (y !== roadY)
      for (let v = Math.min(y, roadY); v < Math.max(y, roadY); v += 3) b.d(line, x - 8, v, 1, 2)
  for (const { name, x, y } of spots) {
    if (name === 'road') continue
    b.d(ink, x - 16, y - 9, 36, 19)
    b.d('#24386b', x - 15, y - 8, 34, 17)
    b.d('#8fb0dc', x - 15, y - 8, 34, 1)
    icon(b, name, x - 14, y - 6)
  }
  b.d(ink, middle[2] - 72, roadY - 6, 144, 14)
  b.d('#24386b', middle[2] - 71, roadY - 5, 142, 12)
  b.d('#8fb0dc', middle[2] - 71, roadY - 5, 142, 1)
})

const kind = {
  layer: -4,
  paint(it, b, w) {
    const [left, top] = [R(it.x) - wide / 2, R(it.y) - high]
    wall(b.ctx, it.x, it.y)
    for (const [id, x, y] of places) {
      const home = w.found.has('home:' + id)
      // Of the last one nobody knows anything until it is there.
      if (id === 'gold' && !home) continue
      b.d(ink, left + x - 1, top + y - 1, cell + 2, cell + 2)
      b.ctx.globalAlpha = home ? 1 : 0.36
      b.ctx.drawImage(half(id), left + x, top + y)
      b.ctx.globalAlpha = 1
      if (home) b.d('#fff3bb', left + x, top + y - 1, cell, 1)
    }
    // What it is called stands on a plate beside the door.
    const [x, y] = [left - 16, R(it.y) - 52]
    b.d(ink, x - 14, y - 1, 28, 25)
    b.d('#e4f0f5', x - 13, y, 26, 23)
    b.d('#ffffff', x - 13, y, 26, 1)
    write(b, signs.siteMap, x, y + 4, { color: ink, align: 'center', width: 26, leading: 9 })
  },
}

/** The wall itself, eighteen squares by five. */
export const siteMap = (more = {}) => ({ kind, w: wide + 64, h: high, ...more })
