import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { size, colOf, rowOf, leftOf, topOf, sill } from '../tiles.js'

/**
 * How coarse the world is at a place: 1 is sharp, then blocks of 2, 4, 8 and 16 pixels.
 * The mosaic and the rules both ask this, so what looks sharp also behaves like it.
 */
export function grain(w, x, y, { coarsest = 16, her = 36 } = {}) {
  const px = leftOf(colOf(x)) + size / 2
  const py = topOf(rowOf(y)) + size / 2
  let light = w.hero ? 1.25 - Math.hypot(w.hero.x - px, w.hero.y - 18 - py) / (her * 1.6) : 0
  for (const lamp of w.lights)
    light = Math.max(light, 1.25 - Math.hypot(lamp.x - px, lamp.y - py) / (lamp.radius * 1.5))
  const steps = light > 0.5 ? 0 : light > 0.3 ? 1 : light > 0.12 ? 2 : light > -0.15 ? 3 : 4
  return Math.min(coarsest, 2 ** steps)
}

const mod = (a, n) => ((a % n) + n) % n

/** Copies of the picture at a half, a quarter, an eighth and a sixteenth, on the grid of the world. */
export function mosaic() {
  const pages = []
  return (picture, { ox, oy }, coarsest) => {
    const dx = mod(ox, size)
    const dy = mod(oy - sill, size)
    let from = picture
    for (let n = 0, block = 2; block <= coarsest; n++, block *= 2) {
      const w = (Math.ceil((picture.width + size) / size) * size) / block
      const h = (Math.ceil((picture.height + size) / size) * size) / block
      const page = (pages[n] ??= canvas(w, h))
      if (page.width !== w || page.height !== h) {
        page.width = w
        page.height = h
      }
      const ctx = page.getContext('2d')
      ctx.imageSmoothingEnabled = true
      ctx.globalCompositeOperation = 'copy'
      // Halving lands between pairs of pixels, so every block is a true average.
      if (n) ctx.drawImage(from, 0, 0, from.width, from.height, 0, 0, from.width / 2, from.height / 2)
      else ctx.drawImage(from, dx / 2, dy / 2, from.width / 2, from.height / 2)
      from = page
    }
    return (ctx, block) => {
      const page = pages[Math.log2(block) - 1]
      ctx.imageSmoothingEnabled = false
      ctx.drawImage(page, -dx, -dy, page.width * block, page.height * block)
    }
  }
}
