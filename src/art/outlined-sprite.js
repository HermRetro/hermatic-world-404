import { sprite } from '@hermretro/hermatic-engine/core/pixels'

// The hero and checkpoint use opaque palette entries. Trace their source
// grid so drawing the first frame never requires Safari to read a canvas.
export function outlinedSprite(rows, palette, outline) {
  const image = sprite(rows, palette)
  const ctx = image.getContext('2d')
  const filled = (x, y) => {
    const key = rows[y]?.[x]
    return key && key !== '.' && palette[key]
  }
  ctx.fillStyle = outline
  for (let y = 0; y < image.height; y++) {
    for (let x = 0; x < image.width; x++) {
      if (filled(x, y)) continue
      if (filled(x - 1, y) || filled(x + 1, y) || filled(x, y - 1) || filled(x, y + 1))
        ctx.fillRect(x, y, 1, 1)
    }
  }
  return image
}
