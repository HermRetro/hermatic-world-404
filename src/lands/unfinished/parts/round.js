import { col, row } from '../look/place.js'

// The round of the eraser as one line: along the floor of Rounds, up the ruler that leans there, and back over the
// boards into the Hall. `s` counts pixels to the side from its lower end.
const [low, high] = [row(54), row(36)]
const [first, last, turn] = [col(121), col(97), col(154)]
const below = turn - first

/** Its two ends, and those of the way it goes when nobody calls. */
export const ends = [24, below + turn - last - 24]
export const usual = [col(122) + 8 - first, below + turn - col(124) - 8]

const onRuler = (x) => Math.max(high, Math.min(low, low - (x - col(135))))

/** Where on the picture it is there, and which way `s` grows. */
export function spot(s) {
  if (s <= below) return { x: first + s, y: onRuler(first + s), way: 1 }
  return { x: turn - (s - below), y: high, way: -1 }
}
/** The ground beside a place of the round, `u` pixels to the side. */
export const beside = (s, u) => (s <= below ? onRuler(first + s + u) : high)

/** Where on the round something lies, or null if it lies elsewhere. */
export function roundAt(x, y) {
  if (Math.abs(y - high) < 6 && x > last + 16 && x < col(152)) return below + turn - x
  if (Math.abs(y - low) < 6 && x > first && x < col(135)) return x - first
  return null
}

// The hatch in the floor. When it is open, whoever comes by hops over it.
const hatch = [col(125) + 6, col(134) - 6]
/** How high over the ground somebody is there who hops over the open hatch. */
export function hop(land, s) {
  const { x } = spot(s)
  if (s > below || x <= hatch[0] || x >= hatch[1]) return 0
  if (!land.things.some((it) => it.name === 'hatch' && it.real)) return 0
  const u = (x - hatch[0]) / (hatch[1] - hatch[0])
  return Math.round(112 * u * (1 - u))
}
