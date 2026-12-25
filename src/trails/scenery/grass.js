import { canvas, pixels } from '@hermretro/hermatic-engine/core/pixels'
import { floorAt, left, right } from '../atlas.js'
import { peach, red } from '../../art/brush.js'

// A few steps of the long road. Only the number of journeys through each
// stretch goes in the save. The same roots grow on the same side of it.
const stride = 32
export const patchAt = (x) => Math.floor((x - left) / stride)
export const patches = Math.ceil((right - left) / stride)
export const wearOf = (g) => g.wild?.lands?.get('road')?.state.wear
export const pressed = (wear, x) => (wear?.[patchAt(x)] ?? 0) >> 1

// Grass is on its own strip so a passing boot never means repainting the
// hillside, the bridge or the cabin. The wind still moves the taller stems.
export function meadow(origin = 0) {
  const plots = new Map()
  function plant(u, y, h) {
    const x = u + origin
    const n = patchAt(x)
    if (!plots.has(n)) plots.set(n, { x: left + n * stride, roots: [], stage: -1 })
    plots.get(n).roots.push([x, y, h])
  }
  function paint(ctx, g, ox, oy, width) {
    const wear = wearOf(g)
    for (const [n, plot] of plots) {
      const x = plot.x - ox
      if (x < -stride - 5 || x > width + 5) continue
      const stage = (wear?.[n] ?? 0) >> 1
      if (plot.stage !== stage) draw(plot, stage)
      ctx.drawImage(plot.image, x - 5, plot.top - oy)
    }
  }
  return { plant, paint }
}

function draw(plot, stage) {
  const ys = plot.roots.map(([, y]) => y)
  const top = Math.min(...ys) - 8
  const image = canvas(stride + 10, Math.max(...ys) - top + 7)
  const ctx = image.getContext('2d')
  ctx.translate(5 - plot.x, -top)
  const d = pixels(ctx)
  for (const [x, y, h] of plot.roots) {
    if (!stage || x % (stage === 1 ? 3 : 11) === 0) {
      d(red, x, y - h, 1, h)
      d(peach, x, y - h)
      if (h > 2) d(peach, x + 1, y - h - 1)
    } else {
      // The blade creases at its root, then lies along the ground.
      const tip = stage === 1 ? Math.ceil(h / 2) : 1
      d(red, x, y - tip, h, tip)
      d('#e59b68', x + 1, y - tip, h)
    }
  }
  if (stage)
    for (let x = plot.x; x < plot.x + stride; x++) {
      if (stage === 1 && Math.abs(x % 11) < 5) continue
      const y = floorAt(x)
      d('#aa6055', x, y, 1, 2 + stage)
      d(x % 7 ? '#e09a6d' : '#c08062', x, y, 1, stage)
      if (x % 13 === 1 || x % 13 === -1) d('#fbc082', x, y + 1, 3)
      if (stage > 1 && x % 19 === 0) d('#774354', x, y + 2, 3)
    }
  Object.assign(plot, { top, image, stage })
}
