import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { leftOf, solid, topOf } from '../../kit/tiles.js'

// The only daylight there is comes down the hole. Four still bands, each wider and fainter than the last. Their
// edges are woven out line by line, and each ends on whatever lies under it.
const bands = [
  [96.6, 101.4, 0.1],
  [95.2, 102.8, 0.07],
  [93.4, 104.6, 0.05],
  [91, 107, 0.04],
]
const pale = '#f7ead8'
const [from, to] = [90, 108]
const least = 26
// The Three in the floor of the heap stops it like the ground on both sides, and what falls past it when it is
// open the sea below swallows.
const lid = { from: 92, to: 94, row: 56 }
// The weave repeats after so many rows.
const thread = 48
const seam = 11
const dawn = 8

let woven = null
function weave() {
  const image = canvas((to - from) * 16, thread)
  const ctx = image.getContext('2d')
  ctx.fillStyle = pale
  for (const [left, right, alpha] of bands) {
    const [a, b] = [Math.round((left - from) * 16), Math.round((right - from) * 16)]
    ctx.globalAlpha = alpha
    ctx.fillRect(a, 0, b - a, thread)
    for (let u = 0; u < seam; u++)
      for (let v = 0; v < thread; v++)
        // Fewer and fewer threads reach farther out.
        if ((v * 7 + u * 3) % seam > u) for (const x of [a - 1 - u, b + u]) ctx.fillRect(x, v, 1, 1)
  }
  return image
}

const footOf = ({ cols, rows, bits }, col) => {
  if (col >= lid.from && col <= lid.to) return lid.row
  let row = least
  while (row < rows && !(bits[row * cols + col] & solid)) row++
  return row
}

export function shaft(ctx, { land, ox, oy, W, H }) {
  const left = leftOf(land.col0)
  if (left + from * 16 > ox + W || left + to * 16 < ox) return
  woven ??= weave()
  const roof = topOf(land.row0)
  for (let col = from; col < to; col++) {
    const x = left + col * 16
    if (x > ox + W || x + 16 < ox) continue
    const foot = Math.min(oy + H, topOf(land.row0 + footOf(land.sheet, col)) + 3)
    const top = Math.max(oy, roof)
    // It comes out of the dark of the hole little by little.
    for (let y = roof; y < foot; y += y < roof + thread ? dawn : thread) {
      const early = y < roof + thread
      const [a, b] = [Math.max(y, top), Math.min(y + (early ? dawn : thread), foot)]
      ctx.globalAlpha = early ? (y - roof + dawn) / (thread + dawn) : 1
      if (b > a) ctx.drawImage(woven, (col - from) * 16, (a - roof) % thread, 16, b - a, x, a, 16, b - a)
    }
  }
  ctx.globalAlpha = 1
}
