import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { size, sill } from '../tiles.js'

// The coarsest blocks there are. All the smaller ones lie on their grid.
const span = 32
const mod = (a, n) => ((a % n) + n) % n
const middle = (a, block) => Math.floor(a / block) * block + block / 2

/**
 * How coarse the world is at a place: 1 is sharp, then blocks of 2, 4, 8, 16 and 32 pixels.
 * The mosaic and the rules both ask this with the same options, so what looks sharp also behaves
 * like it. Blocks of 32 are decided as a whole, never a quarter at a time.
 *
 * @param {any} w
 * @param {number} x
 * @param {number} y
 * @param {{ coarsest?: number, her?: number, shift?: number[],
 *   grain?: (x: number, y: number, w: any) => number }} [options]
 */
export function grain(w, x, y, { coarsest = 16, her = 36, shift = [0, 0], grain: own } = {}) {
  const side = coarsest > size ? span : size
  const px = middle(x - shift[0], side) + shift[0]
  const py = middle(y - sill - shift[1], side) + sill + shift[1]
  if (own) return Math.min(coarsest, own(px, py, w))
  let light = -Infinity
  if (her && w.hero) light = 1.25 - Math.hypot(w.hero.x - px, w.hero.y - 18 - py) / (her * 1.6)
  for (const lamp of w.lights)
    light = Math.max(light, 1.25 - Math.hypot(lamp.x - px, lamp.y - py) / (lamp.radius * 1.5))
  const steps = [0.5, 0.3, 0.12, -0.15, -0.5].findIndex((least) => light > least)
  return Math.min(coarsest, steps < 0 ? span : 2 ** steps)
}

/** Copies of the picture at a half, a quarter and so on, on the grid of the world. */
export function mosaic() {
  const pages = []
  return (picture, { ox, oy }, { coarsest, shift = [0, 0] }) => {
    const dx = mod(ox - shift[0], span)
    const dy = mod(oy - sill - shift[1], span)
    let from = picture
    for (let n = 0, block = 2; block <= coarsest; n++, block *= 2) {
      const w = (Math.ceil(picture.width / span) + 1) * (span / block)
      const h = (Math.ceil(picture.height / span) + 1) * (span / block)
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
