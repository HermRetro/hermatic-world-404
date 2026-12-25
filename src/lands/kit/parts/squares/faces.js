import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { warm, gold } from '@hermretro/hermatic-engine/rendering/batch'
import { brush, ink, violet, rose, red, peach, cream } from '../../../../art/brush.js'
import { size } from '../../tiles.js'
import { sizeOf } from '../../text/write.js'

// Loose squares of the page. Each is a piece of some other place, goes on doing
// what it did there, is shy, and knows exactly where it belongs.
const R = Math.round

// What is on those that have no name. Drawings of sixteen by sixteen, kept as plain colours, so that
// a square can lie on any of its sides. The sixty-four of the world have pictures of their own in art/.
const faces = {
  ground(d) {
    d(ink, 0, 0, 16, 16)
    d('#3a3656', 0, 0, 16, 11)
    d(violet, 0, 0, 16, 6)
    d(rose, 0, 0, 16, 3)
    d(peach, 0, 0, 16, 1)
    d(peach, 2, 1, 5, 1)
    d(cream, 11, 0, 2, 1)
    d('#3a3656', 3, 3, 1, 5)
    d('#3a3656', 12, 3, 1, 4)
    d(ink, 0, 9, 4, 2)
    d(ink, 8, 10, 5, 1)
    d('#242644', 6, 12, 6, 3)
    d(violet, 6, 11, 5, 1)
  },
  grass(d) {
    d('#2b2a4d', 0, 0, 16, 16)
    d('#453b63', 0, 4, 16, 4)
    d(ink, 0, 13, 16, 3)
    d('#3a3656', 0, 11, 16, 3)
    d(rose, 0, 9, 16, 2)
    d(peach, 0, 8, 16, 1)
    for (const [x, h] of [
      [1, 4],
      [3, 6],
      [6, 3],
      [8, 5],
      [11, 7],
      [14, 4],
    ]) {
      d(red, x, 8 - h, 1, h)
      d(peach, x, 8 - h, 1, 1)
    }
    d(cream, 10, 1, 3, 2)
    d('#ed965b', 11, 2, 1, 1)
  },
  brick(d) {
    d('#463148', 0, 0, 16, 16)
    for (let j = 0; j < 4; j++) {
      const y = j * 4
      const cut = j % 2 ? 4 : 11
      d('#ad6059', 0, y, 16, 1)
      d('#714052', 0, y + 1, 16, 2)
      d('#191934', 0, y + 3, 16, 1)
      d('#191934', cut, y, 1, 4)
      d(peach, cut + 1, y, 3, 1)
    }
    d('#30243c', 12, 5, 4, 2)
  },
  water(d) {
    d('#2f7f97', 0, 0, 16, 16)
    d('#1f5a7d', 1, 0, 2, 16)
    d('#1f5a7d', 9, 0, 3, 16)
    for (const [x, y, h] of [
      [4, 0, 9],
      [6, 3, 13],
      [13, 0, 7],
      [14, 9, 7],
      [0, 6, 8],
    ])
      d('#5fb7c6', x, y, 1, h)
    d('#a5f3ee', 5, 0, 1, 5)
    d('#a5f3ee', 5, 9, 1, 6)
    d('#a5f3ee', 12, 4, 1, 6)
    d('#a5f3ee', 2, 11, 1, 4)
    d('#a5f3ee', 8, 1, 1, 3)
  },
  sea(d) {
    d('#1b3a63', 0, 0, 16, 16)
    d('#2f7f97', 0, 0, 16, 4)
    d('#a5f3ee', 0, 2, 5, 1)
    d('#a5f3ee', 9, 1, 4, 1)
    d('#5fb7c6', 6, 3, 3, 1)
    d('#2a5580', 2, 6, 5, 1)
    d('#2a5580', 10, 12, 4, 1)
    d('#ffb27e', 7, 9, 5, 2)
    d('#ffb27e', 8, 8, 3, 1)
    d('#d7774f', 5, 8, 1, 4)
    d('#d7774f', 6, 9, 1, 2)
    d(ink, 11, 9, 1, 1)
  },
  night(d) {
    d('#101537', 0, 0, 16, 16)
    d('#191f4b', 0, 9, 16, 7)
    d('#262a5e', 0, 13, 16, 3)
    for (let x = 0; x < 16; x += 2) {
      d('#191f4b', x, 8, 1, 1)
      d('#262a5e', x + 1, 12, 1, 1)
    }
    d(cream, 9, 2, 1, 5)
    d(cream, 7, 4, 5, 1)
    d('#93a7e0', 3, 9, 1, 1)
    d('#93a7e0', 13, 11, 1, 1)
    d(cream, 2, 2, 1, 1)
  },
  snow(d) {
    d('#3b4c7c', 0, 0, 16, 16)
    d('#54699c', 0, 7, 16, 5)
    d('#8ea6cf', 0, 11, 16, 5)
    d('#dbe8f6', 0, 12, 16, 3)
    d('#dbe8f6', 3, 11, 7, 1)
    d('#b4c7e4', 6, 14, 10, 2)
    for (const [x, y] of [
      [2, 2],
      [7, 4],
      [12, 1],
      [14, 6],
      [4, 8],
      [10, 8],
    ])
      d('#f5faff', x, y, x % 3 ? 1 : 2, 1)
  },
  window(d) {
    d('#6d3945', 0, 0, 16, 16)
    d(rose, 0, 0, 16, 2)
    d(peach, 0, 0, 16, 1)
    d(ink, 2, 3, 12, 11)
    d('#ffb45c', 3, 4, 10, 9)
    d('#ffe2a0', 3, 4, 4, 5)
    d('#ffcc87', 9, 4, 3, 4)
    d('#d7774f', 9, 10, 4, 3)
    d('#6d3945', 7, 4, 2, 9)
    d('#6d3945', 3, 8, 10, 1)
    d(rose, 1, 14, 14, 1)
  },
  fire(d) {
    d('#241a35', 0, 0, 16, 16)
    d('#3b2340', 2, 4, 12, 12)
    d(red, 3, 8, 10, 7)
    d(red, 5, 5, 3, 4)
    d(red, 10, 6, 2, 3)
    d('#ed965b', 4, 10, 8, 5)
    d('#ed965b', 6, 7, 2, 4)
    d(peach, 5, 11, 6, 4)
    d(cream, 7, 12, 3, 3)
    d(peach, 7, 9, 1, 3)
    d('#ed965b', 12, 3, 1, 1)
    d(peach, 3, 4, 1, 1)
    d('#6d3945', 2, 15, 12, 1)
  },
  coin(d) {
    d('#2d2447', 0, 0, 16, 16)
    d('#3a3056', 0, 0, 16, 5)
    d(ink, 5, 2, 6, 12)
    d(ink, 4, 4, 8, 8)
    d('#e9954c', 5, 4, 6, 8)
    d('#e9954c', 6, 3, 4, 10)
    d('#ffcf6d', 5, 4, 4, 7)
    d('#ffcf6d', 6, 3, 3, 9)
    d(cream, 6, 4, 1, 5)
    d('#a8554c', 8, 5, 1, 6)
  },
  wheat(d) {
    d('#5c3a52', 0, 0, 16, 16)
    d('#7c4a55', 0, 6, 16, 5)
    d('#3a2a44', 0, 14, 16, 2)
    for (const [x, y] of [
      [2, 3],
      [6, 1],
      [10, 4],
      [13, 2],
    ]) {
      d('#c37746', x, y, 1, 15 - y)
      d('#ffcc87', x - 1, y + 1, 1, 2)
      d('#ffcc87', x + 1, y, 1, 2)
      d('#e9a04f', x - 1, y + 4, 1, 2)
      d('#e9a04f', x + 1, y + 3, 1, 2)
      d(cream, x, y - 1, 1, 2)
    }
  },
  dusk(d) {
    d('#5a4069', 0, 0, 16, 16)
    d('#8d5270', 0, 4, 16, 4)
    d('#c96f6a', 0, 8, 16, 3)
    d('#f39a66', 0, 11, 16, 2)
    d('#ffdc94', 5, 7, 7, 6)
    d('#ffdc94', 6, 6, 5, 1)
    d('#c96f6a', 3, 10, 6, 1)
    d('#2b2a4d', 0, 13, 16, 3)
    d('#2b2a4d', 1, 11, 2, 2)
    d('#2b2a4d', 13, 10, 1, 3)
    d('#2b2a4d', 12, 12, 3, 1)
  },
  // A block of the big letters, like the one that is missing from the zero.
  gold(d) {
    d('#ffecad', 0, 0, 16, 16)
    d('#ffdc92', 1, 10, 14, 4)
    d('#fff9d6', 0, 0, 16, 1)
    d('#fff9d6', 0, 0, 1, 15)
    d('#fff9d6', 1, 1, 10, 1)
    d('#e9995c', 15, 1, 1, 14)
    d('#e9995c', 1, 14, 14, 1)
    d('#a8554c', 0, 15, 16, 1)
    d('#ffbf73', 7, 7, 4, 4)
    d('#fff9d6', 7, 11, 4, 1)
    d('#fff9d6', 3, 4, 2, 1)
    d('#ffbf73', 3, 12, 2, 1)
  },
  letter(d, sign) {
    d('#33304f', 0, 0, 16, 16)
    d(violet, 0, 0, 16, 1)
    d(violet, 0, 1, 1, 14)
    d('#242644', 0, 15, 16, 1)
    const { wide, rows } = sizeOf('bold').glyph(sign)
    const x = (16 - wide) >> 1
    const print = (tone, y) => {
      for (const [j, row] of rows.slice(0, 9).entries())
        for (const [i, one] of [...row].entries()) if (one === '#') d(tone, x + i, y + j, 1, 1)
    }
    print('#a8554c', 4)
    print('#ffdc92', 3)
  },
  // What a square is made of when its picture never arrived.
  blank(d) {
    d('#e9e4d4', 0, 0, 16, 16)
    d('#fffdf2', 0, 0, 16, 1)
    d('#fffdf2', 0, 0, 1, 16)
    d('#b9b4b0', 0, 15, 16, 1)
    d('#b9b4b0', 15, 1, 1, 15)
    d('#b06a6a', 4, 4, 1, 1)
    for (let i = 0; i < 7; i++) {
      d('#a45658', 4 + i, 4 + i, 2, 1)
      d('#a45658', 10 - i, 4 + i, 2, 1)
    }
  },
}
/** Every kind of place a square can come from; `letter:W` is a square with a W on it. */
export const kinds = Object.keys(faces)

export const shining = {
  fire: { radius: 66, color: warm, hot: true, power: 0.9 },
  window: { radius: 52, color: gold, power: 0.75 },
  gold: { radius: 34, color: gold, power: 0.6 },
  coin: { radius: 24, color: gold, power: 0.35 },
  dusk: { radius: 30, color: warm, power: 0.4 },
}
// These are ground when they lie in ground of their own kind: only their top edge shows.
export const earthy = new Set(['ground', 'grass', 'snow', 'wheat'])

// A sheet of sixteen by sixteen the brush can paint on, which remembers only colours.
function plainSheet() {
  const grid = new Array(size * size).fill(null)
  return {
    grid,
    fillStyle: '',
    fillRect(x, y, w, h) {
      for (let j = Math.max(0, y); j < Math.min(size, y + h); j++)
        for (let i = Math.max(0, x); i < Math.min(size, x + w); i++) grid[j * size + i] = this.fillStyle
    },
  }
}

const grids = new Map()
/**
 * The colours of a picture, row by row. `face` is a kind of place, or the id of a square of the world, whose
 * `picture` is then needed: `(b) => void`.
 */
export function gridOf(face, picture) {
  const known = grids.get(face)
  if (known) return known
  const [name, sign = '?'] = face.split(':')
  const sheet = plainSheet()
  const b = brush(sheet)
  if (picture) picture(b)
  else if (faces[name]) faces[name](b.d, sign)
  else
    throw Error(
      'No square looks like ' + face + '. Try the id of one of the world, or ' + kinds.join(', '),
    )
  grids.set(face, sheet.grid)
  return sheet.grid
}

// Every position it can be seen in: four sides down, and between two of them
// three corners of the way over. `span` leaves room for a corner.
const span = 26
const views = new Map()
// As many as a screen full of them needs, and then some. The oldest goes first.
const most = 360
export function viewOf(face, picture, turn, tip, outlined = true) {
  const key = face + '/' + turn + '/' + tip + outlined
  let image = views.get(key)
  if (image) return image
  const grid = gridOf(face, picture)
  image = canvas(span, span)
  const ctx = image.getContext('2d')
  const angle = (turn + tip / 4) * (Math.PI / 2)
  const c = Math.cos(angle)
  const s = Math.sin(angle)
  const edge = outlined ? 1 : 0
  for (let y = 0; y < span; y++)
    for (let x = 0; x < span; x++) {
      const px = x + 0.5 - span / 2
      const py = y + 0.5 - span / 2
      const u = Math.floor(px * c + py * s + size / 2 + 1e-6)
      const v = Math.floor(py * c - px * s + size / 2 + 1e-6)
      if (u < -edge || v < -edge || u >= size + edge || v >= size + edge) continue
      ctx.fillStyle = u < 0 || v < 0 || u >= size || v >= size ? ink : grid[v * size + u]
      ctx.fillRect(x, y, 1, 1)
    }
  if (views.size >= most) views.delete(views.keys().next().value)
  views.set(key, image)
  return image
}

/**
 * Draws the piece itself, for a picture of what has come home, a shelf or a map.
 * `(x, y)` is its upper left corner, `picture` as for `gridOf`.
 */
export function drawSquare(ctx, face, x, y, picture) {
  ctx.drawImage(viewOf(face, picture, 0, 0, false), R(x) - (span - size) / 2, R(y) - (span - size) / 2)
}
