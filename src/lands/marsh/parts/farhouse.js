import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { openings } from '../../kit/paint/openings.js'
import { foggy } from './sight.js'

// A house far off in the fog, with two lit windows. It stands always as far away, and always on that side of
// the picture she is not going to. The water never shows it. Whoever has found the real one sees no other.
const [wide, tall] = [64, 118]
const drawing = still(wide, tall, (b, w, h) => {
  const body = '#33454f'
  const m = w / 2
  for (let n = 0; n < 5; n++) b.d(body, m - 5 - n * 4, n * 7, 10 + n * 8, 8)
  b.d(body, m - 20, 32, 40, 42)
  b.d('#4b5f64', m - 20, 32, 1, 42)
  b.d(body, m - 25, 72, 50, 4)
  b.d(body, m + 8, 2, 5, 18)
  for (const [a, z] of [
    [-18, -8],
    [-8, -18],
    [8, 18],
    [18, 8],
  ])
    b.line(body, m + a, 76, m + z, h - 1, 2)
  for (const u of [-18, -8, 8, 18]) b.d(body, m + u - 1, 76, 3, h - 76)
  b.d('#28394c', m - 16, 52, 9, 20)
})
const panes = [
  [-2, 46, 7, 9],
  [9, 42, 9, 12],
]

const away = 216
const toward = (from, to, step) => from + Math.max(-step, Math.min(step, to - from))
const squares = (land, x) => (x - land.left) / 16

/** What stands in the way of it for good: the hill, the rock and the great dead tree. */
const blocked = [
  [-99, 18],
  [172, 183],
  [219, 228],
]

/** Where in the land it can be seen: over the open water, and not where the real one is. */
const there = (land, h, side) => {
  const at = squares(land, h.x + side * away)
  if (blocked.some(([from, to]) => at > from && at < to)) return false
  const col = squares(land, h.x)
  const row = (h.y - land.top) / 16
  if (land.kept.house || !foggy(land) || row < 12 || row > 31) return false
  return (col > 114 && col < 239) || (col > 17 && col < 76)
}

function step(house, w, dt) {
  const { land } = house
  const h = w.hero
  const it = (land.state.farHouse ??= { side: -h.dir, shown: 0, goes: 0, dim: 0 })
  const way = Math.abs(h.vx) > 30 ? Math.sign(h.vx) : 0
  it.goes = way === it.side ? it.goes + dt : 0
  // She turns to it, and the fog closes. When it opens again the house is behind her.
  if (it.goes > 0.35) it.turns = true
  const seen = there(land, h, it.side) && !it.turns
  it.shown = toward(it.shown, seen ? 1 : 0, dt * (it.turns ? 1.6 : 0.5))
  if (it.turns && it.shown === 0) {
    it.side = -(way || it.side)
    it.turns = false
    it.goes = 0
  }
  // Whoever sits and looks at it is noticed: somebody turns the lamp down, and up again.
  it.sat = h.sit > 0.9 ? (it.sat ?? 0) + dt : 0
  it.dim = it.sat > 2 && it.sat < 4 ? 1 : 0
  house.x = h.x + it.side * away
  house.y = h.y - 60
}

/** Where its windows are now, for the thin place in the fog; or null. */
export function farWindows(land, h) {
  const it = land.state.farHouse
  if (!it || it.shown < 0.05) return null
  return { x: h.x + it.side * away + 2, y: h.y - 74, r: Math.round(it.shown * 26) }
}

function paint({ land }, b, w, t) {
  const h = w.hero
  const at = farWindows(land, h)
  if (!at) return
  const { shown, dim } = land.state.farHouse
  const x = Math.round(at.x - 2)
  const y = Math.round(at.y) - 50 + tall
  const { ctx } = b
  ctx.save()
  ctx.globalAlpha *= shown
  // Everything solid stands before it.
  const [left, bottom] = [x - wide / 2, y]
  ctx.beginPath()
  openings(w, { left, right: left + wide, top: bottom - tall, bottom }, (u, v, u1, v1) =>
    ctx.rect(u, v, u1 - u, v1 - v),
  )
  ctx.clip()
  drawing(ctx, x, y)
  ctx.restore()
  if (shown < 0.4) return
  const calm = w.reduced || Math.sin(t * 0.7) > -0.9
  for (const [u, v, a, c] of panes) {
    b.d(ink, x + u - 1, y - tall + v - 1, a + 2, c + 2)
    b.d(dim ? '#9f514b' : '#ffcc87', x + u, y - tall + v, a, c)
    if (!dim && calm) b.d('#fff3bb', x + u + 1, y - tall + v + 1, a - 3, c - 4)
    b.d('#9f514b', x + u + (a >> 1), y - tall + v, 1, c)
  }
  if (!dim) emit(ctx, x + 8, y - tall + 49, 34 * shown, '#ffcc87', 0.9)
}

// It has to be a thing: only of things the water knows that it must not show them.
export const farHouse = {
  id: 'far-house',
  kind: { always: true, layer: -7, step, paint },
  free: true,
  x: 0,
  y: 0,
  w: wide,
  h: tall,
  twin: false,
}
