import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush, ink } from '../../../art/brush.js'

// The wheel of the filter, let into the wall under the gravel. It has been turning for as long as there has been
// water here, and draws the sea through it, a little at a time.
const R = Math.round
const TAU = 2 * Math.PI
const r = 54
const blades = 5
// Turns in a second: slow enough to be watched.
const pace = 0.09
const frames = 16
const [dark, low, face, light, rim] = ['#101833', '#182646', '#24405a', '#33566a', '#4f7f8c']

/** The wheel at one of its positions; after a fifth of a turn it looks the same again. */
function draw(n) {
  const image = canvas(2 * r + 12, 2 * r + 12)
  const { d, disk } = brush(image.getContext('2d'))
  const c = r + 6
  disk(ink, c, c, r + 5)
  disk(face, c, c, r + 4)
  disk(low, c, c, r)
  disk(dark, c, c, r - 3)
  for (let a = 0; a < 12; a++) {
    const [x, y] = [c + (r + 2) * Math.cos((a * TAU) / 12), c + (r + 2) * Math.sin((a * TAU) / 12)]
    d(rim, x - 1, y - 1, 2, 2)
  }
  const toneAt = (x, y) => {
    const far = Math.hypot(x, y)
    if (far > r - 5 || far < 9) return null
    // Blades that lie back like those of a ship.
    const turn = Math.atan2(y, x) / TAU - n / frames / blades - far * 0.0042
    const u = (((turn * blades) % 1) + 1) % 1
    return u < 0.05 ? rim : u < 0.2 ? light : u < 0.36 ? face : u < 0.46 ? low : null
  }
  // In runs of one tone: a wheel is drawn while she looks on, and by single pixels one would feel it.
  for (let y = -r; y <= r; y++)
    for (let x = -r, from = -r, tone = null; x <= r + 1; x++) {
      const next = x > r ? null : toneAt(x, y)
      if (next === tone) continue
      if (tone) d(tone, c + from, c + y, x - from)
      from = x
      tone = next
    }
  disk(ink, c, c, 11)
  disk(light, c, c, 9)
  disk(face, c + 1, c + 1, 7)
  disk(rim, c - 2, c - 2, 2)
  // The grille before it.
  for (const u of [-36, -18, 0, 18, 36]) {
    const half = R(Math.sqrt(r * r - u * u))
    d(ink, c + u - 1, c - half, 4, 2 * half)
    d(light, c + u, c - half, 1, 2 * half)
  }
  return image
}

const kind = {
  layer: -6,
  start(it) {
    it.images = []
  },
  paint(it, b, w, t) {
    const n = Math.floor(t * pace * blades * frames) % frames
    it.images[n] ??= draw(n)
    const [x, y] = [R(it.x), R(it.y) - r]
    b.ctx.drawImage(it.images[n], x - r - 6, y - r - 6)
    if (w.reduced) return
    // What it has drawn in and does not want: a string of small bubbles.
    for (let i = 0; i < 7; i++) {
      const up = (t * 22 + i * 13) % 91
      const u = 3 * Math.sin(up * 0.12 + i)
      b.ctx.globalAlpha = 0.7 * (1 - up / 91)
      b.d('#b7e3d0', x + 24 + u, y - 10 - up * 0.6, i % 3 ? 2 : 3, i % 3 ? 2 : 3)
    }
    b.ctx.globalAlpha = 1
  },
}

/** Its foot is the lowest point of the wheel. */
export const rotor = (options) => ({ kind, w: 2 * r, h: 2 * r, free: true, ...options })
