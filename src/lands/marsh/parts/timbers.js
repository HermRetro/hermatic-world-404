import { ink } from '../../../art/brush.js'
import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../../art/brush.js'
import { speck } from '../../kit/paint/raster.js'
import { pile } from '../look/boards.js'

// The same planks as everywhere on the lake, for boards that come and go: one drawing for each stretch, and a
// way to show only a part of it, flake by flake.
const wet = { face: '#978677', light: '#c9b48c', body: '#6d6262', dark: '#4a4450', deep: '#2d2c3d' }
const flake = 4

function planks(b, from, cols, salt) {
  for (let n = 0; n < cols; n++) {
    const l = from + n * 16
    const chance = (k) => speck(n, salt, k)
    b.d(ink, l, 0, 16, 9)
    b.d(wet.dark, l, 1, 16, 7)
    b.d(wet.body, l, 1, 16, 4)
    b.d(wet.face, l, 1, 6 + Math.round(chance(1) * 9), 3)
    b.d(wet.light, l, 1, 16, 1)
    b.d(ink, l + 3 + Math.round(chance(2) * 9), 2, 1, 6)
    if (chance(3) < 0.4) b.d(wet.deep, l + 12, 3, 2, 1)
  }
  b.d(ink, from, 1, 1, 7)
  b.d(ink, from + cols * 16 - 1, 1, 1, 7)
}

/**
 * A stretch of boards `cols` squares long, with a pile under each of the columns in `piles`, counted from its
 * first one, that goes down `deep` pixels. `open` leaves out the ends, where it goes on into other boards.
 * `show(ctx, x, y, part)` paints it with its first square at `x` and its upper edge at `y`; of a part between
 * 0 and 1 only so many flakes are there.
 */
export function timbers({ cols, piles = [], deep = 40, salt = 1 }) {
  let whole = null
  const parts = new Map()
  const wide = cols * 16 + 8
  const tall = deep + 1
  const make = () => {
    const image = canvas(wide, tall)
    const b = brush(image.getContext('2d'))
    for (const n of piles) {
      const x = 4 + n * 16 + 5
      pile(b, x, 7, tall)
      for (const side of [-1, 1]) {
        b.line(ink, x + 2, 21, x + 2 + side * 13, 8, 3)
        b.line(wet.body, x + 2, 20, x + 2 + side * 12, 8)
      }
    }
    planks(b, 4, cols, salt)
    return image
  }
  const some = (step) => {
    if (step >= 12) return (whole ??= make())
    if (!parts.has(step)) {
      const image = canvas(wide, tall)
      const ctx = image.getContext('2d')
      ctx.drawImage((whole ??= make()), 0, 0)
      for (let y = 0; y < tall; y += flake)
        for (let x = 0; x < wide; x += flake)
          if (speck(x, y, salt + 5) >= step / 12) ctx.clearRect(x, y, flake, flake)
      parts.set(step, image)
    }
    return parts.get(step)
  }
  return (ctx, x, y, part = 1) => {
    const step = Math.round(part * 12)
    if (step > 0) ctx.drawImage(some(step), Math.round(x) - 4, Math.round(y) - 1)
  }
}
