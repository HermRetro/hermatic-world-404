import { ground, middle } from '../../../character/figure.js'
import { sense } from '../sense.js'

const R = Math.round

/** A place in the world as cells of her picture. */
export const cellOf = (h, x, y) => [
  middle - 1 - (R(x) - R(h.x)) * h.dir,
  ground - (R(h.y) - R(y)) * sense(h),
]
