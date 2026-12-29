import { ink } from '../../../art/brush.js'
import { drift, speck } from '../../kit/paint/raster.js'
import { xOf } from '../line.js'

// The floor of the Cold Van. Whatever the tank pours in through the hatch freezes as it comes down, first over
// the whole width and then once more in the middle. Later it sinks away through the drain, very slowly.
const size = 16
const floor = 34
const most = 96
const low = 48
const grows = 10.7
/** The first water only makes it wet. */
const wets = 0.8
const holds = 45
const sinks = 12
const hatch = [96, 100]
const slabs = [
  { id: 'ice', cols: [92, 106], high: (n) => n },
  { id: 'ice-low', cols: [88, 114], high: (n) => Math.min(n, low) },
]
const R = Math.round

/** How high the ice stands in the middle, in pixels. */
export const iceOf = (land) => land.state.ice?.high ?? 0

/** The top of the ice in a column of pixels, or the floor. */
export const topAt = (land, x) => {
  const n = iceOf(land)
  const col = (x - land.left) / size
  const slab = slabs.find(({ cols: [from, to] }) => col >= from && col < to)
  return land.top + floor * size - (slab ? R(slab.high(n)) : 0)
}

const pours = (land) => {
  const middle = xOf(land, 'a', 17) + 24
  return middle > land.left + hatch[0] * size && middle < land.left + hatch[1] * size
}

function freeze(it, w, dt) {
  const { land } = it
  const ice = (land.state.ice ??= { high: 0, wet: 0, since: 99 })
  const before = Math.floor(ice.high / size)
  if (pours(land)) {
    ice.wet += dt
    ice.since = 0
    // The draught from her umbrella freezes the spray before it runs off.
    // A dry hatch, even a very cold one, still gives her no step.
    const gust = w.gear.tools.pocket.wind(it.x, it.y-12)
    if (ice.wet > wets) ice.high = Math.min(most, ice.high + grows * dt * (gust ? 3 : 1))
  } else {
    ice.wet = 0
    ice.since += dt
    if (ice.since > holds) ice.high = Math.max(0, ice.high - sinks * dt)
  }
  const now = Math.floor(ice.high / size)
  if (now !== before) {
    w.call(now > before ? 'ice' : 'ice-creak', it.x, it.y - 10, it, 260)
    if (now > before)
      w.puff({ x: it.x, y: it.y - 6, spread: 140, vy: -20, count: 9, colors: ['#f0f6ee', '#a9d3d8'] })
  }
}

const kind = {
  always: true,
  layer: 2,
  step(it, w, dt) {
    if (it.leads) freeze(it, w, dt)
    const goal = it.homeY - R(it.high(iceOf(it.land)))
    // One pixel after another, and whoever stands on it comes along.
    while (Math.round(it.y) !== goal) if (!w.glide(it, it.x, it.y + Math.sign(goal - it.y))) break
  },
  box: (it) =>
    it.homeY - it.y < 1
      ? null
      : { left: it.x - it.w / 2, right: it.x + it.w / 2, top: R(it.y), bottom: it.homeY },
  paint(it, b, w, t) {
    if (!it.leads || iceOf(it.land) < 1) return
    const { d, ctx } = b
    const { land } = it
    const foot = land.top + floor * size
    const before = ctx.globalAlpha
    for (const slab of slabs) {
      const high = R(slab.high(iceOf(land)))
      const [left, right] = slab.cols.map((col) => land.left + col * size)
      const top = foot - high
      // Of the upper slab only what stands over the lower one.
      const deep = slab.id === 'ice' ? Math.max(0, high - low) : high
      if (!deep) continue
      ctx.globalAlpha = before * 0.72
      d('#3f7f97', left, top, right - left, deep)
      ctx.globalAlpha = before * 0.5
      for (let x = left; x < right; x += 6) {
        const from = R(deep * drift(x * 0.05, 2, 97))
        d(speck(x, 1, 97) > 0.5 ? '#7fb6c6' : '#2f6b8c', x, top + from, 3, R((deep - from) * 0.7))
      }
      ctx.globalAlpha = before
      for (const x of [left, right - 1]) d(ink, x, top, 1, deep)
      d('#a9d3d8', left + 1, top, right - left - 2, 4)
      d('#f0f6ee', left + 1, top, right - left - 2, 2)
      // Bubbles that were on their way up, and icicles at the edge of the step.
      for (let n = 0; n < (right - left) / 14; n++) {
        const [u, v] = [speck(n, 3, 97), speck(n, 4, 97)]
        if (v * most < deep - 8)
          d('#c9e6ea', left + 4 + u * (right - left - 10), foot - 4 - v * most, 2, 2)
      }
      for (let x = left + 3; x < right - 3; x += 9)
        d('#f0f6ee', x, top + 4, 2, Math.min(deep - 4, 2 + R(6 * speck(x, 5, 97))))
    }
    // While it sinks, it drips.
    if (land.state.ice.since <= holds) return
    for (let n = 0; n < 6; n++) {
      const k = (t * 0.8 + n / 6) % 1
      d('#a9d3d8', it.x - 90 + n * 34, foot + 4 + R(26 * k * k), 1, 4)
    }
  },
}

/** Both slabs. Their squares are on the floor. */
export const ice = slabs.map(({ id, cols: [from, to], high }) => ({
  kind,
  id,
  high,
  leads: id === 'ice',
  era: 'now',
  free: true,
  w: (to - from) * size,
  h: 8,
  col: (from + to) / 2,
}))

/** Something that stands on the ice, or on the floor while there is none. */
export function afloat(kindOf) {
  return {
    ...kindOf,
    always: true,
    step(it, w, dt) {
      it.homeY = topAt(it.land, it.x)
      if (Math.abs(it.y - it.homeY) < 24) it.y = it.homeY
      kindOf.step?.(it, w, dt)
    },
  }
}
