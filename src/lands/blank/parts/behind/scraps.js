// At both ends the sky comes apart into squares, and some of them have come loose. They change places, one at
// a time. When she stands on the planks and touches nothing for a while they come together on the sheet, until
// somebody with headphones stands there, ten squares high, made of sky. At her first step they go home.
//
// It is one sheet: what stands in front in the last colours of the evening stands behind, at the same place,
// in the first white of the paper.
import { ease } from '@hermretro/hermatic-engine/core/math'
import { size } from '../../../kit/tiles.js'
import { speck } from '../../../kit/paint/raster.js'
import { across, down, fold, sheet } from '../../look/places.js'
import { everywhere } from '../everywhere.js'

const figure = [
  '..#####..',
  '.#######.',
  '##ooooo##',
  '##o#o#o##',
  '.#ooooo#.',
  '...###...',
  '..#.#.#..',
  '..#####..',
  '...#.#...',
  '...#.#...',
]
// Its feet stand on the first line she ever drew here.
const stands = { col: 155, row: 30 }
const eyes = stands.row + 3
/** @type {any[][]} */
const cells = figure.flatMap((row, v) =>
  [...row].flatMap((one, u) => (one === '.' ? [] : [[stands.col + u, stands.row + v, one === 'o']])),
)
/** The part of the sky that comes apart, in front; behind it is the same turned over. Beside the Nought it is
 * narrower, and it ends above the sill, so that no board looks as if it were missing. */
const frayed = { left: sheet.right, wide: 9, beside: 3, top: 10, tall: 24, nought: 27 }
const planks = { left: 160, right: 186, top: 34, bottom: 42 }
const after = 8
/** So long they stay at home after the visitor to the sill has gone, in seconds. */
const rests = 20
/** A square needs so long for its way, and the last starts so much later than the first. */
const [travels, apart] = [1.5, 2.6]
const turn = 9

/** @type {{ col: number, row: number, face: boolean, roams: boolean, home: number[], late: number }[]} */
const scraps = cells.map(([col, row, face], n) => {
  const from = frayed.top + Math.floor(speck(n, 2, 72) * frayed.tall)
  const wide = from < frayed.nought - 1 ? frayed.wide : frayed.beside
  return {
    col,
    row,
    face,
    // Every other one wanders about when nobody asks for it.
    roams: n % 2 === 0,
    home: [frayed.left + Math.floor(speck(n, 1, 71) ** 1.4 * wide), from],
    late: speck(n, 3, 73),
  }
})

const kind = {
  always: true,
  start(it) {
    it.whole = it.rests = 0
    it.land.state.scraps = it
  },
  step(it, w, dt) {
    const h = w.hero
    const { idle, little } = it.land.state
    const col = h && (h.x - it.land.left) / size
    // From the other end one sees it from behind.
    const front = h && (h.x < fold ? 2 * sheet.left - col : col)
    const row = h && (h.y - it.land.top) / size
    // Somebody is on the way to her along the line: then the sky keeps back.
    if (little?.visit) it.rests = rests
    else it.rests = Math.max(0, it.rests - dt)
    const calls =
      idle > after &&
      !it.rests &&
      front > planks.left &&
      front < planks.right &&
      row > planks.top &&
      row < planks.bottom
    const was = it.whole
    // They come slowly and scatter fast.
    const long = travels + apart
    it.whole = Math.max(0, Math.min(1, was + (calls ? dt : -2.2 * dt) / long))
    const clicks = (at) => Math.floor(at * 9)
    if (it.whole !== was && it.whole < 1 && clicks(was) !== clicks(it.whole))
      w.noise('hop', h.x < fold ? across(41) : across(158), down(34), { volume: 0.35, range: 700 })
  },
}

/** What holds the squares; the picture asks it for nothing but how far they have come. */
export const looseSquares = { kind, ...everywhere, id: 'scraps' }

// Where a square is that nobody has called: at home, or on its way to the next place and back.
function idles({ home, roams, late }, t) {
  if (!roams) return home
  const at = (t + late * 2 * turn) % (2 * turn)
  const out = Math.min(1, Math.max(0, at < turn ? at / 1.1 : 1 - (at - turn) / 1.1))
  const upright = late > 0.55
  return [home[0] + (upright ? 0 : ease(out)), home[1] + (upright ? ease(out) : 0)]
}

// By day the sky is pale, in the evening it burns out from below, at night it is only dark.
const skies = {
  day: ['#4d7aa0', '#6f95b3', '#8fb0c4'],
  evening: ['#25265a', '#352f66', '#4a3d6c', '#5f4c70'],
  night: ['#121b43', '#1b2450', '#262c5c'],
}
const paper = ['#fffdf2', '#e9e4d4']
const chalk = ['#e9e4d4', '#b9b4b0', '#8f8c94']

function toneAt(col, row, { late, face }, hour, back) {
  // On the paper it is a piece of the sky, and in the sky a piece of the paper.
  if (back)
    return face || col >= sheet.right
      ? '#080b18'
      : chalk[late < 0.7 || row === eyes ? 0 : late < 0.9 ? 1 : 2]
  if (face) return paper[0]
  if (col >= sheet.right) return paper[late < 0.75 ? 0 : 1]
  const list = skies[hour > 6.5 && hour < 16.5 ? 'day' : hour >= 16.5 && hour < 21 ? 'evening' : 'night']
  const n = ((row - stands.row) / figure.length) * list.length + late * 0.8 - 0.4
  return list[Math.max(0, Math.min(list.length - 1, Math.floor(n)))]
}

/** The loose squares at both ends. */
export function paintScraps(b, { land, w, ox, W, t }) {
  const it = land.state.scraps
  if (!it) return
  const left = across(stands.col)
  const right = across(frayed.left + frayed.wide + 2)
  const mirror = (x) => 2 * fold - x
  const front = right > ox && left < ox + W
  const back = mirror(left) > ox && mirror(right) < ox + W
  if (!front && !back) return
  const hour = w.hour()
  const gone = it.whole * (travels + apart)
  for (const one of scraps) {
    const [c, r] = idles(one, t)
    const u = ease(Math.max(0, Math.min(1, (gone - one.late * apart) / travels)))
    // With reduced motion nothing travels: they are gone here and there again, in a few steps.
    const [col, row] = w.reduced
      ? u < 0.5
        ? one.home
        : [one.col, one.row]
      : [c + (one.col - c) * u, r + (one.row - r) * u]
    const [x, y] = [Math.round(across(col)), Math.round(down(row))]
    if (front) b.d(toneAt(col + 0.5, row, one, hour, false), x, y, size, size)
    if (back) b.d(toneAt(col + 0.5, row, one, hour, true), mirror(x) - size, y, size, size)
  }
}
