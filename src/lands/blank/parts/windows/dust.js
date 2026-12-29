// A spark comes off the wick, grows two wings and heads for a window
// that still needs light. A low flame calls it back to the lost ember.
import { across, down } from '../../look/places.js'

const last = { x: across(25), y: down(36) }
const distance = (h, at) => Math.hypot(at.x - h.x, at.y - h.y)
function unlit(it, h) {
  let next = null
  for (const pane of it.land.state.panes.values()) {
    if (it.seen.has(pane.of)) continue
    if (!next || distance(h, pane) < distance(h, next)) next = pane
  }
  return next
}

export function call(it, w, h) {
  const { cloak } = it.land.state
  const pane = unlit(it, h)
  const to = (!cloak.steady && it.ember) || pane || last
  if (!cloak.steady && !it.ember) return 'locked'
  it.spark = { x: h.x, y: h.y - 27, at: w.time, to: { x: to.x, y: to.y, of: to.of } }
  w.noise('behind:wings', h.x, h.y - 32, { volume: 0.48 })
}

export function wake(it, w, h) {
  const { cloak } = it.land.state
  if (it.spark && w.time - it.spark.at > 4) it.spark = null
  if (!cloak.lifting) it.asked = false
  if (it.asked || cloak.held < 1.4) return
  it.asked = true
  // If someone in a window has just answered, leave the view to her.
  for (const pane of it.land.state.panes.values()) if (pane.heeds > 0 || pane.leaving !== null) return
  call(it, w, h)
}

export function paintDust(b, { w, land }) {
  const { round, cloak } = land.state
  const spark = round?.spark
  if (!cloak?.on || !spark) return
  const { to, x, y, at } = spark
  const age = w.time - at
  const dx = to.x - x,
    dy = to.y - y - (to.of ? 18 : 6)
  const length = Math.max(1, Math.hypot(dx, dy))
  const lean = Math.min(1, 104 / length)
  const turn = w.reduced ? 1 : Math.min(1, age / 1.9)
  const along = turn * (2 - turn) * lean
  const wing = w.reduced ? 1 : Math.round((1 + Math.sin(age * 16)) * 1.5)
  const px = Math.round(x + along * dx)
  const py = Math.round(
    y + along * dy - (w.reduced ? 0 : Math.sin(turn * Math.PI) * 18 + 2 * Math.sin(4 * age)),
  )
  const dir = dx < 0 ? -1 : 1
  // A pair of spent sparks gives the same bearing when the wings are still.
  for (const step of [9, 15])
    if (length > step + 10) {
      const u = px - Math.round((step * dx) / length),
        v = py - Math.round((step * dy) / length)
      b.d('#65404b', u - 1, v - 1, 3, 3)
      b.d('#ffcc87', u, v, 1, 1)
    }
  b.d('#412844', px - 3, py - 2, 7, 5)
  for (const side of [-1, 1]) b.d('#472c48', px + side * 3 - 2, py - 3 - wing, 5, 5 + wing)
  b.d('#ffbc67', px - 1, py - 1, 3, 3)
  for (const side of [-1, 1]) {
    b.d('#ffcc87', px + side * 3 - 1, py - 1 - wing, 3, 2 + wing)
    b.d('#fff3bb', px + side * 3 - 1, py - 2 - wing, 3, 2)
  }
  b.d('#fff3bb', px + dir, py - 1, 2, 2)
}
