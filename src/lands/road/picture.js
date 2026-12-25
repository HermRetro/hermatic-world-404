import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush, ink, rose, peach, cream } from '../../art/brush.js'
import { gridOf } from '../kit/parts/squares/faces.js'
import { allSquares } from '../squares/index.js'
import { paintLarge, large } from './painting.js'
import { paintSmall, small } from './painting-small.js'

// The picture in the cabin. It is made of all sixty-four loose squares: one that is home has its part
// painted, one she has only had is a chalk line, and of the rest there is nothing but wall. Nothing shows it
// yet: it waits for whoever builds the old road and hangs it on the wall of src/interiors/rooms/cabin.js.
const across = 8
const run = (land, from, to) => Array.from({ length: to - from + 1 }, (_, i) => land + '-' + (from + i))

/** Which square belongs to which cell, row by row from the upper left. High lands are high, deep ones deep. */
export const cells = [
  ...run('sleeper', 1, 4),
  ...run('harbour', 1, 4),
  ...run('canopy', 1, 4),
  ...run('edge', 1, 4),
  ...run('thumbnail', 1, 2),
  ...run('blank', 1, 2),
  ...run('deadair', 1, 2),
  ...run('unfinished', 1, 2),
  ...run('samehill', 1, 2),
  'road-1',
  'gold',
  ...run('clockwork', 1, 4),
  ...run('marsh', 1, 4),
  ...run('burrows', 1, 4),
  ...run('waterworks', 1, 4),
  ...run('undercroft', 1, 4),
  ...run('mines', 1, 4),
  ...run('still', 1, 2),
  ...run('underside', 1, 2),
  ...run('overflow', 1, 6),
  ...run('seam', 1, 2),
]

/** `'home'`, `'seen'` or `'bare'`. */
export const cellState = (found, art) =>
  found.has('home:' + art) ? 'home' : found.has('square:' + art) ? 'seen' : 'bare'

/** How many are home. */
export const painted = (found) => cells.filter((art) => found.has('home:' + art)).length

const paintings = new Map()
function painting(size) {
  if (paintings.has(size)) return paintings.get(size)
  const image = canvas(size, size)
  ;(size === large ? paintLarge : paintSmall)(brush(image.getContext('2d')))
  paintings.set(size, image)
  return image
}

const wall = ['#4a3247', '#523849', '#46304a']
const chalk = '#cfc3c4'
const faint = '#94838f'

// Bare boards, with a pinhole in the corners of every cell where somebody has measured.
function bare({ d }, x, y, size) {
  const n = size / across
  d(wall[0], x, y, size, size)
  const board = n === 24 ? 16 : 6
  for (let v = 0, i = 0; v < size; v += board, i++) {
    d(wall[i % 3], x, y + v, size, board)
    d('#38283f', x, y + v, size, 1)
  }
  if (n < 24) return
  for (let i = 1; i < across; i++) for (let j = 1; j < across; j++) d('#38283f', x + i * n, y + j * n)
}

const light = (tone) => {
  const n = parseInt(tone.slice(1, 7), 16)
  return 0.3 * (n >> 16) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255)
}
const drawings = new Map()
// Where its picture goes from dark to light, somebody has drawn a line: pixels of sixteen by sixteen.
function lines(art) {
  if (drawings.has(art)) return drawings.get(art)
  const tones = gridOf(art, allSquares.loose[art].picture).map((tone) => (tone ? light(tone) : 0))
  const list = []
  for (let y = 1; y < 15; y++)
    for (let x = 1; x < 15; x++) {
      const here = tones[y * 16 + x]
      const step = Math.max(here - tones[y * 16 + x - 1], here - tones[(y - 1) * 16 + x], 0)
      const back = Math.max(here - tones[y * 16 + x + 1], here - tones[(y + 1) * 16 + x], 0)
      if (Math.max(step, back) > 46) list.push([x, y, Math.max(step, back) > 90])
    }
  drawings.set(art, list)
  return list
}

function drawn({ d }, art, x, y, n) {
  if (n === 24) {
    for (const [u, v, strong] of lines(art)) d(strong ? chalk : faint, x + 4 + u, y + 4 + v)
    // The frame of it, not quite closed.
    d(faint, x + 2, y + 2, 17, 1)
    d(faint, x + 2, y + 21, 20, 1)
    d(faint, x + 2, y + 2, 1, 18)
    d(faint, x + 21, y + 4, 1, 17)
    return
  }
  // On the wall there is only room for a square of four strokes that do not quite meet.
  d(faint, x + 1, y + 1, 4, 1)
  d(faint, x + 1, y + 1, 1, 4)
  d(faint, x + 4, y + 1, 1, 3)
  d(faint, x + 1, y + 4, 3, 1)
}

/**
 * Paints the picture as far as it has come, without its frame, `(x, y)` being its upper left corner.
 *
 *   paintPicture(b, x, y, w.found)               as it hangs on the wall, 48 by 48
 *   paintPicture(b, x, y, w.found, { size: 192, fresh: { 'marsh-2': 0.4 } })     large, after E
 *
 * - `fresh` squares that came home just now, with how far their part is painted, from 0 to 1
 * @param {any} b
 * @param {number} x
 * @param {number} y
 * @param {Set<string>} found
 * @param {{ size?: number, fresh?: Record<string, number> }} [options]
 */
export function paintPicture(b, x, y, found, { size = small, fresh = {} } = {}) {
  const image = painting(size)
  const n = size / across
  bare(b, x, y, size)
  for (const [i, art] of cells.entries()) {
    const [u, v] = [(i % across) * n, Math.floor(i / across) * n]
    const state = cellState(found, art)
    const done = state === 'home' ? (fresh[art] ?? 1) : 0
    if (done < 1 && state !== 'bare') drawn(b, art, x + u, y + v, n)
    // A new part is painted in broad strokes, one below the other.
    const high = Math.round(n * done)
    if (high) b.ctx.drawImage(image, u, v, n, high, x + u, y + v, n, high)
  }
}

/**
 * The wooden frame round it, to be painted before the picture, with its little lamp above. One corner of the frame, the lower right one, is
 * missing until `home:blank-2`, and only then does the lamp burn. `lit` comes back, for whoever adds light.
 */
export function paintFrame(b, x, y, found, size = small) {
  const { d } = b
  const whole = found.has('home:blank-2')
  const deep = size === large ? 10 : 5
  const [left, top, wide] = [x - deep, y - deep, size + 2 * deep]
  d(ink, left - 1, top - 1, wide + 2, wide + 2)
  d('#6d3945', left, top, wide, wide)
  d(rose, left, top, wide, 1)
  d(rose, left, top, 1, wide)
  d(peach, left + 2, top, Math.round(wide / 3), 1)
  d(rose, x - 2, y + size + 1, size + 4, 1)
  d('#863d49', left + 1, top + wide - 2, wide - 2, 1)
  d(ink, x - 1, y - 1, size + 2, 1)
  d(ink, x - 1, y - 1, 1, size + 2)
  d(ink, x - 1, y + size, size + 2, 1)
  d(ink, x + size, y - 1, 1, size + 2)
  if (!whole) corner(d, left + wide, top + wide, deep)
  lamp(d, x + size / 2, top, whole, size === large ? 2 : 1)
  return whole
}

// Where the corner should be there is a clean cut, and a bent nail.
function corner(d, right, bottom, deep) {
  const n = deep === 10 ? 16 : 9
  d('#38283f', right - n, bottom - deep - 1, n + 2, deep + 3)
  d('#38283f', right - deep - 1, bottom - n, deep + 3, n + 2)
  d('#e9e4d4', right - n, bottom - deep, 1, deep)
  d('#e9e4d4', right - deep, bottom - n, deep, 1)
  d('#a8b0b4', right - 4, bottom - 4, 2, 1)
  d('#a8b0b4', right - 3, bottom - 3, 1, 2)
}

function lamp(d, x, top, lit, n) {
  d('#c9a45a', x, top - 5 * n, n, 5 * n)
  d(ink, x - 5 * n, top - 6 * n - 1, 11 * n, 3 * n + 1)
  d(lit ? '#c9a45a' : '#857060', x - 4 * n, top - 6 * n, 9 * n, 2 * n)
  d(lit ? cream : '#4a3b50', x - 3 * n, top - 4 * n, 7 * n, n)
}
