import { sense } from '../sense.js'
import { mouthX, mouthY } from './plugs.js'

// The lip of a wall, a shut door and a load she cannot see past all stop the thread.
// Boards are open between the slats. Leave the face of the receiver itself out of the test.
export function clearTo(w, from, to, receiver = null) {
  const n = Math.max(1, Math.ceil(Math.hypot(to.x - from.x, to.y - from.y)))
  for (let j = 1; j < n; j++) {
    const x = Math.round(from.x + ((to.x - from.x) * j) / n)
    const y = Math.round(from.y + ((to.y - from.y) * j) / n)
    const solid = w.plane.filled(x, y, y + 1, w.hero.old)
    if (
      solid ||
      w.boxes.some(
        (b) =>
          !b.ledge &&
          b.thing !== receiver &&
          b.thing !== receiver?.host &&
          b.thing !== w.carried &&
          (!b.era || (b.era === 'then') === !!w.hero.old) &&
          x >= b.left &&
          x < b.right &&
          y >= b.top &&
          y < b.bottom,
      )
    )
      return { x, y }
  }
  return null
}

export const fromHand = (h) => ({ x: h.x, y: h.y - sense(h) * (h.low ? 10 : 19) })

export function aimAt(it, tool, w) {
  if (it.kind.toolPoint) return it.kind.toolPoint(it, w, tool)
  if (tool === 'cable' && it.mouth) return { x: mouthX(it), y: mouthY(it) }
  return { x: it.x, y: it.y - Math.min(32, it.h / 2) }
}

// Only things that can take a blow or a pull opt in. This never casts the ordinary
// Use action at a door, takes a letter, hands over a load or mounts a ride by mistake.
export const responds = (it, tool) => it.touchedBy?.[tool] ?? it.kind.touchedBy?.[tool]

export function ready(w, it, tool) {
  const action = responds(it, tool)
  if (!action || it.gone || !w.here(it) || w.covered(it) || it === w.carried) return false
  if (it.kind.acceptsTool && !it.kind.acceptsTool(it, w, tool)) return false
  if (action !== true) return true
  if (!it.kind.use) return false
  if (w.carried && it.kind.both) return false
  if (tool === 'cable' && it.mouth) {
    const offer = w.gear.tools.cable.offer(it, w.hero)
    // A sealed jar may still take a press, a lamp may have no plug at all.
    return !!offer && it.kind.prompt?.(it, w) === offer
  }
  return !it.kind.prompt || !!it.kind.prompt(it, w)
}

export function strike(w, it, tool, input = {}) {
  if (!ready(w, it, tool)) return 'locked'
  const act = responds(it, tool)
  const answer = act === true ? it.kind.use : act
  return answer(it, w, w.hero, tool, input) ?? 'operate'
}

const distances = {
  bobbin: 112,
  cable: 140,
  fork: 132,
  key: 48,
  lens: 108,
  ink: 64,
  flag: 156,
  umbrella: 92,
}

// A nearest hit inside a narrow cone. Up and Down aim on the diagonal. A socket directly
// overhead can still be reached with Up. She can work a mechanism at her feet facing either way.
export function aim(w, h, input, tool) {
  const reach = distances[tool]
  const from = fromHand(h)
  const up = (Number(!!input.down) - Number(!!input.up)) * sense(h)
  const length = reach / (up ? Math.SQRT2 : 1)
  const to = { x: from.x + h.dir * length, y: from.y + up * length }
  let best = Infinity
  let hit = null
  for (const it of w.awake) {
    if (!responds(it, tool)) continue
    const at = aimAt(it, tool, w)
    if (!at) continue
    const dx = (at.x - from.x) * h.dir
    const dy = at.y - from.y
    const distance = Math.hypot(dx, dy)
    if (distance > reach) continue
    // The spring turns in the slot she's already touching, even
    // when her step carried her just past its handle.
    if (dx < -10 && !(tool === 'key' && it.kind.winds && !up && dx >= -16 && w.target(h)?.it === it))
      continue
    const high = up && dy * up > 0 && Math.abs(dx) < 16
    const offset = high ? Math.abs(dx) : Math.abs(dy - up * dx) / (up ? Math.SQRT2 : 1)
    if (offset > 22 + distance * 0.28) continue
    // A short stop on a fitting can leave her centre a few pixels past it.
    // Favour the one she stands over before applying the facing penalty.
    const under = Math.abs(dx) <= Math.min(10, it.w / 2 + 3)
    const cost = distance + offset * 1.8 + (under ? -14 : dx < -3 ? 14 : 0)
    if (cost >= best || !ready(w, it, tool) || clearTo(w, from, at, it)) continue
    hit = { ...at, it }
    best = cost
  }
  return hit ?? { ...(clearTo(w, from, to) ?? to), it: null }
}
