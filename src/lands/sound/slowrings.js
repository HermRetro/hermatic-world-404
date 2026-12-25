import { ink } from '../../art/brush.js'
import { radiusOf, wetRadiusOf } from '../kit/world/waves.js'
import { colorOf } from '../kit/tunes.js'

// The rings of a land where sound is slow: a line of short dashes that grows as
// fast as the sound goes. Open squares only, since inside rock nothing is seen.
//
// A land dresses them with `look.wave = (call, w) => ({ color, thin })` in its look.
// `thin` draws one pixel without a dark edge, as steps do by themselves.
const amber = '#ffcc87'
const dust = '#605878'
const apart = 12
// How often a ring stands still where nothing should move, in seconds.
const pace = 0.25

function dressOf(call, w) {
  const { name, wave } = call
  const own = wave.land.look?.wave?.(call, w) ?? {}
  const step = name === 'step' || name === 'land'
  const usual = step ? dust : name.startsWith('tune:') ? colorOf(name) : amber
  return { color: usual, thin: step, ...own }
}

// So many dashes that they never crowd. It doubles while the ring grows, and no dash ever slides sideways.
function countAt(radius) {
  let count = 8
  while ((2 * Math.PI * radius) / (count * 2) >= apart) count *= 2
  return count
}

// Draws one circle of dashes where `shows(x, y)` lets it.
function circle(b, { x, y }, radius, view, { color, thin }, shows) {
  const { ox, oy, W, H } = view
  // Nothing of it is in the picture, or the picture lies wholly inside it.
  const dx = Math.max(ox - x, 0, x - ox - W)
  const dy = Math.max(oy - y, 0, y - oy - H)
  const fx = Math.max(Math.abs(ox - x), Math.abs(ox + W - x))
  const fy = Math.max(Math.abs(oy - y), Math.abs(oy + H - y))
  if (dx * dx + dy * dy > radius * radius || fx * fx + fy * fy < radius * radius) return
  const count = countAt(radius)
  for (let i = 0; i < count; i++) {
    const a = ((i + 0.5) / count) * 2 * Math.PI
    const [c, s] = [Math.cos(a), Math.sin(a)]
    const u = x + radius * c
    const v = y + radius * s
    if (u < ox - 4 || u > ox + W + 4 || v < oy - 4 || v > oy + H + 4 || !shows(u, v)) continue
    // A dash lies along the ring, six pixels of it.
    const ends = [-2, 0, 2].map((n) => [u - s * n, v + c * n])
    if (!thin) for (const [p, q] of ends) b.d(ink, p - 1, q - 1, 4, 4)
    for (const [p, q] of ends) b.d(color, p, q, thin ? 1 : 2, thin ? 1 : 2)
  }
}

export function slowRings(b, w, view) {
  if (!w.waves.length) return
  const { ctx } = b
  const { plane } = w
  for (const call of w.waves) {
    const { wave, range, at } = call
    const dress = dressOf(call, w)
    const inside = (x, y) => plane.landAt(x, y) === wave.land && !plane.filled(Math.round(x), y, y + 1)
    const wet = (x, y) => w.levelAt(Math.round(x), Math.round(y)) !== null
    const draw = (radius, faint = 1) => {
      if (radius < 2 || radius > range) return
      ctx.globalAlpha = faint * Math.min(1, ((range - radius) / range) * 4 + 0.15)
      circle(b, call, radius, view, dress, (x, y) => inside(x, y) && !(wave.wet && wet(x, y)))
    }
    const swim = (radius, faint = 1) => {
      if (!wave.wet || radius > range) return
      ctx.globalAlpha = faint
      circle(b, call, radius, view, dress, (x, y) => inside(x, y) && wet(x, y))
    }
    if (!w.reduced) {
      draw(radiusOf(w, call))
      swim(wetRadiusOf(w, call))
      continue
    }
    // Reduced motion: still circles, the last three of them, older ones paler.
    const steps = Math.floor((w.time - at) / pace)
    for (const [i, faint] of [1, 0.55, 0.3].entries()) {
      draw((steps - i) * pace * wave.law.speed, faint)
      swim((steps - i) * pace * (wave.law.wet ?? wave.law.speed), faint)
    }
  }
  ctx.globalAlpha = 1
}
