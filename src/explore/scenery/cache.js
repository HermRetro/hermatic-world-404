import { woodcut } from './woodcut.js'
import { limb } from '../../lands/kit/behind/marks.js'

// Count pixels, since a deep gallery can cost more than a whole stand of trees.
// Touching an entry keeps both sides of a recent turn warm.
export function imageCache(bytes) {
  const entries = new Map()
  let used = 0
  function get(key) {
    const item = entries.get(key)
    if (item) {
      entries.delete(key)
      entries.set(key, item)
    }
    return item
  }
  function remove(key) {
    const { image } = entries.get(key)
    used -= 4 * image.width * image.height
    entries.delete(key)
  }
  function put(key, value) {
    if (entries.has(key)) remove(key)
    const { width, height } = value.image
    const size = 4 * width * height
    if (size > bytes) return value
    while (used + size > bytes) remove(entries.keys().next().value)
    entries.set(key, value)
    used += size
    return value
  }
  return { get, put }
}

// Visible work must finish before composition. Ahead of the camera, share
// one deadline across all strips and galleries approached in this frame.
export function advance(work, deadline = Infinity) {
  while (deadline === Infinity || performance.now() < deadline) {
    const step = work.next()
    if (step.done) return step.value
  }
}

// A panoramic view can contain both full rows of overlapping mountain
// ridges. Keep enough space for one such view without cycling each frame.
const art = imageCache(22 * 1024 * 1024)

// Only flatten opaque marks. Translucent glazes and live details are applied
// to the scene in their original order, on top of each finished impression.
export function stamp(b, key, x, y, width, height, draw) {
  let item = art.get(key)
  if (!item) {
    const cut = woodcut(width, height, 12354, -x, -y)
    draw(cut.b)
    item = art.put(key, { image: cut.finish() })
  }
  b.ctx.drawImage(item.image, x, y)
}

export function branch(b, color, points, grow = 0) {
  const key = color + '/' + grow + '/' + points.join('/')
  let left = Infinity,
    right = -Infinity,
    top = Infinity,
    bottom = -Infinity
  for (const [x, y, radius] of points) {
    const pad = radius + grow + 2
    left = Math.min(left, Math.floor(x - pad))
    right = Math.max(right, Math.ceil(x + pad))
    top = Math.min(top, Math.floor(y - pad))
    bottom = Math.max(bottom, Math.ceil(y + pad))
  }
  stamp(b, key, left, top, right - left, bottom - top, (pen) => limb(pen, color, points, grow))
}
