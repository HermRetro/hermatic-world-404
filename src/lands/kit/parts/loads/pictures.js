import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../../../art/brush.js'

// Everything she can lift onto her headphones, and the places that wait for it.
// A load is a plain box to the rest of the world: it falls, floats, rides on
// whatever is under it and calls out 'thud' when it lands. Whoever hears that
// finds in `by.speed` how hard it struck and in `by.weight` how heavy it is.
const edge = 4
const over = 10

// The drawings by name, so a place can show what it is missing.
export const shapes = new Map()

export function shapeOf(name, w, h, paint) {
  const known = shapes.get(name)
  // The same painter can make a family of sizes. A small pot drawn
  // with the big one's canvas sinks through its base and its wearer's hat.
  if (known?.paint === paint && known.w === w && known.h === h) return known
  const shape = { paint, w, h, image: null, shades: new Map() }
  shapes.set(name, shape)
  return shape
}

export function imageOf(shape) {
  if (shape.image) return shape.image
  shape.image = canvas(shape.w + 2 * edge, shape.h + over)
  const ctx = shape.image.getContext('2d')
  ctx.translate(edge, over)
  shape.paint(brush(ctx, 71), shape.w, shape.h)
  return shape.image
}

// Only its outline and its hollow, for a wall where something used to stand.
export function shadeOf(shape, color) {
  let shade = shape.shades.get(color)
  if (shade) return shade
  const image = imageOf(shape)
  shade = canvas(image.width, image.height)
  const ctx = shade.getContext('2d')
  ctx.drawImage(image, 0, 0)
  ctx.globalCompositeOperation = 'source-in'
  ctx.fillStyle = color
  ctx.fillRect(0, 0, image.width, image.height)
  shape.shades.set(color, shade)
  return shade
}

/** Draws rows of signs a pixel at a time; `mirrored` turns them round. */
export function plot(b, rows, tones, x = 0, y = 0, mirrored = false) {
  for (const [j, row] of rows.entries())
    for (let i = 0; i < row.length; i++) {
      const tone = tones[row[mirrored ? row.length - 1 - i : i]]
      if (tone) b.d(tone, x + i, y + j)
    }
}
