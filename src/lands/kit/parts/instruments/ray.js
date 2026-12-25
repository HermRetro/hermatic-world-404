import { size } from '../../tiles.js'

// Where a beam goes and what is in its way. Straight lines only; nothing here draws anything.
const names = { right: 0, down: 90, left: 180, up: 270 }

/** A direction by name, in degrees (0 to the right, 90 down), or as `[dx, dy]`. */
export function headingOf(aim) {
  const degrees = degreesOf(aim)
  const a = (degrees * Math.PI) / 180
  // Level and upright beams are exactly that.
  const tidy = (n) => (Math.abs(n) < 1e-9 ? 0 : n)
  return { degrees, dx: tidy(Math.cos(a)), dy: tidy(Math.sin(a)) }
}
export function degreesOf(aim) {
  if (typeof aim === 'string') return names[aim]
  if (Array.isArray(aim)) return (Math.atan2(aim[1], aim[0]) * 180) / Math.PI
  return aim
}

/** Whether a place lies in what a beam lights right now. */
export function holds(it, x, y) {
  const { dx, dy } = it.heading
  const [u, v] = [x - it.from.x, y - it.from.y]
  const along = u * dx + v * dy
  return along >= 0 && along <= it.run && Math.abs(v * dx - u * dy) <= it.wide / 2
}

// Where the line enters a box, or Infinity.
function entry({ from, heading }, left, top, right, bottom) {
  let near = 0
  let far = Infinity
  for (const [at, d, low, high] of [
    [from.x, heading.dx, left, right],
    [from.y, heading.dy, top, bottom],
  ]) {
    if (!d) {
      if (at <= low || at >= high) return Infinity
      continue
    }
    const [a, b] = [(low - at) / d, (high - at) / d]
    near = Math.max(near, Math.min(a, b))
    far = Math.min(far, Math.max(a, b))
  }
  return near < far ? near : Infinity
}

// Everything in the lands near its way, also what sleeps because she is far off.
function* along(w, it, most) {
  const { dx, dy } = it.heading
  const side = it.wide / 2
  const [x, y] = [it.from.x + dx * most, it.from.y + dy * most]
  const [left, right] = [Math.min(it.from.x, x) - side, Math.max(it.from.x, x) + side]
  const [top, bottom] = [Math.min(it.from.y, y) - side, Math.max(it.from.y, y) + side]
  for (const land of w.lands.values())
    for (const other of land.things) {
      if (other.gone || other === it || other === it.of || other === it.of?.host || other === w.carried)
        continue
      if (other.era === 'then') continue
      if (other.x + other.w / 2 < left || other.x - other.w / 2 > right) continue
      if (other.y < top || other.y - other.h > bottom) continue
      yield other
    }
}

/**
 * How far it reaches: until its middle meets rock or something solid. `end` is 'rock' or 'thing', or
 * null when it is lost in the distance.
 */
export function trace(w, it) {
  const most = it.long * size
  const { x, y } = it.from
  const { dx, dy } = it.heading
  const rock = it.rock
    ? (s) => it.rock(Math.round(x + dx * s), Math.round(y + dy * s), w)
    : (s) => {
        const v = Math.round(y + dy * s)
        return w.plane.filled(Math.round(x + dx * s), v, v + 1)
      }
  let reach = most
  let end = null
  for (let s = 4; s < most; s += 4) {
    if (!rock(s)) continue
    reach = s - 3
    while (reach < s && !rock(reach)) reach++
    end = 'rock'
    break
  }
  if (it.stops === 'rock') return { reach, end }
  // A thing in its way has to cover a good part of it, not all.
  const slack = Math.min(8, it.wide / 4)
  for (const other of along(w, it, reach)) {
    for (const box of [other.kind.box?.(other, w) ?? []].flat()) {
      if (box.ledge) continue
      const s = entry(
        it,
        box.left - slack * Math.abs(dy),
        box.top - slack * Math.abs(dx),
        box.right + slack * Math.abs(dy),
        box.bottom + slack * Math.abs(dx),
      )
      if (s >= reach || s <= 0) continue
      reach = s
      end = 'thing'
    }
  }
  return { reach, end }
}

/** What in it can answer. */
export function* struck(w, it) {
  const { dx, dy } = it.heading
  // A little beyond its end stands what it was stopped by.
  const far = it.run + 4
  for (const other of along(w, it, far)) {
    if (!other.kind.hear) continue
    const [u, v] = [other.x - it.from.x, other.y - other.h / 2 - it.from.y]
    const [wide, high] = [other.w / 2, other.h / 2]
    const ahead = u * dx + v * dy
    const aside = Math.abs(v * dx - u * dy)
    if (aside > it.wide / 2 + wide * Math.abs(dy) + high * Math.abs(dx)) continue
    const deep = wide * Math.abs(dx) + high * Math.abs(dy)
    if (ahead + deep >= 0 && ahead - deep <= far) yield other
  }
}
