import { floorAt, branches } from '../../../atlas.js'

// The lines rides run along, and what lies above and below them.
const grain = 4

/**
 * A line through some points, with rounded corners, measured in steps of four pixels.
 * `sag` lets it hang through in the middle; a negative one makes it an arch.
 * @param {{ x: number, y: number, bend?: number }[]} points
 */
export function track(points, sag = 0) {
  const raw = [points[0]]
  for (let i = 1; i < points.length - 1; i++) {
    const [a, p, z] = [points[i - 1], points[i], points[i + 1]]
    const before = Math.hypot(a.x - p.x, a.y - p.y)
    const after = Math.hypot(z.x - p.x, z.y - p.y)
    const r = Math.min(p.bend ?? 40, before / 2, after / 2)
    if (r < 2) {
      raw.push(p)
      continue
    }
    const from = { x: p.x + ((a.x - p.x) * r) / before, y: p.y + ((a.y - p.y) * r) / before }
    const to = { x: p.x + ((z.x - p.x) * r) / after, y: p.y + ((z.y - p.y) * r) / after }
    for (let n = 0; n <= 12; n++) {
      const u = n / 12
      const [k, l, m] = [(1 - u) ** 2, 2 * u * (1 - u), u * u]
      raw.push({ x: k * from.x + l * p.x + m * to.x, y: k * from.y + l * p.y + m * to.y })
    }
  }
  if (points.length > 1) raw.push(points.at(-1))
  const even = sag ? hung(raw, sag) : raw

  const xs = [even[0].x]
  const ys = [even[0].y]
  let length = 0
  let rest = 0
  for (let i = 1; i < even.length; i++) {
    const [a, z] = [even[i - 1], even[i]]
    const far = Math.hypot(z.x - a.x, z.y - a.y)
    for (let d = grain - rest; d <= far; d += grain) {
      xs.push(a.x + ((z.x - a.x) * d) / far)
      ys.push(a.y + ((z.y - a.y) * d) / far)
    }
    rest = (rest + far) % grain
    length += far
  }
  if (rest > 0.01) {
    xs.push(even.at(-1).x)
    ys.push(even.at(-1).y)
  }
  const last = xs.length - 1

  /** Where the line is after `s` pixels, and which way it runs there. */
  function at(s) {
    const n = Math.max(0, Math.min(length, s)) / grain
    const i = Math.min(last - 1, Math.floor(n))
    if (i < 0) return { x: xs[0], y: ys[0], tx: 1, ty: 0 }
    const part = i === last - 1 ? Math.max(0.001, length - i * grain) : grain
    const u = Math.min(1, ((n - i) * grain) / part)
    const [a, z] = [Math.max(0, i - 1), Math.min(last, i + 2)]
    const far = Math.hypot(xs[z] - xs[a], ys[z] - ys[a]) || 1
    return {
      x: xs[i] + (xs[i + 1] - xs[i]) * u,
      y: ys[i] + (ys[i + 1] - ys[i]) * u,
      tx: (xs[z] - xs[a]) / far,
      ty: (ys[z] - ys[a]) / far,
    }
  }

  /** How far along the line lies closest to a place. */
  function near(x, y) {
    let best = 0
    let gap = Infinity
    for (let i = 0; i <= last; i++) {
      const far = (xs[i] - x) ** 2 + (ys[i] - y) ** 2
      if (far >= gap) continue
      gap = far
      best = i
    }
    return Math.min(length, best * grain)
  }

  return {
    length,
    at,
    near,
    xs,
    ys,
    left: xs.reduce((a, x) => Math.min(a, x), Infinity),
    right: xs.reduce((a, x) => Math.max(a, x), -Infinity),
    top: ys.reduce((a, y) => Math.min(a, y), Infinity),
    bottom: ys.reduce((a, y) => Math.max(a, y), -Infinity),
  }
}

function hung(points, sag) {
  const flat = track(points)
  return Array.from(flat.xs, (x, i) => {
    const u = i / (flat.xs.length - 1)
    return { x, y: flat.ys[i] + 4 * sag * u * (1 - u) }
  })
}

/** The floor of an old trail under a place in its open space, or null inside the rock. */
export function trailAt(x, y) {
  for (const { name, left, right } of branches) {
    if (x < left || x > right) continue
    const floor = floorAt(x, name)
    if (y <= floor + 1 && y > floor - 130) return { trail: name, floor }
  }
  const floor = floorAt(x, '')
  return y <= floor + 1 ? { trail: '', floor } : null
}

/** Is there open space here, in a land or along an old trail? */
export const openAt = (w, x, y) =>
  w.plane.landAt(x, y) ? !w.plane.filled(x, y, y + 1) : !!trailAt(x, y)

/** The ground below a place, or the roof above it with `way` -1, or null if it is farther than `far`. */
export function surfaceFrom(w, x, y, far, way = 1) {
  x = Math.round(x)
  y = Math.round(y)
  for (let n = 0; n <= far; n += 2) {
    const v = y + n * way
    if (openAt(w, x, way > 0 ? v : v - 1) && !w.plane.boards(x, v)) continue
    for (let k = 2; k >= 0; k--) {
      const near = v - k * way
      if (!openAt(w, x, way > 0 ? near : near - 1)) return near
    }
    return v
  }
  return null
}

/** The painted floor of a land near a height, so nothing hovers over a rolling line. */
export function footAt(w, x, y, far = 14) {
  if (!w.plane.landAt(x, y - 8)) return null
  for (let n = 0; n <= far; n++)
    for (const v of [y + n, y - n]) {
      const carried = w.plane.filled(x, v, v + 1) || w.plane.boards(x, v)
      if (carried && !w.plane.filled(x, v - 1, v)) return v
    }
  return null
}
