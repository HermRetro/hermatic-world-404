import { leftOf, solid, topOf } from '../../kit/tiles.js'

// The only daylight there is comes down the hole. Four still bands, each wider and fainter than the last,
// and each ends on whatever lies under it.
const bands = [
  [96.6, 101.4, 0.1, 0],
  [95.4, 102.6, 0.07, 3],
  [93.8, 104.2, 0.05, 4],
  [91.8, 106.2, 0.035, 6],
]
const pale = '#e4f0f5'
const least = 26

const footOf = ({ cols, rows, bits }, col) => {
  let row = least
  while (row < rows && !(bits[row * cols + col] & solid)) row++
  return row
}

export function shaft(ctx, { land, ox, oy, W, H }) {
  const left = leftOf(land.col0)
  if (left + 92 * 16 > ox + W || left + 107 * 16 < ox) return
  ctx.save()
  ctx.fillStyle = pale
  for (let col = 91; col < 107; col++) {
    const foot = Math.min(oy + H, topOf(land.row0 + footOf(land.sheet, col)) + 3)
    for (const [from, to, alpha, start] of bands) {
      const x = Math.max(col * 16, Math.round(from * 16))
      const wide = Math.min(col * 16 + 16, Math.round(to * 16)) - x
      const top = Math.max(oy, topOf(land.row0 + start))
      if (wide <= 0 || foot <= top) continue
      ctx.globalAlpha = alpha
      ctx.fillRect(left + x, top, wide, foot - top)
    }
  }
  ctx.restore()
}
