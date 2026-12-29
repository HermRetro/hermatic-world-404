import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { speck } from '../paint/raster.js'

// The same ideas without a program for every pixel: tints laid over the whole
// picture, and sheets of ready-made noise.
const tile = 256

function noise([dark, bright, wide, high]) {
  const image = canvas(tile, tile)
  const ctx = image.getContext('2d')
  ctx.fillStyle = dark
  ctx.fillRect(0, 0, tile, tile)
  ctx.fillStyle = bright
  for (let y = 0; y < tile; y += high)
    for (let x = 0; x < tile; x += wide) if (speck(x, y) < 0.5) ctx.fillRect(x, y, wide, high)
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
  // Only a tint: the picture stays, so that nobody has to look for the ground. A hush makes it fainter.
  function snowed(ctx, picture, one, { ox, oy }, { hush, moved }) {
    const grain = [one.grain, one.grain].flat().slice(0, 2)
    ctx.globalAlpha = 1 - 0.54 * one.reception
    ctx.globalCompositeOperation = 'multiply'
    lay(ctx, sheetOf(['#2b3657', '#7f8fbf', ...grain]), -ox, -oy)
    ctx.globalCompositeOperation = 'lighter'
    lay(ctx, sheetOf([...one.air, ...grain]), -moved[0], -moved[1])
    ctx.globalCompositeOperation = 'source-over'
    ctx.globalAlpha = (0.6 - 0.27 * one.reception) * hush * (1 - 0.5 * one.stays)
    lay(ctx, sheetOf([...one.air, ...grain]), -moved[0], -moved[1])
    ctx.globalAlpha = 1
    const copy = (x, y, w, h) => w > 0 && h > 0 && ctx.drawImage(picture, x, y, w, h, x, y, w, h)
    for (const { left, top, right, bottom } of one.clear.filter((place) => 'left' in place)) {
      const [x, y] = [Math.max(0, left - ox), Math.max(0, top - oy)]
      copy(x, y, Math.min(picture.width, right - ox) - x, Math.min(picture.height, bottom - oy) - y)
    }
    for (const { x, y, r } of one.clear.filter((place) => 'r' in place))
      for (let v = Math.floor((y - r) / 8) * 8; v < y + r; v += 8) {
        const half = Math.sqrt(Math.max(0, r * r - (v + 4 - y) ** 2))
        const from = Math.max(0, Math.round((x - half) / 8) * 8 - ox)
        const to = Math.min(picture.width, Math.round((x + half) / 8) * 8 - ox)
        if (v >= oy) copy(from, v - oy, to - from, 8)
      }
  }
  return (picture, one, view, come) => {
    const { width, height } = picture
    if (sheet?.width !== width || sheet.height !== height) sheet = canvas(width, height)
    const ctx = sheet.getContext('2d')
    ctx.globalCompositeOperation = 'copy'
    ctx.drawImage(picture, 0, 0)
    ctx.globalCompositeOperation = 'source-over'
    if (one.kind === 'snow') snowed(ctx, picture, one, view, come)
    else tints[one.kind](ctx, one)
    return sheet
  }
}
