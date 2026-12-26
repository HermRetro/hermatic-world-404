import { pixels } from '@hermretro/hermatic-engine/core/pixels'
import { tall, wide } from '../game/notes.js'
import { pack, unpack } from './kit/world/pack.js'

const colors = ['#ffe7b4', '#242239', '#b83e41', '#236e72']
const bound = (n, end) => Math.max(0, Math.min(end - 1, Math.round(n)))

/** One stroke, whether a finger, the keyboard or a controller moves the nib. */
export function sketchbook(sketch = '') {
  let marks = unpack(sketch, wide * tall)
  const undos = []
  const pen = {
    x: wide / 2,
    y: tall / 2,
    color: 1,
    down: false,
    start(x = pen.x, y = pen.y) {
      if (pen.down) return
      pen.move(x, y)
      undos.push(marks.slice())
      if (undos.length > 32) undos.shift()
      pen.down = true
      marks[pen.y * wide + pen.x] = pen.color
    },
    move(u, v) {
      const x = bound(u, wide)
      const y = bound(v, tall)
      if (pen.down) {
        const dx = x - pen.x
        const dy = y - pen.y
        const n = Math.max(Math.abs(dx), Math.abs(dy))
        for (let i = 1; i <= n; i++) {
          const col = pen.x + Math.round((i * dx) / n)
          const row = pen.y + Math.round((i * dy) / n)
          marks[row * wide + col] = pen.color
        }
      }
      pen.x = x
      pen.y = y
    },
    stop() {
      pen.down = false
    },
    undo() {
      pen.stop()
      marks = undos.pop() ?? marks
    },
    get canUndo() {
      return undos.length > 0
    },
    get drawing() {
      return marks.some(Boolean) ? pack(marks) : ''
    },
    draw(ctx, x, y, scale, cursor = false) {
      const d = pixels(ctx)
      d(colors[0], x, y, scale * wide, scale * tall)
      // The dots are in the paper. They never come off on the map.
      for (let j = 4; j < tall; j += 4)
        for (let i = 4; i < wide; i += 4) d('#daa978', x + i * scale, y + j * scale)
      for (let i = 0; i < marks.length; i++) {
        const tone = marks[i]
        if (!tone) continue
        const u = i % wide
        const v = Math.floor(i / wide)
        let run = 1
        while (u + run < wide && marks[i + 1] === tone) {
          run++
          i++
        }
        d(colors[tone], x + u * scale, y + v * scale, run * scale, scale)
      }
      if (!cursor) return
      const u = x + pen.x * scale
      const v = y + pen.y * scale
      const rim = pen.down ? '#cf4142' : '#223d71'
      for (const offset of [-2, scale + 1]) {
        d(rim, u + offset, v - 1, 1, scale + 2)
        d(rim, u - 1, v + offset, scale + 2)
      }
      if (!pen.down) d(colors[pen.color], u, v, scale, scale)
    },
  }
  return pen
}

// A thumbprint of the actual drawing. Keep even a one-pixel stroke when
// four rows have to fit in one.
const pictures = new Map()
function thumbnail(sketch) {
  if (pictures.has(sketch)) return pictures.get(sketch)
  const image = new Uint8Array((wide * tall) / 16)
  const dots = unpack(sketch)
  for (let i = 0; i < dots.length; i++)
    if (dots[i]) image[(Math.floor(i / wide) >> 2) * (wide >> 2) + ((i % wide) >> 2)] = dots[i]
  if (pictures.size >= 96) pictures.delete(pictures.keys().next().value)
  pictures.set(sketch, image)
  return image
}

export function tinySketch(d, sketch, x, y) {
  const image = thumbnail(sketch)
  for (let i = 0; i < image.length; i++)
    if (image[i]) d(colors[image[i]], x + (i % (wide / 4)), y + Math.floor(i / (wide / 4)))
}
