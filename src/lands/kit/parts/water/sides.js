import { defaultMovement } from '@hermretro/hermatic-engine/physics/collision'
import { fits, heightOf, sense } from '../../body.js'
import { holds, skins } from '../../world/water.js'
import { size } from '../../tiles.js'
import { drops } from '../currents/shared.js'

// Water with two sides: for it the middle is down. Whoever gets past the middle is turned over about the
// middle of the body, takes up the same room as before and floats up to the other skin.
const { gravity } = defaultMovement
const R = Math.round
// How hard the water brakes whoever comes near its middle without wanting through, in px/s².
const cushion = 2200
// From this many squares on a fall goes right through, and flies one square less far on the other side.
const plunge = 5
const furthest = 8

/** The height of the middle in one pixel column. */
export function middleOf(it, pool, x) {
  if (pool.ball) return R(pool.ball.y)
  if (it.line !== null) return it.line
  const [top, bottom] = skins(pool, x)
  return R((top + bottom) / 2)
}

const nudges = [
  [0, 0],
  [0, 1],
  [0, -1],
  [0, 3],
  [0, -3],
  [2, 0],
  [-2, 0],
  [4, 0],
  [-4, 0],
]

/** Turns her over on the spot. False where the rock leaves no room for it; then she stays as she is. */
export function somersault(w, h) {
  const s = sense(h)
  const y = h.y - s * heightOf(w, h)
  h.turned = !h.turned
  for (const [dx, dy] of nudges) {
    if (!fits(w, h, R(h.x) + dx, R(y) + dy)) continue
    h.x += dx
    h.y = y + dy
    if (w.carried) w.turn(w.carried, h.turned)
    w.noise('bubble', h.x, h.y)
    w.puff({
      x: h.x,
      y: h.y + s * 17,
      vy: s * 30,
      spread: 26,
      wide: 8,
      count: 6,
      life: 0.5,
      colors: drops,
    })
    return true
  }
  h.turned = !h.turned
  return false
}

// A long fall is not held up by the water. Up or Jump ends it.
function through(it, h, input, pool, s) {
  if (it.whose !== h) Object.assign(it, { whose: h, plunge: null, fell: 0 })
  if (!h.swimming && !it.plunge) it.fell = h.vy
  else if (h.swimming && it.fell && pool) {
    const depth = (h.y - skins(pool, R(h.x))[s > 0 ? 0 : 1]) * s
    const squares = (it.fell ** 2 / (2 * gravity) - depth) / size
    // The last pixels of a step are nobody's fault.
    if (it.fell * s > 0 && squares > plunge - 0.25)
      it.plunge = { vy: it.fell, out: Math.min(furthest, squares - 1), pool }
    it.fell = 0
  }
  const now = it.plunge
  if (!now) return
  if (input.held || input.up || h.ground || h.y === now.y) it.plunge = null
  else if (h.swimming) h.vy = now.vy
  else {
    it.plunge = null
    if (now.vy * s > 0) return
    const left = Math.max(0, (h.y - skins(now.pool, R(h.x))?.[s > 0 ? 0 : 1]) * s || 0)
    h.vy = -s * Math.sqrt(2 * gravity * (now.out * size + left))
    h.flung = true
  }
  now.y = h.y
}

const heavy = (load) => load && !load.kind.floats && load.weight > 1

// With a stone on her head she sinks to the middle and walks along it. Down swings her round it.
function weighed(w, h, input, line, s) {
  const past = (h.y - line) * s
  if (past < 0 || past > 6) return false
  h.y = line
  h.vy = 0
  if (input.drop) {
    h.turned = !h.turned
    if (fits(w, h, R(h.x), line)) w.turn(w.carried, h.turned)
    else h.turned = !h.turned
  }
  return true
}

/** What two-sided water does with her, after she has made her stroke and before she moves. */
export function sideOf(it, w, h, input) {
  const s = sense(h)
  const x = R(h.x)
  const middle = h.y - (s * heightOf(w, h)) / 2
  through(
    it,
    h,
    input,
    it.pools.find((one) => holds(one, x, R(h.y) - s)),
    s,
  )
  const pool = it.pools.find((one) => holds(one, x, R(middle)))
  if (!pool) return
  const line = middleOf(it, pool, x)
  if (heavy(w.carried) && weighed(w, h, input, line, s)) return
  const down = !!(input.down || input.drop)
  const gap = (line - middle) * s
  if (gap < 0) {
    // The key goes on carrying her the way she was going, until she lets go of it.
    if (somersault(w, h)) h.through = down
  } else if (h.swimming && !down && !it.plunge && h.vy * s > 0)
    h.vy = s * Math.min(h.vy * s, Math.sqrt(2 * cushion * Math.max(0, gap - 1)))
}

/** Ordinary water has a bed, and with it only one way up. */
export function righted(it, w, h) {
  const middle = R(h.y + heightOf(w, h) / 2)
  if (h.turned && it.pools.some((one) => holds(one, R(h.x), middle))) somersault(w, h)
}

/**
 * The same for loads. What sinks comes to rest on the middle as on a shelf, from either side; what floats
 * stays on the side it was put in. `y` of a thing is its lower edge in the picture, whichever way up it is.
 */
export function shelve(it, w, load) {
  const x = R(load.x)
  const pool = it.pools.find((one) => holds(one, x, R(load.y - load.h / 2)))
  if (!pool) return
  const s = sense(load)
  const line = middleOf(it, pool, x)
  const foot = s > 0 ? load.y : load.y - load.h
  const past = (foot - line) * s
  if (!load.kind.floats && past >= 0 && past < 8 && load.vy * s >= 0) {
    load.y = s > 0 ? line : line + load.h
    load.vy = load.restY = 0
    return
  }
  const gap = past < 0 ? -past : 0
  if ((load.y - load.h / 2 - line) * s > 0) w.turn(load, !load.turned)
  else if (load.kind.floats && load.vy * s > 0)
    load.vy = s * Math.min(load.vy * s, Math.sqrt(2 * cushion * gap))
}
