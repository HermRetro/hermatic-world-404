import { drift, speck } from '../../kit/paint/raster.js'
import { torn } from './chalk.js'

// What the pieces that stand by themselves have inside. The island was a road before it was a road; somebody
// has sewn the needle with the Eye; and the last step has been drawn, and the drawing is not finished.
// Each says for a spot, counted from its own middle, what lies there: 0 nothing, 1 pale, 2 dark.
const S = Math.sin
const mod = (a, b) => ((a % b) + b) % b

/** Stones set side by side on sand, as somebody laid them who was paid by the day. */
function setts(u, v) {
  const n = Math.floor((u + 400) / 13)
  const from = v - 2 * speck(n, 3, 21) - 2 * S(u * 0.02)
  if (from > 11 && from < 17) return speck(u >> 1, v >> 1, 22) < 0.2 ? 1 : 0
  if (from < 0 || from > 10) return 0
  const [a, b] = [mod(u + 400, 13) - 6, from - 5]
  const far = (a / 6) ** 4 + (b / 5) ** 4
  if (far > 1) return 2
  return far > 0.45 && b < 0 ? 1 : 0
}

/** A pipe of clay with a collar on every length. In one place the ground has gone down with half of it. */
function drain(u, v) {
  const across = Math.abs(v - (u > 44 ? 11 : 0))
  const collar = mod(u - (u > 44 ? 8 : 0), 52) < 7
  const half = collar ? 8 : 6
  if (Math.abs(u - 44) < 4 || across > half) return 0
  if (across > half - 1 || (collar && mod(u, 7) === 0)) return 2
  return v - (u > 44 ? 11 : 0) < -2 ? 1 : 0
}

/** The vault of a cellar, filled up to the top long ago, with its steps still going down into it. */
function cellar(u, v) {
  const r = Math.hypot(u, Math.min(0, v))
  if (v > 34 || r > 52) return 0
  const angle = Math.atan2(Math.min(0, v), u)
  const joint = v < 0 ? mod(angle * 7, 1.4) < 0.09 : mod(v, 11) === 0
  if (r > 40) return joint || r > 51 || r < 41 ? 2 : r > 48 && v < 0 ? 1 : 0
  if (v > 32) return 2
  // Six steps, from the left.
  const step = Math.floor((u + 38) / 11)
  if (step >= 0 && step < 6 && v > step * 6 - 4) {
    if (v < step * 6 - 2) return 1
    return mod(u + 38, 11) === 0 && v < step * 6 + 3 ? 2 : 0
  }
  return speck(u >> 2, v >> 2, 23) < 0.1 ? 2 : 0
}

/** A lamp of the old road. It lies as it fell. */
function lampLying(u, v) {
  const bent = v - u * 0.16
  if (u > -46 && u < 40 && Math.abs(bent) < 2) return bent < 0 ? 1 : 2
  if (u >= 40 && u < 48 && Math.abs(bent) < 6) return Math.abs(bent) > 4 || u > 46 ? 2 : 1
  if (u <= -46 && u > -52 && Math.abs(bent) < 7) return 2
  return 0
}

export const oldRoad = (u, v) =>
  setts(u, v + 104) || drain(u + 20, v + 58) || cellar(u + 58, v - 34) || lampLying(u - 78, v - 32)

/** Thread as thick as she is, two strands laid round each other: down one side and up through the next hole. */
function thread(u, v) {
  const middle = 15 * S(v * 0.05) + 5 * S(v * 0.021)
  const across = u - middle
  // Every other length of it is on the far side.
  if (mod(v, 76) > 50 || Math.abs(across) > 4) return 0
  const end = Math.min(mod(v, 76), 50 - mod(v, 76))
  if (Math.abs(across) > 1 + end) return 0
  if (Math.abs(across) > 3) return 2
  return mod(v * 0.7 + across * 1.3, 8) < 1.6 ? 2 : 1
}

function button(u, v) {
  const r = Math.hypot(u, v)
  if (r > 33) return 0
  if (Math.abs(Math.abs(u) - 8) < 5 && Math.abs(Math.abs(v) - 8) < 5) {
    if (Math.hypot(Math.abs(u) - 8, Math.abs(v) - 8) < 4) return 2
  }
  // Crosswise from hole to hole.
  if (Math.abs(Math.abs(u) - Math.abs(v)) < 2 && Math.abs(u) < 7) return 1
  if (r > 31 || (r > 23 && r < 25)) return 2
  if (r > 25 && r < 31) return u + v < 0 ? 1 : 0
  return speck(u >> 1, v >> 1, 24) < 0.05 ? 2 : 0
}
export const seam = (u, v) => thread(u, v)
export const sewnOn = (u, v) => button(u, v) || (Math.abs(v) > 34 ? thread(u, v) : 0)

// Blue lines, a pencil that shades, and one that has tried out where things would go.
const [rule, pencil, trial] = ['#8b93bd', '#9c8fa5', '#a89bae']

/** The nearer to the paper, the more of the rock is only drawn. */
export function unfinished(b, s, k) {
  const { x, y } = s
  if (!(s.flags & k.solid) || torn(y) - x > 210 || torn(y) - x < -24) return
  for (let v = 0; v < 16; v++)
    for (let u = -8; u < 8; u++) {
      const [px, py] = [x + u, y + v]
      const far = torn(py) - px - 6 + 70 * (drift(px * 0.03, py * 0.03, 27) - 0.5)
      if (far < 0 || torn(py) - px < 12) continue
      if (far < 58 && mod(py, 16) === 3) b.d(rule, px, py)
      else if (far < 96 && mod(px + py, 6) === 0 && speck(px >> 3, py >> 3, 28) < 0.8)
        b.d(pencil, px, py)
      else if (far < 40 && mod(px - py, 6) === 0) b.d(pencil, px, py)
      else if (tried(px, py) && far < 170) b.d(trial, px, py)
    }
}
/** Lines that all go to one point, and two circles round it. */
function tried(px, py) {
  const [u, v] = [px - (605 + 230) * 16, py - (56 - 74) * 16]
  const r = Math.hypot(u, v)
  if (Math.abs(r - 88) < 0.6 || Math.abs(r - 124) < 0.6) return mod(Math.atan2(v, u) * 30, 3) < 2
  const angle = Math.atan2(v, u) * 5
  return r > 30 && Math.abs(angle - Math.round(angle)) * r < 2.6 && mod(r, 12) < 9
}
