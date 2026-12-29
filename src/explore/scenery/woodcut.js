import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../art/brush.js'
import { plain, tint } from '../../lands/kit/paint/raster.js'

// Only static stamps (pine needles, halos and the lettering in Blank)
// are copied here. Moving parts are drawn later on the display canvas.
const stamps = new WeakMap()
function sample(stamp) {
  if (!stamps.has(stamp)) {
    const block = stamp.getContext('2d').getImageData(0, 0, stamp.width, stamp.height)
    stamps.set(stamp, new Uint32Array(block.data.buffer))
  }
  return stamps.get(stamp)
}

// The banks and trunks are thousands of overlapping spans. Write them
// in memory and hand the finished picture to the canvas just once.
// The pines already carry packed pigments, including the shafts of light.
export function woodcut(width, height, seed, left = 0, top = 0) {
  const image = canvas(width, height)
  const ctx = plain(image)
  const imageData = ctx.createImageData(width, height)
  const data = imageData.data
  const pixels = new Uint32Array(data.buffer)
  const inks = new Map()
  function dab(at, color) {
    const alpha = color >>> 24
    if (!alpha) return
    if (alpha === 255 || !pixels[at]) {
      pixels[at] = color
      return
    }
    const i = at * 4
    const behind = data[i + 3] * (1 - alpha / 255)
    for (let k = 0; k < 3; k++)
      data[i + k] = (((color >>> (k * 8)) & 255) * alpha + data[i + k] * behind) / (alpha + behind)
    data[i + 3] = alpha + behind
  }
  function paint(color, x, y, w, h, wash = false) {
    const a = Math.max(0, left + Math.min(x, x + w))
    const z = Math.min(width, left + Math.max(x, x + w))
    const start = Math.max(0, top + Math.min(y, y + h))
    const end = Math.min(height, top + Math.max(y, y + h))
    if (a >= z || start >= end) return
    if (wash) {
      // The translucent shadow under a gallery can cross both the
      // opening and the opaque bank. Keep the opening transparent.
      for (let v = start; v < end; v++) for (let u = a; u < z; u++) dab(v * width + u, color)
    } else if (z === a + 1) {
      for (let i = start * width + a; i < end * width; i += width) pixels[i] = color
    } else {
      for (let row = start * width; row < end * width; row += width) pixels.fill(color, row + a, row + z)
    }
  }
  const origins = []
  const pen = {
    /** @type {number | string} */
    fillStyle: 0,
    fillRect(x, y, w, h) {
      const color = this.fillStyle
      if (typeof color === 'number') return paint(color, x, y, w, h)
      let pigment = inks.get(color)
      if (pigment === undefined) {
        pigment = tint(color, color.length === 9 ? parseInt(color.slice(7), 16) : 255)
        inks.set(color, pigment)
      }
      paint(pigment, x, y, w, h, color.length === 9)
    },
    clearRect(x, y, w, h) {
      paint(0, x, y, w, h)
    },
    save() {
      origins.push([left, top])
    },
    translate(x, y) {
      left += x
      top += y
    },
    restore() {
      ;[left, top] = origins.pop()
    },
    drawImage(stamp, x, y) {
      const block = sample(stamp)
      const ox = left + Math.round(x)
      const oy = top + Math.round(y)
      const w = Math.min(stamp.width, width - ox)
      const h = Math.min(stamp.height, height - oy)
      for (let j = Math.max(0, -oy); j < h; j++)
        for (let i = Math.max(0, -ox); i < w; i++)
          dab((oy + j) * width + ox + i, block[j * stamp.width + i])
    },
  }
  return {
    b: brush(pen, seed),
    finish() {
      ctx.putImageData(imageData, 0, 0)
      return image
    },
  }
}
