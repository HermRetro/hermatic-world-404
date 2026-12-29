import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { plain } from '../../kit/paint/raster.js'
import { discAt, footOf } from './scene.js'
import { mix } from './tones.js'

// The same drawing on the two sides of the lamp. Put a window in
// the same place in both so that a moving light never shears a house.
const small = new WeakMap()
export function reduce(image) {
  if (small.has(image)) return small.get(image)
  const stamp = canvas(Math.ceil(image.width / 3), Math.ceil(image.height / 3))
  const ctx = plain(stamp)
  ctx.drawImage(image, 0, 0, stamp.width, stamp.height)
  small.set(image, stamp)
  return stamp
}

// The sun has its own eyelid. Paint it under the clouds, independent
// of the cached sky so the whole picture needn't change as it blinks.
export function setting(s, hour, air) {
  const { x, y, half } = discAt(hour, air.night)
  if (x + half + 3 < s.left || x - half - 3 > s.right) return
  const { ctx, w } = s
  const { wink = 0 } = w.lands.get('thumbnail').state
  const open = w.reduced ? half : Math.max(2, Math.round(half * (1 - wink)))
  const tint = mix(air.disc, air.sky[0], 0.45)
  const base = Math.round(s.foot + y)
  for (let v = -open; v < open; v += 2) {
    const r = Math.round(Math.sqrt(half * half - (v + 1) ** 2))
    if (!air.night) {
      ctx.fillStyle = tint
      ctx.fillRect(x - r - 3, base + v, 2 * r + 6, 2)
    }
    ctx.fillStyle = air.disc
    ctx.fillRect(x - r, base + v, 2 * r, 2)
  }
}

// Four curls of steam out of the very chimney on the painted hill.
// Each unfolds into a bird in the gap between the house and the mill.
export function kettleFlight({ ctx, t, w, foot, left, right }, hill, air) {
  const at = hill.stands.find((it) => it.what === 'house').x
  const mill = hill.stands.find((it) => it.what === 'mill').x
  if (left > at + 40 || right < mill - 24) return
  const roof = foot + footOf(hill, at, 60) - 69
  const hub = foot + footOf(hill, mill, 50) - 75
  const tone = mix(air.disc, '#ffe5b2', 0.5)
  const shade = mix(air.mid[0], air.cloud[1], 0.5)
  const rect = (color, x, y, width, height) => {
    ctx.fillStyle = color
    ctx.fillRect(Math.round(x), Math.round(y), width, height)
  }
  const phase = w.reduced ? 5.6 : t % 17
  for (let n = 0; n < 4; n++) {
    const age = phase - n * 0.68
    if (age < 0 || age > 10) continue
    const drift = Math.max(0, (age - 1.6) / 8.4)
    const x = at + 22 + (mill - at - 30) * drift
    const y =
      roof + (hub - roof) * drift - 23 * Math.min(age, 1.6) - (42 + n * 4) * Math.sin(drift * Math.PI)
    if (age < 1.6) {
      const side = 2 + Math.round(age * 2)
      rect(mix(tone, air.mist, 0.44), x - side + Math.sin(age * 5) * 2, y - side, side * 2, side)
      rect(tone, x - 2, y - side - 2, side, 2)
      continue
    }
    const wing = Math.round(Math.sin(age * 6 + n) * 3)
    const base = y + (n % 2) * 9
    rect(shade, x - 4, base, 8, 2)
    rect(tone, x - 6, base - 1, 4, 2)
    for (const dir of [-1, 1])
      for (let i = 0; i < 3; i++) {
        rect(i === 0 ? shade : tone, x + dir * (1 + i * 2) - 1, base - 1 + (wing * i) / 2, 3, 2)
      }
  }
}
