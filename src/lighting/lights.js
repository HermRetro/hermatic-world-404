import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { clamp } from '@hermretro/hermatic-engine/core/math'
import { warm, cool, moon } from '@hermretro/hermatic-engine/rendering/batch'

const collectors = new WeakMap()
// Collect at the original draw sites, after camera translation. Cached art,
// editor thumbnails and hidden rooms do not register permanent light sources.
export function beginLights(ctx, lights) {
  lights.length = 0
  collectors.set(ctx, lights)
}
/** What has shone so far in this frame, for a painter who needs the dark parts. */
export const shining = (ctx) => collectors.get(ctx) ?? []
/** Puts out what has shone so far wherever something is painted over it: `hidden(x, y)` in the picture. */
export function cover(ctx, hidden) {
  const lights = shining(ctx)
  const left = lights.filter((light) => !hidden(light.x, light.y))
  lights.splice(0, lights.length, ...left)
}
/** Lets something shine. `color` is a number, `0xff9a51`, or written as in a drawing, `'#ff9a51'`. */
export function emit(ctx, x, y, radius, color = warm, power = 1) {
  const lights = collectors.get(ctx)
  if (!lights) return
  const { a = 1, d = 1, e, f } = ctx.getTransform()
  x = Math.round(x * a + e)
  y = Math.round(y * d + f)
  if (
    x + radius < 0 ||
    x - radius > ctx.canvas.width ||
    y + radius < 0 ||
    y - radius > ctx.canvas.height
  )
    return
  if (typeof color === 'string') color = Number('0x' + color.slice(1))
  lights.push({ x, y, radius, color, power })
}

export function illuminate(batch, lights, scene) {
  const { t, night, hero } = scene
  let key,
    peak = 0
  const middle = hero && hero.y - (scene.turned ? -19 : 19)
  for (const lamp of lights) {
    const { x, y, radius, color, power } = lamp
    const phase = lamp.x + scene.ox - (scene.slid ?? 0)
    const pulse =
      1 + (color === warm ? 0.06 : 0.035) * Math.sin(t * 4 + phase) + 0.025 * Math.sin(t * 8 + phase)
    const amount = power * pulse * (night ? 1.18 : 1)
    const r = radius * pulse
    batch.glow(x, y, r, r, color, 0.24 * amount)
    batch.glow(x, y, r * 0.44, r * 0.44, color, 0.14 * amount)
    if (!hero) continue
    const dx = hero.x - x,
      dy = middle - y
    const energy = (1 - Math.hypot(dx, dy) / (radius * 1.75)) * amount
    if (energy > peak) {
      key = lamp
      peak = energy
    }
  }
  if (hero && scene.underground) {
    batch.glow(hero.x, middle, 48, 44, night ? moon : cool, 0.075)
  }
  return { key, peak }
}

export function shadows() {
  const mask = canvas(104, 104),
    ink = mask.getContext('2d')
  let last
  return (ctx, scene, avatar, image, key, peak) => {
    const { hero, g } = scene
    const h = g.hero
    if (!hero || h.climbing || h.swimming || h.hold || (h.gliding && g.away)) return
    // Out of sight in a tube or in the earth she throws none.
    if (h.ride?.hidden) return
    const free = g.wild && !g.room && !g.away
    const height = h.ground ? 0 : free ? g.wild.drop(h) : h.lastFloor - h.y
    if (height < 0 || height > 64) return
    const { x, y } = hero
    // Where the world has turned over, all of it lies on the roof.
    const s = h.turned ? -1 : 1
    const w = clamp((h.low ? 15 : 10) - height * 0.12, 3, 15)
    ctx.save()
    ctx.fillStyle = '#090e24'
    ctx.globalAlpha = 0.6 - height * 0.006
    ctx.fillRect(x - Math.round(w), y + s * Math.round(height) - (s < 0 ? 2 : 0), 2 * Math.round(w), 2)
    if (image && h.ground) {
      if (last !== image) {
        ink.clearRect(0, 0, 104, 104)
        ink.drawImage(avatar, 0, 0)
        ink.globalCompositeOperation = 'source-in'
        ink.fillStyle = '#090d21'
        ink.fillRect(0, 0, 104, 104)
        ink.globalCompositeOperation = 'source-over'
        last = image
      }
      // Project the actual animation frame away from the strongest nearby
      // source. Each row is snapped independently to avoid a filtered shear.
      const sun = scene.room ? -0.43 : g.world.zones[g.region].shadow
      const slope = key ? sun + (clamp((x - key.x) / 42, -1, 1) - sun) * Math.min(peak * 1.6, 1) : sun
      ctx.imageSmoothingEnabled = false
      ctx.globalAlpha = 0.22 + Math.min(0.2, peak * 0.22)
      ctx.translate(x, y + s)
      ctx.scale(-h.dir, s)
      for (let row = 0; row < 8; row++) {
        const shift = Math.round(-h.dir * slope * row * 3)
        ctx.drawImage(mask, 0, 83 - row * 10, 104, 10, shift - 15, row, 30, 1)
      }
    }
    ctx.restore()
  }
}
