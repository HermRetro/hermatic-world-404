import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../../art/brush.js'

// The Arrow asleep: an hourglass, four squares by six, out of the same pale stuff and as scuffed. Its upper
// edge is flat, and dust has settled there. The middle of that edge is at 0, 0.
const ink = '#11172f'
const [edge, dark, pale, light] = ['#605878', '#a9a2c0', '#c9c8dc', '#f7f7ea']
const [sand, bright] = ['#c9a08a', '#ffcc87']
export const [wide, tall] = [64, 96]
const plate = 11
const neck = 48
const deep = neck - plate

/** Half the width of the glass, so many pixels from its neck. */
const half = (v) => Math.round(2 + 21 * Math.sin((Math.min(1, v / (deep - 7)) * Math.PI) / 2))

let image = null
function drawn() {
  image = canvas(wide, tall)
  const b = brush(image.getContext('2d'))
  b.ctx.translate(wide / 2, 0)
  for (let v = 0; v < deep; v++)
    for (const y of [neck - 1 - v, neck + v]) {
      const u = half(v)
      b.d(ink, -u - 3, y, 2 * u + 6, 1)
      b.d('#242644', -u, y, 2 * u, 1)
      b.d(edge, -u, y, 2, 1)
      if (v > 6) b.d(pale, -u + 4, y, 2, 1)
    }
  // Two posts hold the plates apart.
  for (const u of [-29, 24]) {
    b.d(ink, u - 1, plate, 7, tall - 2 * plate)
    b.d(dark, u, plate, 5, tall - 2 * plate)
    b.d(light, u, plate, 2, tall - 2 * plate)
    for (const v of [neck - 2, neck + 17]) b.d(edge, u, v, 5, 2)
  }
  for (const y of [0, tall - plate]) {
    b.d(ink, -32, y, 64, plate)
    b.d(pale, -31, y + 1, 62, plate - 2)
    b.d(light, -31, y + 1, 62, 3)
    b.d(dark, -31, y + plate - 4, 62, 2)
    for (const u of [-20, 3, 17]) b.d(edge, u, y + 5, 9, 1)
  }
  // One of the things that have settled on it.
  b.disk(ink, 21, tall - 7, 4)
  b.disk(dark, 21, tall - 7, 3)
  b.disk(edge, 21, tall - 7, 1)
  return image
}

/** `run` from 0 to 1 is how much has run through, `falls` whether it still does, `narrow` how far it is turned. */
export function drawHourglass(b, x, y, { run = 0, falls = true, narrow = 1, t = 0 } = {}) {
  image ??= drawn()
  const { ctx } = b
  ctx.save()
  ctx.translate(Math.round(x), Math.round(y))
  ctx.scale(narrow, 1)
  ctx.drawImage(image, -wide / 2, 0)
  const most = 25
  const above = Math.round((1 - run) * most)
  for (let v = 0; v < above; v++)
    b.d(v === above - 1 ? bright : sand, 2 - half(v), neck - 1 - v, 2 * half(v) - 4, 1)
  const below = Math.round(run * most)
  for (let v = 0; v < below; v++) {
    const u = half(deep - 1 - v) - 3
    b.d(v === below - 1 ? bright : sand, -u, tall - plate - 1 - v, 2 * u, 1)
  }
  if (falls && above) {
    const long = tall - plate - below - neck
    b.d(sand, 0, neck, 1, long)
    for (let v = Math.floor(t * 30) % 7; v < long; v += 7) b.d(bright, 0, neck + v, 1, 2)
  }
  ctx.restore()
}
