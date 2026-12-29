import { brush } from '../../../art/brush.js'
import { wires } from '../behind/wire.js'
import { folk } from '../behind/folk.js'
import { cowHat } from '../parts/cow-hat.js'
import { farLamp } from '../parts/far-lamp.js'
import { arm } from '../parts/post.js'
import { drops } from '../parts/rain.js'
import { nightSky } from './night.js'
import { country, stills } from './index.js'

// The night of the train goes on past the squares of the land on every side, and the country with it: over the
// roller at the tail, and as a bank below the rails. Farther off the old road comes in again step by step.
export const beyond = { left: 300, top: 130, right: 200, bottom: 300, fades: true }
const fades = { above: 120, aside: 320, below: 64 }
const steps = 16

/** Four rows of panes round the train, each letting through a little more of the road than the one before. */
function fading(ctx, land, { ox, oy, W, H }) {
  const [left, right] = [land.left - beyond.left, land.right + beyond.right]
  const [top, foot] = [land.top - beyond.top, land.bottom + beyond.bottom]
  const pane = (x, y, w, h, alpha) => {
    if (x > ox + W || x + w < ox || y > oy + H || y + h < oy) return
    ctx.save()
    ctx.beginPath()
    ctx.rect(x, y, w, h)
    ctx.clip()
    ctx.globalAlpha = alpha
    nightSky(ctx, ox, W)
    ctx.restore()
  }
  const [aside, above, below] = [fades.aside / steps, fades.above / steps, fades.below / steps]
  for (let n = 0; n < steps; n++) {
    const alpha = 1 - (n + 0.5) / steps
    pane(left - (n + 1) * aside, top, aside, foot - top, alpha)
    pane(right + n * aside, top, aside, foot - top, alpha)
    pane(left, top - (n + 1) * above, right - left, above, alpha)
    pane(left, foot + n * below, right - left, below, alpha)
  }
}

/** What a land shows behind it. `far(ctx, scene)` paints whatever is farther away than the country. */
export const backdrop = (far) => (ctx, scene) => {
  const { ox, oy, W, H, land, w, t } = scene
  const to = Math.min(ox + W, land.right)
  nightSky(ctx, ox, W)
  // The country comes out from behind the curtain at the front (`parts/portal.js`); before that there is only the night.
  ctx.save()
  ctx.beginPath()
  ctx.rect(ox, oy, Math.max(0, to - ox), H)
  ctx.clip()
  far(ctx, scene)
  // What runs over the roller at the tail goes by even where the rest of the country stands in stills.
  if (!w.reduced) country(ctx, land, [ox, to], t)
  else {
    if (ox < land.left) country(ctx, land, [ox, land.left], t)
    stills(ctx, land, [Math.max(ox, land.left), to])
  }
  const b = brush(ctx)
  wires(b, scene)
  farLamp(ctx, land)
  cowHat(ctx, land, ox, ox + W, w.reduced)
  folk(b, scene)
  arm(b, land, ox, ox + W, w.reduced)
  ctx.restore()
  drops(b, land, ox, ox + W, t)
}

const kind = {
  always: true,
  layer: -30,
  paint(it, { ctx }) {
    const { width: W, height: H } = ctx.canvas
    const { e, f } = ctx.getTransform()
    fading(ctx, it.land, { ox: Math.round(-e), oy: Math.round(-f), W, H })
  },
}

/** Where the night of the train goes over into the hour of the road. */
export const outskirts = (land) => ({
  kind,
  id: 'outskirts',
  era: 'now',
  x: land[0] + 3200,
  y: land[1] + 640,
  free: true,
  w: 7400,
  h: 700,
})
