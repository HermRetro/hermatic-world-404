import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../../art/brush.js'
import { hull } from '../../kit/behind/marks.js'

// The Arrow, five squares by eight, as old and as scuffed as a whale. Its tip is at 0, 0.
const ink = '#11172f'
const [edge, dark, pale, light] = ['#605878', '#a9a2c0', '#c9c8dc', '#f7f7ea']
const margin = 6
/** So much room it takes below and beside its tip. */
export const [broad, high] = [80, 128]

// The tip is chipped, and in one side there is a bite.
const shape = [
  [2, 0],
  [0, 5],
  [0, 97],
  [6, 92],
  [22, 77],
  [38, 114],
  [44, 116],
  [57, 110],
  [58, 105],
  [42, 70],
  [57, 70],
  [61, 66],
  [73, 68],
]
const moved = (list, dx, dy) => list.map(([u, v]) => [u + dx, v + dy])

let image = null
function drawn() {
  image = canvas(broad + 2 * margin, high + 2 * margin)
  const b = brush(image.getContext('2d'))
  b.ctx.translate(margin, margin)
  for (const [dx, dy] of [
    [-3, 0],
    [3, 0],
    [0, -3],
    [0, 3],
    [-2, -2],
    [2, 2],
    [4, 4],
  ])
    hull(b, ink, moved(shape, dx, dy))
  hull(b, edge, shape)
  hull(b, dark, moved(shape, -1, -2).slice(0, 13))
  const inner = [
    [3, 7],
    [3, 90],
    [21, 72],
    [40, 109],
    [51, 104],
    [35, 65],
    [64, 65],
  ]
  hull(b, pale, inner)
  // The light falls on its long side.
  hull(b, light, [
    [3, 8],
    [3, 88],
    [12, 79],
    [12, 25],
  ])
  b.d('#fff3bb', 2, 8, 1, 78)
  // Long scratches, all from the same side, and three that are deep.
  for (const [u, v, long] of [
    [16, 30, 11],
    [20, 34, 15],
    [15, 52, 9],
    [30, 58, 17],
    [24, 46, 8],
    [38, 82, 7],
    [41, 90, 8],
  ])
    b.line(dark, u, v, u + long, v + long * 0.35, 1)
  for (const [u, v] of [
    [18, 41],
    [31, 49],
    [40, 98],
  ]) {
    b.line(edge, u, v, u + 9, v + 4, 1)
    b.line(light, u, v + 1, u + 9, v + 5, 1)
  }
  // Things have settled on it.
  for (const [u, v, r] of [
    [27, 64, 4],
    [33, 69, 3],
    [24, 70, 3],
    [46, 104, 3],
  ]) {
    b.disk(ink, u, v, r)
    b.disk(dark, u, v, r - 1)
    b.disk(edge, u, v, r - 2)
    b.d(light, u - 1, v - r + 1, 2, 1)
  }
  return image
}

/** The Arrow with its tip at `x, y`. `turn` from 0 to 1 is once round, seen as something flat turns. */
export function drawPointer(b, x, y, { turn = 0 } = {}) {
  image ??= drawn()
  const { ctx } = b
  const across = Math.cos(turn * 2 * Math.PI)
  ctx.save()
  ctx.translate(Math.round(x), Math.round(y))
  if (turn) {
    // Round its own middle, so that it does not leave the spot.
    ctx.translate(36, 0)
    ctx.scale(Math.abs(across) < 0.08 ? 0.08 : across, 1)
    ctx.translate(-36, 0)
  }
  ctx.drawImage(image, -margin, -margin)
  ctx.restore()
}

/** The sign for what has no room there: a ring with a stroke through it. */
export function drawNo(b, x, y) {
  b.disk(ink, x, y, 25)
  b.disk(light, x, y, 23)
  b.disk('#bf5b4e', x, y, 21)
  b.disk(light, x, y, 14)
  for (let u = -11; u <= 11; u++) b.d('#bf5b4e', x + u - 3, y + u - 2, 6, 4)
}

/** A line of dashes round a box. Its beginning is `s` pixels on. */
export function dashes(b, left, top, right, bottom, s) {
  const [w, h] = [right - left, bottom - top]
  const round = 2 * (w + h)
  for (let n = 0; n < round; n += 8) {
    const at = (((n + s) % round) + round) % round
    const [x, y, across] =
      at < w
        ? [left + at, top, true]
        : at < w + h
          ? [right, top + at - w, false]
          : at < 2 * w + h
            ? [right - (at - w - h), bottom, true]
            : [left, bottom - (at - 2 * w - h), false]
    b.d(ink, x - (across ? 0 : 1), y - (across ? 1 : 0), across ? 5 : 3, across ? 3 : 5)
    b.d('#fff3d6', x, y, across ? 5 : 1, across ? 1 : 5)
  }
}
