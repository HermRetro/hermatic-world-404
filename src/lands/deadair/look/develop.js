import { developed } from '../channels.js'
import { calmAt } from '../places.js'
import { bar, circles } from './screen.js'

// Whoever stands sees no ground. What the programme has behind it comes up in its place, over the whole picture: a
// sun as large as a house, a street, a moor. So every place has a picture of its own for somebody who stops.
const grain = 8

/** The parts of the picture with snow in them, in runs of its small squares. */
function* snowy(scene) {
  const { ox, oy, W, H, land } = scene
  const bottom = Math.min(oy + H, land.bottom)
  const lamps = circles(scene)
  const through = bar(scene)
  const cleared = (y) => through && y > through.top + 13 && y < through.bottom - 13
  const free = (x, y) =>
    cleared(y) || calmAt(x, y) || lamps.some((one) => Math.hypot(x - one.x, y - one.y) < one.r)
  const left = Math.floor(ox / grain) * grain
  for (let y = Math.floor((oy - 4) / grain) * grain + 4; y < bottom; y += grain) {
    let from = null
    for (let x = left; x < ox + W + grain; x += grain) {
      const snow = x < ox + W && !free(x + 4, y + 4)
      if (snow) from ??= x
      else if (from !== null) {
        yield [from, y, x - from, grain]
        from = null
      }
    }
  }
}

/** Paints the far picture over the ground once that has dissolved. */
export function develop(ctx, scene) {
  const { land, w } = scene
  // Where the colour runs out over the land, the ground comes with it.
  if (!developed(land, w) || land.state.spreads || w.on(land, 'colour')) return
  const parts = [...snowy(scene)]
  // Where it is calm there is nothing to be painted, and the picture behind it costs most of all.
  if (!parts.length) return
  ctx.save()
  ctx.beginPath()
  for (const part of parts) ctx.rect(...part)
  ctx.clip()
  land.look.backdrop(ctx, scene)
  ctx.restore()
}
