import { sense } from '../../sense.js'
import { boxFits, away, footOf, gripAt } from '../../boxes.js'
import { floorsAt } from '../../floors.js'

const R = Math.round

/** The ground itself, as opposed to a thing. */
export const soil = { kind: 'ground' }

/** Lifts, plates, boughs and other loads, as opposed to plain ground. */
export const carries = (under) => !!under && under !== soil && !under.gone
/** Whether something is a curved floor. */
export const bends = (under) => !!under?.kind.floor

const past = (it) => it.era === 'then'
const floorsUnder = (w, it) => floorsAt(w, it.x, past(it), sense(it) > 0 ? 'top' : 'under')

/** What carries a load right where it is: a thing, the ground, or null for nothing. */
export function footing(w, it) {
  const s = sense(it)
  const old = past(it)
  const foot = footOf(it)
  const [left, right] = [it.x - it.w / 2, it.x + it.w / 2]
  let found = null
  for (const b of w.boxes) {
    if (b.thing === it || (b.ledge && s < 0) || (s > 0 ? b.top : b.bottom) !== foot) continue
    if (b.left >= right || b.right <= left || away(b, old)) continue
    // Two that fall against each other cannot both stand on the other.
    if (w.rests(b.thing, it)) continue
    // On the join of two boxes it belongs to the one under its middle.
    if (b.left <= it.x && b.right > it.x) return b.thing ?? soil
    found ??= b.thing ?? soil
  }
  if (found) return found
  for (const { thing, y } of floorsUnder(w, it)) if (thing !== it && y === foot) return thing
  if (s > 0) for (const x of [left + 1, it.x, right - 1]) if (w.plane.boards(x, foot, old)) return soil
  const beyond = s > 0 ? foot : foot - 1
  return boxFits(w, it, left, beyond, right, beyond + 1) ? null : soil
}

/**
 * How far a load has to go down to lie on a curved floor, or null if there is none for it. It is raised
 * by a floor up to 8 px above its foot, and stays on the one it lay on while that sinks a little.
 */
export function gapToFloor(w, it, under) {
  const s = sense(it)
  const foot = footOf(it)
  let best = null
  for (const { thing, y } of floorsUnder(w, it)) {
    const gap = (y - foot) * s
    if (thing === it || gap < -8 || gap > (thing === under ? 4 : 0)) continue
    if (thing === under) return gap
    best = Math.min(best ?? gap, gap)
  }
  return best
}

// How high the ground is under one of its corners, as pixels from its foot. Null past an edge.
function depthAt(w, it, x) {
  const s = sense(it)
  const foot = footOf(it)
  if (bends(it.under)) {
    const y = it.under.kind.floor(it.under, x, w)
    return y === null || y === undefined ? null : R(y) - foot
  }
  for (let n = 0; n <= 14; n++) {
    const y = s > 0 ? foot + n : foot - n - 1
    if (w.plane.filled(x, y, y + 1, past(it))) return s * n
  }
  return null
}

/** Lets it lean on a slope instead of standing on one toe. Past an edge it stays level. */
export function lean(w, it) {
  const sloping = it.under === soil || bends(it.under)
  const a = sloping ? depthAt(w, it, it.x - it.w / 2 + 1) : null
  const b = a === null ? null : depthAt(w, it, it.x + it.w / 2 - 2)
  const level = b === null || Math.abs(a - b) < 2
  it.leanA = level ? 0 : a
  it.leanB = level ? 0 : b
}
/** How far its middle has sunk below its foot because of that. */
export const sunk = (it) => R(((it.leanA ?? 0) + (it.leanB ?? 0)) / 2)

/** How what is under a load holds it: from which slope on it slides, how fast, and how well it brakes. */
export function hold(w, it) {
  const { rolls } = it.kind
  const { under } = it
  const own = rolls ? { from: 0.14, pace: 130, brake: 90 } : { from: 0.62, pace: 46, brake: 620 }
  if (bends(under)) {
    const slip = under.kind.floorAt?.slip ?? 0
    // On a bough things stay where they were put, unless it is slippery or very steep.
    if (!rolls) own.from = slip ? 0.1 : 1.5
    own.pace = Math.max(own.pace, slip)
    return own
  }
  const s = sense(it)
  const place = under === soil ? gripAt(w, R(it.x), footOf(it) - s) : null
  const grip = place?.grip ?? under?.grip ?? under?.kind?.grip ?? 1
  own.brake *= grip
  if (place?.slide) {
    own.from = 0.1
    own.pace = Math.max(own.pace, place.slide)
  }
  return own
}
