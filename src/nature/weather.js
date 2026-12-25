import { forecastAt } from './simulation.js'
import { floorAt } from '../trails/atlas.js'
import { sheltered } from '../trails/cave-mouths.js'
import { noise } from '../lighting/air.js'
import { skyline } from './shelter.js'
import { clamp } from '@hermretro/hermatic-engine/core/math'
const S = Math.sin
// How far above its ground a drop begins.
const reach = 395
const coming = skyline()

// Sample each strip independently. Drops end on the contour they hit, even
// when the player is halfway down a shaft or looking across a region border.
export function weather(batch, scene) {
  const { g, ox, oy, W, H, room, t, reduced, phone, clear = 1, slid = 0 } = scene
  if (room) return
  const local = forecastAt(g.world, ox + W / 2)
  const shade = clear * (0.16 * local.darkness + 0.15 * local.rain + 0.11 * local.gust)
  if (!scene.underground) batch.rect(0, 0, W, H, 0x101937, shade)
  if (!clear) return
  // Where lands are in sight, every column of them says for itself where the sky ends.
  const land = coming(g.wild, scene, t)
  for (let cell = Math.floor((ox - 40) / 64); cell * 64 < ox + W + 40; cell++) {
    const origin = cell * 64
    // The same strip of air where she was moved to a place that looks the same.
    const strip = cell - slid / 64
    // A whole covered strip can be skipped, allowing room for wind drift.
    if (!land && sheltered(origin - 64) && sheltered(origin + 128)) continue
    const c = forecastAt(g.world, origin + 32)
    if (land) {
      overLand(batch, scene, land, c, cell, strip)
      continue
    }
    const ground = floorAt(origin + 32)
    const height = ground - oy
    if (height < -80) continue
    if (c.fog > 0) mist(batch, strip, origin - ox, height, c.fog, t)
    // While one gives way to the other only the stronger is seen.
    const snow = c.snow > c.rain
    if (c.wet || c.cover) {
      for (let j = 0; j < 64; j += 3) {
        const u = origin + j
        if (sheltered(u, u + 2)) continue
        const y = floorAt(u) - oy
        if (c.cover) batch.rect(u - ox, y - 1, 3, 1 + noise(u) * 3, 0xd8e7ff, 0.94 * c.cover)
        else if (noise(u) > 0.56) batch.rect(u - ox, y, 3, 1, 0x86cce6, c.wet * 0.75)
      }
    }
    if (!c.rain && !snow && !c.gust) continue
    const windOnly = !c.rain && !snow
    const density = windOnly ? 6 : (phone ? 30 : 44) * (c.weather === 'storm' ? 1.65 : 1)
    for (let i = 0; i < density; i++) {
      const seed = strip * 71 + i
      const p =
        (noise(seed) + t * (snow ? 0.24 + noise(seed + 66) * 0.12 : 1.52 + noise(seed + 32) * 0.43)) % 1
      const dx = c.wind * (p - 0.5) * 32
      const u = origin + noise(seed + 11) * 64 + dx + (snow ? S(t + seed + p * 5) * 8 : 0)
      // Include the trailing stroke and the width of the ground splash.
      const edge = Math.round(windOnly ? u + p * 79 : u)
      if (sheltered(edge - 3, edge + (windOnly ? 16 : 4))) continue
      const impact = floorAt(u)
      const x = u - ox,
        y = impact - oy - (1 - p) * reach
      const a = clear * (0.23 + 0.49 * noise(seed + 10)) * Math.max(c.rain, c.snow, c.gust)
      if (!windOnly && !snow) {
        if (p > 0.974) {
          batch.rect(x - 3, impact - oy - 1, 4, 1, 0xc3ecf5, a)
          if (u > 173 && u < 330) batch.rect(x - 5, 268 - oy + (i % 30), 11, 1, 0xa0bfea, a)
        } else {
          batch.rect(x, y, 1, 4, 0x8fb2d7, a)
          batch.rect(x + c.wind, y + 4, 1, 3, 0xb8def1, a)
        }
      } else if (snow) batch.rect(x, y, i % 3 ? 1 : 2, i % 3 ? 1 : 2, 0xf4fcff, a)
      else batch.rect(x + p * 79, y, 11 + S(i) * 5, 1, 0xc6e1d3, a * 0.43)
    }
    if (c.rain)
      for (let j = 0; j < 4; j++) {
        const u = origin + j * 17
        if (sheltered(u)) continue
        const x = u - ox,
          y = floorAt(u) - oy
        const p = (t * 1.9 + noise(u)) % 1
        batch.rect(x, y - 64 + 56 * p * p, 1, 3, 0xcde3ff, c.rain * 0.6)
      }
  }
  if (!reduced && !scene.underground && local.flash)
    batch.rect(0, 0, W, H, 0xc5cbff, clamp(local.flash * 0.105, 0, 0.11))
}

function mist(batch, strip, x, height, fog, t) {
  for (let i = 0; i < 3; i++)
    batch.glow(
      x + S(t * 0.22 + i + strip) * 37,
      height - 18 - i * 31 + S(t * 0.48 + strip) * 7,
      118,
      18 + i * 7,
      0xa8c3e2,
      fog * (0.28 - i * 0.04),
    )
}

// The same weather over a strip of the lands. Their ground may lie far below what she sees, so every
// drop has others above it, all the way up.
function overLand(batch, { ox, oy, W, H, t, phone }, land, c, cell, strip) {
  const origin = cell * 64
  const middle = land(origin + 32)
  if (c.fog > 0 && middle && middle.y - oy < H + 90 && middle.y > oy - 80)
    mist(batch, strip, origin - ox, middle.y - oy, c.fog, t)
  if (c.wet || c.cover)
    for (let u = origin; u < origin + 64; u += 3) {
      const place = land(u)
      if (!place || place.wet || place.y < oy || place.y > oy + H) continue
      if (c.cover) batch.rect(u - ox, place.y - oy - 1, 3, 1 + noise(u) * 3, 0xd8e7ff, 0.94 * c.cover)
      else if (noise(u) > 0.56) batch.rect(u - ox, place.y - oy, 3, 1, 0x86cce6, c.wet * 0.75)
    }
  const snow = c.snow > c.rain
  if (!c.rain && !snow && !c.gust) return
  const windOnly = !c.rain && !snow
  const density = windOnly ? 6 : (phone ? 30 : 44) * (c.weather === 'storm' ? 1.65 : 1)
  for (let i = 0; i < density; i++) {
    const seed = strip * 71 + i
    const speed = snow ? 0.24 + noise(seed + 66) * 0.12 : 1.52 + noise(seed + 32) * 0.43
    const p = (noise(seed) + t * speed) % 1
    const u =
      origin +
      noise(seed + 11) * 64 +
      c.wind * (p - 0.5) * 32 +
      (snow ? S(t + seed + p * 5) * 8 : 0) +
      (windOnly ? p * 79 : 0)
    const x = u - ox
    if (x < -16 || x > W) continue
    const place = land(u)
    if (!place) continue
    let y = place.y - oy - (1 - p) * reach
    const ground = y < H
    if (!ground) y -= reach * Math.ceil((y - H + 1) / reach)
    if (y < -8) continue
    const a = (0.23 + 0.49 * noise(seed + 10)) * Math.max(c.rain, c.snow, c.gust)
    const drop = !windOnly && !snow
    if (drop && ground && p > 0.974) batch.rect(x - 3, place.y - oy - 1, 4, 1, 0xc3ecf5, a)
    else if (drop) {
      batch.rect(x, y, 1, 4, 0x8fb2d7, a)
      batch.rect(x + c.wind, y + 4, 1, 3, 0xb8def1, a)
    } else if (snow) batch.rect(x, y, i % 3 ? 1 : 2, i % 3 ? 1 : 2, 0xf4fcff, a)
    else batch.rect(x, y, 11 + S(i) * 5, 1, 0xc6e1d3, a * 0.43)
  }
}
