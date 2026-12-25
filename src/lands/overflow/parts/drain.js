import { ride } from '../../kit/parts/rides/ride.js'
import { ink } from '../../../art/brush.js'

// Where the bath water of the works above goes: a pipe through the rock and a white fall, right through the
// valley into the basin. In front of it hangs a chain of paddles, which stands still until there is water.
const R = Math.round
const water = ['#dff7f4', '#a5f3ee', '#5fb7c6', '#2f7f97']
const wide = 34
const apart = 56

// It falls as far as the water stands in the basin, and that far the chain hangs too.
function drops(it) {
  const [{ x, y }] = it.ends
  const foot = it.bath ? Math.max(y, it.bath.level + 3) : y
  return { x, foot, head: it.head }
}

function fallen(it, b, w, t) {
  const { x, foot, head } = drops(it)
  const { ctx } = b
  const { f } = ctx.getTransform()
  const from = Math.max(head, -f - 8)
  const to = Math.min(foot, ctx.canvas.height - f + 8)
  if (to <= from) return
  const left = x - wide / 2
  ctx.save()
  ctx.globalAlpha = 0.5
  b.d(water[2], left, from, wide, to - from)
  ctx.globalAlpha = 0.75
  const flow = w.reduced ? 0 : t * 260
  for (let n = 0; n < 9; n++) {
    const u = left + ((n * 13) % wide)
    const long = 18 + ((n * 7) % 5) * 9
    const every = 90 + n * 5
    for (let v = from - ((((from - flow - n * 31) % every) + every) % every); v < to; v += every) {
      const a = Math.max(from, v)
      const z = Math.min(to, v + long)
      if (z > a) b.d(water[n % 3], u, a, n % 4 ? 2 : 4, z - a)
    }
  }
  ctx.globalAlpha = 0.9
  b.d(water[1], left - 1, from, 1, to - from)
  b.d(water[1], left + wide, from, 1, to - from)
  // It breaks where it comes down.
  for (let n = 0; n < 12; n++) {
    const u = (w.reduced ? n * 0.083 : (t * 1.5 + n * 0.083) % 1) * 12
    b.d(water[n % 2], left - 6 + n * 4, foot - u * (1 - u / 12) * 3, 3, 2)
  }
  ctx.restore()
}

// Without water the paddles hang folded along the chain, and nobody takes them for steps.
function paddles(it, b, wet) {
  const { x, foot, head } = drops(it)
  const { f } = b.ctx.getTransform()
  const [from, to] = [Math.max(head, -f - 8), Math.min(foot + 6, b.ctx.canvas.height - f + 8)]
  b.d(ink, x - 1, from, 3, to - from)
  b.d('#605878', x, from, 1, to - from)
  const run = R(it.turned ?? 0) % apart
  for (let v = foot - (((foot - from) / apart + 1) | 0) * apart - run; v < to; v += apart) {
    if (v < from) continue
    if (!wet) {
      b.d(ink, x + 1, v - 1, 6, 17)
      b.d('#5d4c6c', x + 2, v, 4, 15)
      b.d('#7a6480', x + 2, v, 1, 15)
      continue
    }
    b.d(ink, x - 11, v - 1, 23, 6)
    b.d('#a58a97', x - 10, v, 21, 3)
    b.d('#fff3d6', x - 10, v, 21, 1)
  }
}

/** Up on a paddle and down with the water. Both only while there is any. */
export const drain = ride({
  w: 40,
  h: 40,
  rooted: true,
  word: (it, which) => (which ? 'Slide' : 'Climb'),
  stance: 'stand',
  bare: true,
  pull: 0.2,
  bore: { w: 48, h: 52, open: true },
  run: 'water',
  stride: 80,
  aboard: (it) => (it.trip.stance = it.way > 0 ? 'stand' : 'sit'),
  start(it) {
    it.head = it.land.top
    it.bath = it.land.things.find((one) => one.name === 'basin')
    it.turned = 0
  },
  step(it, w, dt) {
    if (w.meets(it) && !w.reduced) it.turned += 62 * dt
  },
  live(it, b, w, t) {
    if (w.meets(it)) fallen(it, b, w, t)
    paddles(it, b, w.meets(it))
  },
})
