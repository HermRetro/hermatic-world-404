import { ink } from '../../../art/brush.js'
import { speck } from '../../kit/paint/raster.js'
import { colAt, rowAt } from './places.js'
import { groundAt } from './regions.js'

// What lies in the solid ground here: pipes that lead from one wet room to the next. They run level or
// upright, each keeps to its line, and by the collars one can tell them apart: one, two or three.
const tube = { edge: '#0a1120', body: '#1a2f45', light: '#27465c', dark: '#13233a', collar: '#34596b' }
const [rowsApart, colsApart, long] = [5, 9, 15]

const runs = (line, along, salt) => speck(line, Math.floor(along / long), salt) < 0.55
const offset = (line, salt) => Math.floor(speck(line, 1, salt) * 4)

/** Whether nothing open is within two squares. */
function buried(s) {
  for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) if (s.open(dc, dr)) return false
  return true
}

function piece(b, x, y, upright, collars) {
  const d = upright
    ? (c, u, v, w, h) => b.d(c, x + v, y + u, h, w)
    : (c, u, v, w, h) => b.d(c, x + u, y + v, w, h)
  d(tube.edge, -8, -5, 16, 10)
  d(tube.body, -8, -4, 16, 8)
  d(tube.light, -8, -3, 16, 2)
  d(tube.dark, -8, 2, 16, 2)
  for (let n = 0; n < collars; n++) {
    d(tube.edge, -6 + n * 5, -7, 4, 14)
    d(tube.collar, -5 + n * 5, -6, 2, 12)
  }
}

function flange(b, x, y, upright, way) {
  if (upright) {
    b.d(tube.edge, x - 8, y + way * 6 - 3, 16, 6)
    b.d(tube.collar, x - 7, y + way * 6 - 2, 14, 2)
  } else {
    b.d(tube.edge, x + way * 6 - 3, y - 8, 6, 16)
    b.d(tube.collar, x + way * 6 - 2, y - 7, 2, 14)
  }
}

/** Goes into `look.passes`. */
export function pipes() {
  function pass(b, s, k) {
    if (!(s.flags & k.solid) || s.stuff !== 1 || !buried(s)) return
    if (groundAt(colAt(s.x), rowAt(s.y)) !== 'pipes') return
    const [c, r] = [s.col + 4096, s.row + 4096]
    const y = s.y + 8
    const level = Math.floor(r / rowsApart)
    const upright = Math.floor(c / colsApart)
    const isLevel = (at) => r % rowsApart === offset(level, 5) && runs(level, at, 6)
    const isUpright = (at) => c % colsApart === offset(upright, 7) && runs(upright, at, 8)
    if (isUpright(r)) {
      piece(b, s.x, y, true, r % 7 === 3 ? 1 + (upright % 3) : 0)
      for (const way of [-1, 1]) if (!isUpright(r + way)) flange(b, s.x, y, true, way)
    }
    if (isLevel(c)) {
      piece(b, s.x, y, false, c % 8 === 2 ? 1 + (level % 3) : 0)
      for (const way of [-1, 1]) if (!isLevel(c + way)) flange(b, s.x, y, false, way)
    }
    // A shell here and there: all this has been the bottom of a lake.
    if (s.chance() < 0.02) {
      const [u, v] = [s.x + s.chance() * 8 - 4, y]
      b.disk(ink, u, v, 5, 4)
      b.disk('#23435a', u, v - 1, 4, 3)
      for (const n of [-2, 0, 2]) b.d('#14233a', u + n, v - 3, 1, 5)
    }
  }
  pass.along = 3
  pass.across = 3
  return pass
}
