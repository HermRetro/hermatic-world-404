import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../../art/brush.js'
import { mod } from '../numbers.js'
import { speck } from '../paint/raster.js'
import { size } from '../tiles.js'

// Fog is a sheet of flat wisps over the picture, with holes in it: a wide one round her, one round every
// lamp, and all that lies above its surface. Every hole is made once and only moved after that.
const [wide, tall] = [384, 192]
const R = Math.round
const S = Math.sin
const rings = 5

/** One tile of wisps, long flat lenses that lie over one another. It ends where it begins. */
function wisps(color, seed, many) {
  const image = canvas(wide, tall)
  const { d } = brush(image.getContext('2d'))
  for (let n = 0; n < many; n++) {
    const chance = (salt) => speck(n, seed, salt)
    const long = 40 + R(chance(1) * 90)
    const high = 2 + R(chance(2) * 5)
    const x = R(chance(3) * wide)
    const y = R(chance(4) * tall)
    for (let row = -high; row <= high; row++) {
      const part = 1 - Math.abs(row) / (high + 1)
      const half = R((long / 2) * Math.sqrt(part) + speck(n, row, 5) * 9)
      const shift = R(speck(n, row, 6) * 8)
      for (const dx of [-wide, 0, wide])
        for (const dy of [-tall, 0, tall]) d(color, x + dx - half + shift, y + dy + row, 2 * half, 1)
    }
  }
  return image
}

/** A hole with an edge in steps, every step a wandering line. */
function opening(clear, full) {
  const image = canvas(2 * full + 24, 2 * full + 24)
  const ctx = image.getContext('2d')
  const m = image.width / 2
  for (let n = 0; n < rings; n++) {
    const radius = full - ((full - clear) * n) / Math.max(1, rings - 1)
    // Each ring takes its share of what the rings outside it have left.
    ctx.globalAlpha = 1 / (rings - n)
    for (let y = -R(radius); y < radius; y += 2) {
      const half = Math.sqrt(Math.max(0, radius * radius - y * y))
      const a = half + 5 * S(y * 0.11 + n * 2) + 3 * S(y * 0.31 + n)
      const b = half + 5 * S(y * 0.09 + n * 3 + 1) + 3 * S(y * 0.27 + n)
      ctx.clearRect(R(m - a), m + y, R(a + b), 2)
      ctx.fillRect(R(m - a), m + y, R(a + b), 2)
    }
  }
  return image
}

export function fogs() {
  const tiles = new Map()
  const holes = new Map()
  let sheet
  const kept = (map, key, make) => {
    if (!map.has(key)) map.set(key, make())
    return map.get(key)
  }

  function lay(ctx, tile, dx, dy) {
    const { width, height } = ctx.canvas
    for (let y = -mod(-dy, tall); y < height; y += tall)
      for (let x = -mod(-dx, wide); x < width; x += wide) ctx.drawImage(tile, x, y)
  }

  function open(ctx, x, y, clear, full, power = 1) {
    const { width, height } = ctx.canvas
    if (power <= 0 || x + full < 0 || y + full < 0 || x - full > width || y - full > height) return
    // Sizes in whole quarters of a square, so that a flickering lamp does not make a new one every time.
    const [a, b] = [R(clear / 4) * 4, R(full / 4) * 4]
    const hole = kept(holes, a + ' ' + b, () => opening(a, b))
    ctx.globalAlpha = Math.min(1, power)
    ctx.drawImage(hole, R(x) - hole.width / 2, R(y) - hole.height / 2)
  }

  // Everything over the surface is free, and just below it the fog is still thin.
  function skim(ctx, top, { ox, oy, W }, t) {
    for (let x = -mod(ox, 4); x < W; x += 4) {
      const u = x + ox
      const y = R(top(u) - oy + 3 * S(u * 0.021 + t * 0.35) + 2 * S(u * 0.057 - t * 0.5))
      if (y > 0) {
        ctx.globalAlpha = 1
        ctx.fillRect(x, 0, 4, y)
      }
      const frayed = R(3 * speck(Math.floor(u / 12), 3) + 2 * S(u * 0.13))
      ctx.globalAlpha = 0.6
      ctx.fillRect(x, y, 4, 7 + frayed)
      ctx.globalAlpha = 0.35
      ctx.fillRect(x, y + 7 + frayed, 4, 12)
    }
  }

  // Where it ends it ends in steps, and every step is a wandering line of long flat pieces, thinner and
  // thinner towards the outside.
  function fray(ctx, { left, right, bottom }, { edge: reach, foot, ground }, { ox, oy, W, H }) {
    for (let n = 0; n < rings; n++) {
      ctx.globalAlpha = 1 / (rings - n)
      const share = (rings - n) / (rings + 0.5)
      for (let y = -mod(oy, 4); reach && y < H; y += 4) {
        const row = (y + oy) / 4
        const wander = (salt) =>
          0.2 * S(row * 0.31 + n * 1.7 + salt) +
          0.13 * S(row * 0.83 + n + salt) +
          0.12 * speck(row, n, 9 + salt)
        const a = R(left - ox + reach * Math.max(0, share + wander(0)))
        const b = R(right - ox - reach * Math.max(0, share + wander(2)))
        if (a > 0) ctx.fillRect(0, y, a, 4)
        if (b < W) ctx.fillRect(b, y, W - b, 4)
      }
      for (let x = -mod(ox, 8); foot && x < W; x += 8) {
        const col = (x + ox) / 8
        const wander = 0.2 * S(col * 0.19 + n * 1.3) + 0.12 * S(col * 0.53 + n)
        const end = ground ? ground(x + ox) + foot : bottom
        const from = R((end - foot * Math.max(0, share + wander)) / 2) * 2 - oy
        if (from < H) ctx.fillRect(x, from, 8, H - from)
      }
    }
  }

  /** The sheet for one frame, as large as the picture. Only the box is laid, which is all that anybody sees. */
  return (picture, one, view, { w, g, t, level, box }) => {
    const { width, height } = picture
    if (sheet?.width !== width || sheet.height !== height) sheet = canvas(width, height)
    const ctx = sheet.getContext('2d')
    const { ox, oy } = view
    const { hero } = g
    const [base, light, dark] = one.tones
    ctx.save()
    ctx.beginPath()
    ctx.rect(box.x, box.y, box.w, box.h)
    ctx.clip()
    ctx.globalCompositeOperation = 'copy'
    ctx.globalAlpha = 1
    ctx.fillStyle = base
    ctx.fillRect(0, 0, width, height)
    ctx.globalCompositeOperation = 'source-over'
    const slid = w.shifted
    lay(
      ctx,
      kept(tiles, dark, () => wisps(dark, 3, 34)),
      slid - ox - R(t * one.drift * 0.6),
      -oy,
    )
    lay(
      ctx,
      kept(tiles, light, () => wisps(light, 8, 22)),
      slid - ox + R(t * one.drift),
      70 - oy,
    )

    ctx.globalCompositeOperation = 'destination-out'
    ctx.fillStyle = '#000'
    const { surface } = one
    const top = surface === null ? null : typeof surface === 'function' ? surface : () => surface
    const eyes = { x: hero.x, y: hero.y - 24 }
    // With her head over it she looks down on a sea. Below, she sees as far as one sees in it.
    const under = top ? Math.max(0, Math.min(1, (eyes.y - top(eyes.x) + 24) / 48)) : 1
    const [sight, full] = [one.sight * size, Math.max(one.full, one.sight + 1) * size]
    open(ctx, eyes.x - ox, eyes.y - oy, sight, full, under)
    for (const lamp of w.lights) {
      const away = Math.hypot(lamp.x - eyes.x, lamp.y - eyes.y)
      const near = Math.max(0, Math.min(1, (full + lamp.radius - away) / (6 * size)))
      open(ctx, lamp.x - ox, lamp.y - oy, lamp.radius * 0.7, lamp.radius * 1.5, 0.45 + 0.55 * near)
    }
    const clear = typeof one.clear === 'function' ? one.clear(w) : one.clear
    for (const { x, y, r } of clear) open(ctx, x - ox, y - oy, r, r + 2 * size)
    if (top) skim(ctx, top, view, t)
    if ((one.edge || one.foot) && 'left' in one.area) fray(ctx, one.area, one, view)
    ctx.globalAlpha = 1 - one.thick * level
    ctx.fillRect(0, 0, width, height)
    ctx.restore()
    return sheet
  }
}
