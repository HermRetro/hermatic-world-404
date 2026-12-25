import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { beginLights } from '../../../lighting/lights.js'
import { across, reaching, second } from './borders.js'
import { drift } from './raster.js'

// The far countries of two lands that touch. Each has its own hour, sea or fog, and they go over into each other as
// banks of haze do: in long flat pieces of whole pixels and in few steps, a third, two thirds, all of it. The pieces
// lie still in the world, so nothing flickers while she walks.
const bank = [6, 3]
const length = 240
const steps = 3

const masks = new WeakMap()

/** How much of the second land there is at a place, from 0 to 1. */
export function share(border, x, y) {
  if (border.torn) return second(border, x, y) ? 1 : 0
  const { upright, line, middle, sky, from, to } = border
  const far = (upright ? x : y) - line - middle
  const along = upright ? y : x
  // At the ends of the line the border grows narrow, or it would be cut off there itself.
  const room = Math.min(sky, along - from + 24, to - along + 24)
  const u = 0.5 + far / (2 * Math.max(1, room))
  if (u <= 0 || u >= 1) return u <= 0 ? 0 : 1
  const haze = (drift(x / 150, y / 23, 51) - 0.5) * 1.7 + (drift(x / 44, y / 6, 52) - 0.5) * 0.5
  const n = u + haze * 4 * u * (1 - u) * 0.8
  return Math.max(0, Math.min(steps, Math.floor(n * (steps + 1)))) / steps
}

/** How far into a land the sky of the other one comes. */
const depth = ({ first, middle, sky, wide, torn }, land) =>
  torn ? wide : sky ? Math.max(0, sky + (land === first ? -middle : middle)) : 0

/**
 * One piece of a border in two pictures: `takes` is as dense as there is much to be seen of the other land and is
 * cut out of the own sky, `keeps` is what is left and is cut out of the other's.
 */
function maskOf(border, land, n) {
  if (!masks.has(border)) masks.set(border, new Map())
  const kept = masks.get(border)
  const [wide, tall] = border.torn ? [1, 1] : bank
  const last = land === border.second
  const key = (last ? 's' : 'f') + n
  if (kept.has(key)) return kept.get(key)
  const { upright, line, from } = border
  const deep = depth(border, land)
  const [w, h] = upright ? [deep, length] : [length, deep]
  const near = last ? line : line - deep
  const [x0, y0] = upright ? [near, from + n * length] : [from + n * length, near]
  const [takes, keeps] = [canvas(w, h), canvas(w, h)]
  const cuts = [takes, keeps].map((image) => image.getContext('2d'))
  for (const ctx of cuts) ctx.fillStyle = '#000'
  const shown = (x, y) => {
    const part = share(border, x0 + x, y0 + y)
    return last ? 1 - part : part
  }
  for (let y = 0; y < h; y += tall)
    for (let x = 0; x < w;) {
      const part = shown(x, y)
      let end = x + wide
      while (end < w && shown(end, y) === part) end += wide
      for (const [n, ctx] of cuts.entries()) {
        ctx.globalAlpha = n ? 1 - part : part
        ctx.fillRect(x, y, Math.min(end, w) - x, Math.min(tall, h - y))
      }
      x = end
    }
  const piece = { takes, keeps, x: x0, y: y0 }
  kept.set(key, piece)
  return piece
}

/** Lets the skies of the neighbours into the sky of a land that has just been painted. */
export function skies() {
  let sheet
  return (ctx, land, scene, paint) => {
    const { ox, oy, W, H } = scene
    const near = reaching(land, ox, oy, ox + W, oy + H, (one) => depth(one, land))
    for (const border of near) {
      const other = across(border, land)
      const deep = depth(border, land)
      if (deep <= 0 || !other.look.backdrop) continue
      const { upright, line, from, to } = border
      const start = land === border.second ? line : line - deep
      const box = upright ? [start, from, deep, to - from] : [from, start, to - from, deep]
      const [left, top] = [Math.max(ox, box[0]), Math.max(oy, box[1])]
      const [w, h] = [Math.min(ox + W, box[0] + box[2]) - left, Math.min(oy + H, box[1] + box[3]) - top]
      if (w <= 0 || h <= 0) continue
      if (sheet?.width !== W || sheet.height !== H) sheet = canvas(W, H)
      const own = sheet.getContext('2d')
      // Lamps out there shine in their own land only.
      beginLights(own, [])
      own.save()
      own.clearRect(0, 0, W, H)
      own.imageSmoothingEnabled = false
      own.beginPath()
      own.rect(left - ox, top - oy, w, h)
      own.clip()
      own.translate(-ox, -oy)
      paint(own, other)
      ctx.save()
      ctx.beginPath()
      ctx.rect(left, top, w, h)
      ctx.clip()
      for (const one of [own, ctx]) one.globalCompositeOperation = 'destination-out'
      const [a, b] = upright ? [top, top + h] : [left, left + w]
      for (let n = Math.floor((a - from) / length); from + n * length < b; n++) {
        const { takes, keeps, x, y } = maskOf(border, land, n)
        ctx.drawImage(takes, x, y)
        own.drawImage(keeps, x, y)
      }
      own.restore()
      // Nothing is lost where both are half there, and where one shows the open sky of the world it stays open.
      ctx.globalCompositeOperation = 'lighter'
      ctx.drawImage(sheet, left - ox, top - oy, w, h, left, top, w, h)
      ctx.restore()
    }
  }
}
