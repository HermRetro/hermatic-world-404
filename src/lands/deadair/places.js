import { speck } from '../kit/paint/raster.js'
import { size } from '../kit/tiles.js'

// Where in Dead Air there is no noise. The picture of the snow and the paint on the walls ask the same list, so
// warm walls begin exactly where the snow ends.
export const origin = [3120, -3516]
export const fray = 26

/** World pixels of a column and of a row of the land. */
export const xOf = (col) => origin[0] + col * size
export const yOf = (row) => origin[1] + row * size

const plot = (name, c0, r0, c1, r1) => ({
  name,
  left: xOf(c0),
  top: yOf(r0),
  right: xOf(c1),
  bottom: yOf(r1),
})

/** Rooms where it is calm on every channel. */
export const calm = [
  plot('mast', 136, 0, 144, 41),
  plot('sol', 142, 0, 163, 19),
  plot('lower', 119, 38, 163, 103),
  plot('spot', 88, 21, 120, 38),
  // Where the land ends the snow does too, so that no straight line lies under it.
  plot('below', 30, 98, 172, 112),
]

// Over the summit and past the flank the land ends too. Only whoever leaves on the piece of the moon sees it from
// there, and only then does the snow fray out against the sky.
const [high, far] = [-60, 260]
export const open = [
  plot('sky', -20, high, 134, 2),
  plot('summit', 130, high, 160, 1),
  plot('slope', 158, high, far, 5),
  plot('foot', 172, high, far, 26),
  plot('side', 184, high, far, 62),
  plot('beyond', 196, high, far, 160),
]
/** The calm places one can see from up there. */
export const aloft = calm.filter(({ name }) => name === 'mast' || name === 'sol')

const within = (one, x, y, edge = 0) =>
  x > one.left + edge && x < one.right - edge && y > one.top + edge && y < one.bottom - edge

function placeOf(u, v) {
  const edge = fray * speck(u + 313, v + 313)
  return calm.findIndex((one) => within(one, u * 8 + 4, v * 8 + 8, edge))
}
// Every pixel of the ground asks, and the desktop player is slow at sums: what a square of eight pixels has
// answered once is written down. 0 is not asked yet, 1 is noise, and then the places.
const [across, down] = [400, 200]
const answers = new Uint8Array(across * down)
/** The calm place that shows at a point of the world, with the frayed edge the snow has there, or null. */
export function calmAt(x, y) {
  const [u, v] = [x >> 3, (y - 4) >> 3]
  const i = u - (origin[0] >> 3)
  const j = v - ((origin[1] - 4) >> 3)
  if (i < 0 || i >= across || j < 0 || j >= down) return calm[placeOf(u, v)] ?? null
  const at = j * across + i
  if (!answers[at]) answers[at] = placeOf(u, v) + 2
  return calm[answers[at] - 2] ?? null
}

const mast = { left: xOf(136), right: xOf(144), top: yOf(2), bottom: yOf(96) }
export const inMast = (x, y) => within(mast, x, y, -1)
/** The iron walls of the mast, two squares thick on both sides. */
export const mastWall = (x) => x >= xOf(136) && x < xOf(144)
