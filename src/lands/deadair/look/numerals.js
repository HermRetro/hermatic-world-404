import { alive } from '../../kit/screen/alive.js'
import { xOf, yOf } from '../places.js'
import { channelOf, stands } from '../channels.js'

// Figures built from squares, three across and five down.
const shapes = [
  '.#. ##. .#. .#. ###',
  '##. ..# .#. #.. ###',
  '##. ..# .#. ..# ##.',
  '#.# #.# ### ..# ..#',
  '### #.. ##. ..# ##.',
]
const rows = shapes.map((one) => one.split(' '))

/** A figure with its upper left corner at a place, `size` pixels for each of its squares. */
export function figure({ d }, n, x, y, size, ink) {
  for (const [j, row] of rows[n - 1].entries())
    for (const [i, sign] of [...row].entries())
      if (sign === '#') d(ink, x + i * size, y + j * size, size, size)
}

const size = 32
const large = rows.map((_, n) =>
  alive(3 * size, 5 * size, (b) => figure(b, n + 1, 0, 0, size, '#000'), { grain: 4, seed: n }),
)

/** For a second after a change the number of the channel stands in the air, made of its own snow. */
export function numeral(ctx, { ox, oy, W, H, w, land }) {
  const since = w.time - land.state.turned
  if (since < 0.3 || since > 1.5) return
  large[channelOf(land.state) - 1](ctx, ox + W / 2, oy + H / 2 - 10)
}

// Where the floor of the hall is open. Both ends of it have a rim of iron that stays while the ground is gone.
const mouth = { left: xOf(82), right: xOf(88), y: yOf(76) }
const rim = 14
export function rims(ctx, { w, land }) {
  if (w.on(land, 'colour') || !stands(land, w)) return
  for (const x of [mouth.left - rim, mouth.right]) {
    // On the first programme a hill lies over it.
    if (w.plane.filled(x + rim / 2, mouth.y - 8, mouth.y - 4)) continue
    ctx.fillStyle = '#b3c1ea'
    ctx.fillRect(x, mouth.y, rim, 3)
  }
}

const long = 2
/** The upper edge of the ground she came down on last stays to be seen for a moment, also while she stands. */
export function step(ctx, { w, land }) {
  const { foot } = land.state
  if (!foot || w.on(land, 'colour')) return
  const left = Math.max(0, 1 - (w.time - foot.at) / long)
  const still = stands(land, w)
  // It goes from both ends, a square of four pixels at a time. As much as she stands on stays, so that one sees
  // she is standing.
  const half = Math.max(still ? 3 : 0, Math.ceil((foot.heights.length / 2) * Math.min(1, left * 2.5)))
  const middle = foot.heights.length / 2
  ctx.fillStyle = still ? '#b3c1ea' : '#7f8fbf'
  for (const [i, y] of foot.heights.entries())
    if (y !== null && Math.abs(i + 0.5 - middle) < half) ctx.fillRect(foot.x + i * 4, y, 4, 1)
}

/** Remembers where she came down, or where she stopped. */
export function footprint(land, w) {
  const { state } = land
  const h = w.hero
  const down = !!h.ground && !h.ride
  const still = stands(land, w)
  if (down && (!state.wasDown || (still && !state.wasStill))) {
    const x = Math.round(h.x) - 24
    const y = Math.round(h.y)
    const heights = Array.from({ length: 12 }, (_, i) => surface(w, x + i * 4 + 2, y))
    state.foot = { x, at: w.time, heights }
  }
  state.wasDown = down
  state.wasStill = still
}

// As far as a slope rises or falls on her width. Whatever is higher than that is a wall.
const steep = 24
function surface({ plane, boxes }, x, y) {
  const on = (v) => (box) => x >= box.left && x < box.right && v >= box.top && v < box.bottom
  const holds = (v) => plane.filled(x, v, v + 1) || plane.boards(x, v) || boxes.some(on(v))
  if (holds(y - steep)) return null
  for (let v = y - steep + 1; v <= y + steep; v++) if (holds(v)) return v
  return null
}
