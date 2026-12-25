import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { emit } from '../../../lighting/lights.js'
import { pebbles } from '../look/matter.js'
import { size } from '../../kit/tiles.js'
import { wet } from './line.js'

// The gravel over the great square. Until the whale has swept it away one sees of the square only the corner that
// sticks out of the heap; afterwards the heap has a hollow in it, and the square lies in that, free on all sides.
const heap = { at: [169, 49], cols: 18, rows: 9 }

/** Takes the gravel away. Goes into `ground` of the land as well, for a land that has been swept before. */
export function swept(land, w) {
  const row = '.'.repeat(heap.cols)
  // The lowest stones stay, piled up against both sides.
  const map = Array.from({ length: heap.rows }, (_, r) =>
    r < heap.rows - 1 ? row : '&'.repeat(2) + '.'.repeat(heap.cols - 4) + '&'.repeat(2),
  )
  return w.plane.put(land, { at: heap.at, map: map.join('\n'), page: wet, if: 'lift' })
}

// Painted with the same stones as the ground, at the same places, so no edge can be seen.
function heaped(it) {
  const image = canvas(it.w, it.h)
  const ctx = image.getContext('2d')
  const data = ctx.createImageData(it.w, it.h)
  const { tone } = pebbles()
  const [x0, y0] = [it.x - it.w / 2, it.y - it.h]
  const pixels = new Uint32Array(data.data.buffer)
  for (let y = 0; y < it.h; y++)
    for (let x = 0; x < it.w; x++) {
      // The heap slides down over it from the left. What it leaves free sticks out on the right.
      const depth = y - Math.min(x - 32, 48) + 2 * Math.sin(x * 0.4) + 1.5 * Math.sin(x * 0.17)
      if (depth >= 0) pixels[y * it.w + x] = tone(x0 + x, y0 + y, depth, 60, x < 32 ? 60 : depth + 4)
    }
  ctx.putImageData(data, 0, 0)
  return image
}

const kind = {
  layer: -4,
  step(it, w) {
    const { kept } = it.land
    if (kept.swept || !w.on(it.land, 'whale') || !swept(it.land, w)) return
    kept.swept = true
    w.save()
  },
  paint(it, b, w) {
    if (it.land.kept.swept) return
    const from = Math.max(0, Math.ceil(it.land.state.line - (it.x - it.w / 2)))
    if (from >= it.w) return
    it.image ??= heaped(it)
    // An evening shines out of the corner that is free.
    emit(b.ctx, it.x + 30, it.y - 74, 64, 0xff9c6a, 0.9)
    b.ctx.drawImage(
      it.image,
      from,
      0,
      it.w - from,
      it.h,
      Math.round(it.x - it.w / 2) + from,
      Math.round(it.y - it.h),
      it.w - from,
      it.h,
    )
  },
}

export const cover = ({ wide }) => ({ kind, id: 'gravel', w: wide * size, h: (wide + 1) * size })
