import { bent, once } from '../../kit/behind/marks.js'
import { speck } from '../../kit/paint/raster.js'
import { indoors } from '../fog.js'
import { bare } from './glow.js'

// Two poles with a knob on each, far off in the fog and behind the sea of it. Nothing else about them can be made
// out. From hill to hill they are of another height, and never as far apart as before; but nobody has ever seen
// them move, because they only do it on the side she turns her back to.
const R = Math.round
const sides = ['left', 'right']
const long = 520
const knob = 13
/** Pixels a second they grow or sink, and seconds they need to lean over to the other side. */
const [grows, leans] = [26, 7]
const apart = (land, side, salt) => speck(land.kept.hill + 1, side === 'left' ? 3 : 4, salt)
const nearer = (a, b, by) => a + Math.max(-by, Math.min(by, b - a))

/** Once a step: whatever stands on the side she does not look to may stir a little. */
export function stir(land, w, dt) {
  const { state } = land
  const h = w.hero
  const goalOf = (side) => ({
    tall: 74 * apart(land, side, 31) - 30,
    // They lean over to have a look, more and more, and straighten up again after a while.
    lean:
      26 * Math.sin((state.leaning ?? 0) + (side === 'left' ? 0 : 2)) + 30 * apart(land, side, 32) - 15,
  })
  state.leaning = (state.leaning ?? 0) + dt / leans
  state.posts ??= { left: goalOf('left'), right: goalOf('right') }
  for (const side of sides) {
    const seen = h.dir < 0 === (side === 'left') && !indoors(h)
    if (seen) continue
    const post = state.posts[side]
    const goal = goalOf(side)
    // Without motion they are simply somewhere else the next time she looks.
    const pace = w.reduced ? 1e3 : dt
    post.tall = nearer(post.tall, goal.tall, grows * pace)
    post.lean = nearer(post.lean, goal.lean, 0.6 * grows * pace)
  }
}

const pictures = new Map()
function picture(tone, rim) {
  const key = tone + rim
  if (!pictures.has(key))
    pictures.set(key, {
      pole: once(22, long, ({ d }) => {
        for (let v = 0; v < long; v++) {
          const r = 5.5 + 2.8 * Math.min(1, v / 330)
          d(rim, 11 - r - 1, v, 2)
          d(tone, 11 - r + 1, v, 2 * r - 1)
        }
      }),
      head: once(2 * knob + 3, 2 * knob + 3, ({ disk }) => {
        disk(rim, knob, knob, knob)
        disk(tone, knob + 1, knob + 1, knob - 0.5)
      }),
    })
  return pictures.get(key)
}

/** `pairs` are `[x, height, lean]` of each, in pixels of the layer. */
export function posts({ tone, rim, pairs, period = 1280 }) {
  return bare(({ ctx, d }, s) => {
    const { w } = s
    const { posts: now } = w.lands.get('samehill').state
    if (!now) return
    const h = w.hero
    const { pole, head } = picture(tone, rim)
    const middle = (s.left + s.right) / 2
    const attends = h.sit > 1 || h.ride?.bench
    for (const [x0, tall0, lean0] of pairs)
      for (
        let x = x0 + period * Math.floor((s.left - 120 - x0) / period);
        x < s.right + 120;
        x += period
      ) {
        if (x < s.left - 120) continue
        // Between left and right one becomes the other, so that nothing jumps when she walks past below.
        const u = Math.max(0, Math.min(1, (x - middle) / 160 + 0.5))
        const mix = (name) => now.left[name] * (1 - u) + now.right[name] * u
        const [tall, lean] = [R(tall0 + mix('tall')), lean0 + mix('lean')]
        const y = s.foot - tall
        bent(ctx, pole(), x - 11, y, (v) => lean * Math.max(0, 1 - v / (tall + 90)) ** 1.8)
        const [hx, hy] = [R(x + lean), y - 4]
        ctx.drawImage(head(), hx - knob, hy - knob)
        if (!attends) continue
        // A pale edge on the side that is towards her, as on something wet and round.
        const side = Math.sign(middle - x) || 1
        for (let v = -9; v <= 9; v++)
          d(rim, hx + side * R(Math.sqrt(110 - v * v)) - (side > 0 ? 3 : 0), hy + v, 3)
      }
  })
}
