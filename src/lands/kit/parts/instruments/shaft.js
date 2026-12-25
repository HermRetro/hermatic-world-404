import { warm, gold } from '@hermretro/hermatic-engine/rendering/batch'
import { emit } from '../../../../lighting/lights.js'

// How a beam looks: a pale wedge in whole pixels that opens to its full width, dust drifting in it,
// and a bright rim where it meets something.
const R = Math.round
const mouth = 8
const tones = {
  lamp: { body: '#ffdf85', rim: '#fff3bb', glow: warm },
  evening: { body: '#ffcc87', rim: '#fff3bb', glow: gold },
}

const half = (it, along) => Math.min(it.wide / 2, mouth + along)

/**
 * The lines that fill it between two distances: level strips for a flat beam, upright ones for a
 * steep one, as long as they can be.
 */
function strips(it, from, to, part, put) {
  const { dx, dy } = it.heading
  const steep = Math.abs(dy) > Math.abs(dx)
  const [d, slope] = steep ? [dy, dx / dy] : [dx, dy / dx]
  const [main, side] = steep ? [it.from.y, it.from.x] : [it.from.x, it.from.y]
  const [a, z] = [R(main + d * from), R(main + d * to)].sort((m, n) => m - n)
  let first = a
  let last = null
  const draw = (until) => {
    if (!last || until <= first) return
    if (steep) put(last[0], first, last[1] - last[0], until - first)
    else put(first, last[0], until - first, last[1] - last[0])
  }
  for (let m = a; m < z; m++) {
    const along = (m + 0.5 - main) / d
    const wide = half(it, along) * part * (slope ? 1 / Math.abs(d) : 1)
    const middle = side + (m + 0.5 - main) * slope
    const [low, high] = [R(middle - wide), R(middle + wide)]
    if (last && low === last[0] && high === last[1]) continue
    draw(m)
    first = m
    last = [low, high]
  }
  draw(z)
}

// Only what the picture shows. A long beam may be ten screens long.
function inPicture(ctx, it) {
  const { e, f } = ctx.getTransform()
  const { width, height } = ctx.canvas
  let [near, far] = [0, it.run]
  for (const [at, d, low, high] of [
    [it.from.x, it.heading.dx, -e, width - e],
    [it.from.y, it.heading.dy, -f, height - f],
  ]) {
    if (Math.abs(d) < 0.02) continue
    const [a, b] = [(low - at) / d, (high - at) / d]
    near = Math.max(near, Math.min(a, b) - it.wide)
    far = Math.min(far, Math.max(a, b) + it.wide)
  }
  return near < far ? [near, far] : null
}

export function drawBeam(b, it, w, t) {
  const seen = inPicture(b.ctx, it)
  if (!seen) return
  const { ctx } = b
  const [near, far] = seen
  const { body, rim } = tones[it.tone]
  const put = (x, y, wide, high) => ctx.fillRect(x, y, wide, high)
  ctx.save()
  ctx.fillStyle = body
  ctx.globalAlpha = 0.15 * it.level
  strips(it, near, far, 1, put)
  ctx.globalAlpha = 0.13 * it.level
  strips(it, near, far, 0.56, put)
  dust(b, it, near, far, w, t, rim)
  if (it.end && it.run >= it.reach) ending(b, it, rim)
  ctx.restore()
  glow(ctx, it, near, far)
}

function dust(b, it, near, far, w, t, rim) {
  const { dx, dy } = it.heading
  b.ctx.globalAlpha = 0.6 * it.level
  const gap = 26
  for (let n = Math.ceil(near / gap); n * gap < far; n++) {
    // The same grain always drifts in the same place.
    const luck = ((n * 7919) % 97) / 97
    const drift = w.reduced ? 0 : Math.sin(t * 0.5 + n * 2.1) * 5
    const along = Math.min(it.run, n * gap + luck * 18)
    const aside = (luck * 2 - 1) * half(it, along) * 0.8 + drift * 0.4
    const x = it.from.x + dx * along - dy * aside
    const y = it.from.y + dy * along + dx * aside + drift
    b.d(rim, R(x), R(y), 1, 1)
  }
}

function ending(b, it, rim) {
  const { dx, dy } = it.heading
  const side = half(it, it.run)
  b.ctx.globalAlpha = 0.75 * it.level
  const steep = Math.abs(dy) > Math.abs(dx)
  const x = R(it.from.x + dx * it.run)
  const y = R(it.from.y + dy * it.run)
  for (let u = -R(side) + 2; u < side - 2; u += 5) {
    if (steep) b.d(rim, x + u, y - (dy > 0 ? 1 : 0), 4, 1)
    else b.d(rim, x - (dx > 0 ? 1 : 0), y + u, 1, 4)
  }
}

// The light it gives, also in the dark. Many weak ones close together, or it would look like beads.
function glow(ctx, it, near, far) {
  const { dx, dy } = it.heading
  const step = Math.max(12, it.wide / 4)
  for (let s = Math.max(0, Math.floor(near / step)) * step; s < far + step; s += step) {
    const along = Math.min(s, it.run)
    const radius = half(it, along) * 1.1 + 12
    const [x, y] = [it.from.x + dx * along, it.from.y + dy * along]
    emit(ctx, x, y, radius, tones[it.tone].glow, 0.2 * it.level)
  }
}
