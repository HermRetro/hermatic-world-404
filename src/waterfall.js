import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { sampleFooting, trimFooting } from '@hermretro/hermatic-engine/art'
import { floorAt } from './atlas.js'
import { brush, ink, plum } from './brush.js'

const cliffs = new WeakMap()
const lip = 220
const radius = 58

// The cleft, moss and ledges are static. Only the water needs to move.
export function buildCliff(site) {
  const ground = (x) => floorAt(site.x + x, site.trail) - site.y
  const profile = sampleFooting(-radius, radius, ground)
  const top = Math.min(-lip - 36, profile.top)
  const image = canvas(radius * 2 + 1, profile.bottom - top + 1)
  const ctx = image.getContext('2d')
  ctx.save()
  ctx.translate(radius, -top)
  const { d, hanging, rock, tuft } = brush(ctx, site.x + 5000)
  for (let x = -radius; x <= radius; x++) {
    const distance = Math.abs(x)
    const crest = -lip - Math.round(25 * Math.sqrt(Math.max(0, 1 - (x / 42) ** 2)))
    const edge = Math.max(0, distance - 36)
    const y = crest + Math.round(edge * (x < 0 ? 8 : 7) + 2 * Math.sin(0.53 * x))
    const shade = distance < 21 ? '#101b35' : x < 0 ? '#242848' : '#181e39'
    d(shade, x, y, 1, ground(x) - y)
    if (edge === 0) {
      d(plum, x, y, 1, 6)
      d('#637779', x, y, 1, 3)
      if (x % 5) d('#87aaa0', x, y)
    }
  }
  // Uneven shelves around the spring. Each larger slab overlaps the one below.
  const shelves = [
    [-31, -166, 11, 57],
    [-41, -125, 12, 53],
    [-30, -88, 11, 68],
    [-46, -44, 12, 91],
    [-36, 0, 19, 74],
    [30, -178, 12, 46],
    [36, -136, 10, 65],
    [45, -84, 11, 52],
    [29, -66, 11, 85],
    [40, 0, 17, 98],
  ]
  for (const [x, y, w, h] of shelves) {
    const base = y || ground(x)
    rock(x, base, w, h)
    const crown = base - h
    d('#416460', x - 6, crown, 12, 3)
    d('#71917c', x - 5, crown, 8)
    tuft(x, crown, 4)
    if (h > 54) hanging(x - 3, crown + 2, Math.round(h / 3))
  }
  d(ink, -22, -lip - 4, 44, 8)
  d('#427987', -20, -lip - 2, 40, 3)
  trimFooting(ctx, profile, profile.bottom + 1)
  ctx.restore()
  const depths = Array.from({ length: 20 }, (_, i) => lip + ground(i * 2 - 20))
  return { image, top, depths }
}

export function waterfall(ctx, d, site, x, y, t, near) {
  let cliff = cliffs.get(site)
  if (!cliff) {
    cliff = buildCliff(site)
    cliffs.set(site, cliff)
  }
  ctx.drawImage(cliff.image, x - radius, y + cliff.top)
  d('#26213d', x - 15, y - 32, 31, 32)
  d('#494667', x - 12, y - 36, 25, 34)
  d('#101832', x - 9, y - 29, 19, 29)
  d('#101832', x - 6, y - 32, 13, 4)
  ctx.globalAlpha = near ? 0.32 : 0.84
  for (let i = 0; i < cliff.depths.length; i++) {
    const j = i * 2 - 20
    const depth = cliff.depths[i]
    const pool = y - lip + depth
    d(j % 6 ? '#36899e' : '#78d9e3', x + j, y - lip, 2, depth)
    for (let k = 0; k < 4; k++) {
      const fall = (t * 73 + j * 137 + k * 61 + 4096) % depth
      d('#c4fff3', x + j, y - lip + fall, 1, Math.min(8, depth - fall))
    }
    d('#b6f3ee', x + j, pool - 1 - Math.abs(Math.sin(t * 5 + j)) * 5, 3, 4)
  }
  ctx.globalAlpha = 1
  d('#ffe4a0', x - 1, y - 22, 3, 7)
  d('#ffe4a0', x - 3, y - 20, 7, 2)
}
