import { brush } from '../../../art/brush.js'
import { nightOf } from './evening.js'

// What could five lamps have to do with a puddle? Something small and
// kite-shaped picks up the light. The next four follow the first out to
// sea. They dive at the same spacing as the lights on the great back.
const R = Math.round
const S = Math.sin
const count = 5

export function soundings(it, w) {
  it.land.state.sounded = w.time
}

function skate(b, x, y, n, time, dark) {
  const { d, line } = b
  const wing = R(4 * S(time * 2.4 - n * 0.6))
  const dye = dark ? '#898fb5' : '#b092aa'
  const silk = dark ? '#d7d1eb' : '#ebc7c9'
  const long = 10 + (n % 3) * 3
  // The tail is a single fine pencil line with a knot at the end.
  line(dye, x - 4, y + 1, x - long, y + wing)
  line(dye, x - long, y + wing, x - long - 9, y - 1 + wing)
  d(silk, x - long - 10, y - 2 + wing, 2, 2)
  for (let j = -long; j <= long; j++) {
    const u = j / long
    const top = R((wing - 1) * (1 - u * u) - 2 * Math.cos(u * 5.3))
    const deep = Math.ceil(4 * (1 - Math.abs(u)))
    d(dye, x + j, y + top, 1, 1 + deep)
    if (deep > 1) d(silk, x + j, y + top + deep)
  }
  d('#fff3bb', x + 6, y + 1, 2, 1)
}

/** A distant reflection on the sky. A gap in the old road is exactly
 * over each light. The little ones dive into it, out of sight. */
export function shoal(ctx, { ox, oy, W, H, land, w }) {
  const age = w.time - (land.state.sounded ?? -90)
  if (age < 0 || age > 11 || w.on(land, 'free')) return
  const cx = ox + W / 2
  const cy = oy + H / 2
  const x = R(cx + (land.left + 184 * 16 + 8 - cx) * 0.34)
  const y = R(cy + (land.top + 43 * 16 - cy) * 0.37)
  if (x + 120 < ox || x - 360 > ox + W || y - 80 > oy + H || y + 80 < oy) return
  const b = brush(ctx)
  const dark = nightOf(land) > 0.5
  const { d } = b
  const fade = Math.min(1, age, (11 - age) / 2)
  const t = w.reduced ? 4 : age
  ctx.save()
  ctx.globalAlpha *= fade * 0.84
  // A single belly, just visible through the haze under the lights.
  const swell = R(1.5 * S(t * 0.7))
  for (let j = -79; j < 80; j++) {
    const bow = 1 - (j / 80) ** 2
    const rim = R(4 * (1 - bow))
    const deep = R(14 * bow)
    if (!deep) continue
    d(dark ? '#59618e' : '#e5c0c3', x + j, y + 6 + swell + rim, 1, deep)
    if (j % 9 !== 0) d(dark ? '#838db2' : '#fbebdc', x + j, y + 6 + swell + rim)
  }
  for (let n = 0; n < count; n++) {
    const u = Math.min(1, Math.max(0, (t - n * 0.48) / 6))
    const lamp = x + (n - 2) * 22
    const height = y + swell + Math.abs(n - 2)
    d(dark ? '#676e99' : '#c3a1b4', lamp - 1, height, 3, 7)
    d('#fff3bb', lamp - 2, height - 3, 5, 5)
    if (u < 1) {
      const v = u * Math.PI
      const px = lamp - R(178 * (1 - u) ** 2 + 30 * (1-u))
      const py = height - R(33 * S(v) + (1-u) * (n * 17 - 22))
      skate(b, px, py, n, t, dark)
    } else {
      const ripple = (t - n * 0.48 - 6) / 3
      if (ripple >= 1) continue
      const half = R(9 * Math.sqrt(ripple)) + 2
      d('#fff3bb', lamp - half, height + R(9 * ripple), half * 2, 1)
    }
  }
  ctx.restore()
}
