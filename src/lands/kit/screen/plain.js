import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { speck } from '../paint/raster.js'

// The same ideas without a program for every pixel: tints laid over the whole
// picture, and sheets of ready-made noise.
const tile = 256

function noise([dark, bright]) {
  const image = canvas(tile, tile)
  const ctx = image.getContext('2d')
  ctx.fillStyle = dark
  ctx.fillRect(0, 0, tile, tile)
  ctx.fillStyle = bright
  for (let y = 0; y < tile; y += 2)
    for (let x = 0; x < tile; x += 2) if (speck(x >> 1, y >> 1) < 0.5) ctx.fillRect(x, y, 2, 2)
  return image
}

function lay(ctx, image, dx, dy) {
  const { width, height } = ctx.canvas
  const start = (n) => (((n % tile) + tile) % tile) - tile
  for (let y = start(dy); y < height; y += tile)
    for (let x = start(dx); x < width; x += tile) ctx.drawImage(image, x, y)
}

function wash(ctx, color, mode, alpha = 1) {
  ctx.globalCompositeOperation = mode
  // A host that does not know this way of mixing leaves the picture as it was.
  if (ctx.globalCompositeOperation === mode) {
    ctx.globalAlpha = alpha
    ctx.fillStyle = color
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height)
    ctx.globalAlpha = 1
  }
  ctx.globalCompositeOperation = 'source-over'
}

const tints = {
  tones(ctx, { inks }) {
    wash(ctx, '#808080', 'saturation')
    wash(ctx, inks.at(-1), 'multiply')
    wash(ctx, inks[0], 'lighter')
  },
  missing(ctx, { hue }) {
    const without = { warm: '#8fa8ff', green: '#f0a8ff', blue: '#ffd98f', violet: '#c8ffb0' }
    wash(ctx, without[hue], 'multiply')
  },
  swapped(ctx) {
    wash(ctx, '#8fc4ff', 'multiply')
    wash(ctx, '#05101c', 'lighter')
  },
}

export function plain() {
  let sheet
  const kept = new Map()
  const sheetOf = (pair) => {
    const key = pair.join()
    if (!kept.has(key)) kept.set(key, noise(pair))
    return kept.get(key)
  }
  return (picture, one, { ox, oy }, t) => {
    const { width, height } = picture
    if (sheet?.width !== width || sheet.height !== height) sheet = canvas(width, height)
    const ctx = sheet.getContext('2d')
    ctx.globalCompositeOperation = 'copy'
    ctx.drawImage(picture, 0, 0)
    ctx.globalCompositeOperation = 'source-over'
    if (one.kind !== 'snow') tints[one.kind](ctx, one)
    else {
      // Bright things carry their own noise, laid over the noise of the air.
      ctx.globalCompositeOperation = 'multiply'
      lay(ctx, sheetOf(['#2b3657', '#7f8fbf']), -ox, -oy)
      ctx.globalCompositeOperation = 'lighter'
      lay(ctx, sheetOf(one.air), 0, -Math.floor(t * one.drift))
      ctx.globalCompositeOperation = 'source-over'
    }
    return sheet
  }
}
