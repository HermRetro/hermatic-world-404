import { brush } from '../../../art/brush.js'
import { arm } from '../parts/post.js'
import { drops } from '../parts/rain.js'
import { nightSky } from './night.js'
import { country, stills } from './index.js'

// Behind the train the land's own backdrop shows the country, cut off where the land ends. The rest of it,
// what goes over the roller at the tail and the bank below the rails, is a thing in the open.
// Round the train the old road and its horizon would show through the gap and over the roofs. The night of the
// train covers them and lets them in again step by step farther off, as far as the neighbours' lands allow.
const spare = { above: 130, left: 300, right: 200, below: 300 }
const fades = { above: 120, aside: 320, below: 64 }
const steps = 16

function ownSky(ctx, land, from, y, width, height) {
  const [left, right] = [land.left - spare.left, land.right + spare.right]
  const [top, foot] = [land.top - spare.above, land.bottom + spare.below]
  const pane = (x, v, w, h, alpha) => {
    if (x > from + width || x + w < from || v > y + height || v + h < y) return
    ctx.save()
    ctx.beginPath()
    ctx.rect(x, v, w, h)
    ctx.clip()
    ctx.globalAlpha = alpha
    nightSky(ctx, from, width)
    ctx.restore()
  }
  pane(left, top, right - left, foot - top, 1)
  for (let n = 0; n < steps; n++) {
    const alpha = 1 - (n + 0.5) / steps
    const [aside, above, below] = [fades.aside / steps, fades.above / steps, fades.below / steps]
    pane(left - (n + 1) * aside, top, aside, foot - top, alpha)
    pane(right + n * aside, top, aside, foot - top, alpha)
    pane(left, top - (n + 1) * above, right - left, above, alpha)
    pane(left, foot + n * below, right - left, below, alpha)
  }
}

const show = (ctx, land, from, to, w, t) => (w.reduced ? stills : country)(ctx, land, [from, to], t)

export function backdrop(ctx, { ox, W, land, w, t }) {
  nightSky(ctx, ox, W)
  show(ctx, land, Math.max(ox, land.left), Math.min(ox + W, land.right), w, t)
  arm(brush(ctx), land, ox, ox + W, w.reduced)
  drops(brush(ctx), land, ox, ox + W, t)
}

const kind = {
  always: true,
  layer: -30,
  paint(it, { ctx }, w, t) {
    const { land } = it
    const { width, height } = ctx.canvas
    const { e, f } = ctx.getTransform()
    const [from, y] = [Math.round(-e), Math.round(-f)]
    const to = from + width
    ctx.save()
    ctx.beginPath()
    ctx.rect(from, land.bottom, width, 400)
    ctx.rect(from, y, width, Math.max(0, land.top - y))
    ctx.rect(from, land.top, Math.max(0, land.left - from), land.bottom - land.top)
    ctx.rect(land.right, land.top, Math.max(0, to - land.right), land.bottom - land.top)
    ctx.clip()
    ownSky(ctx, land, from, y, width, height)
    if (from < land.right) {
      ctx.beginPath()
      ctx.rect(from, y, land.right - from, height)
      ctx.clip()
      if (w.reduced && from < land.left) country(ctx, land, [from, land.left], t)
      show(ctx, land, Math.max(from, w.reduced ? land.left : from), Math.min(to, land.right), w, t)
    }
    ctx.restore()
  },
}

/** Where the country goes on outside the squares of the land. */
export const outside = (land) => ({
  kind,
  id: 'country',
  era: 'now',
  x: land[0] + 3200,
  y: land[1] + 640,
  free: true,
  w: 7400,
  h: 700,
})
