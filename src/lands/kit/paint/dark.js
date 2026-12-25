import { canvas } from '@hermretro/hermatic-engine/core/pixels'

// Darkness is one sheet of night over the picture, with holes where something
// shines. Light falls off in rings, the way every lamp here is drawn.
const rings = [
  [1, 0.3],
  [0.74, 0.4],
  [0.5, 0.6],
  [0.3, 1],
]
const holes = new Map()

function hole(radius) {
  const r = Math.max(8, Math.round(radius / 6) * 6)
  let image = holes.get(r)
  if (image) return image
  image = canvas(2 * r, 2 * r)
  const ctx = image.getContext('2d')
  for (const [size, alpha] of rings) {
    ctx.globalAlpha = alpha
    const edge = r * size
    for (let y = -Math.floor(edge); y < edge; y++) {
      const half = Math.round(Math.sqrt(Math.max(0, edge * edge - (y + 0.5) ** 2)))
      ctx.fillRect(r - half, r + y, 2 * half, 1)
    }
  }
  holes.set(r, image)
  return image
}

export function darkness() {
  let sheet, ink
  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {{ x: number, y: number, radius: number, power?: number }[]} lights in view coordinates
   * @param {number} depth 0 is daylight, 1 is a cave nobody lit
   * @param {string} [color] what it is dark with, for a land whose nights are blue: `look.dark`
   */
  return (ctx, lights, depth, color = '#060917') => {
    if (depth < 0.03) return
    const { width, height } = ctx.canvas
    if (sheet?.width !== width || sheet.height !== height) {
      sheet = canvas(width, height)
      ink = sheet.getContext('2d')
      ink.imageSmoothingEnabled = false
    }
    ink.globalCompositeOperation = 'copy'
    ink.globalAlpha = Math.min(1, depth)
    ink.fillStyle = color
    ink.fillRect(0, 0, width, height)
    ink.globalCompositeOperation = 'destination-out'
    for (const { x, y, radius, power = 1 } of lights) {
      const image = hole(radius * 1.35)
      ink.globalAlpha = Math.min(1, power)
      ink.drawImage(image, Math.round(x - image.width / 2), Math.round(y - image.height / 2))
    }
    ink.globalAlpha = 1
    ink.globalCompositeOperation = 'source-over'
    ctx.drawImage(sheet, 0, 0)
  }
}
