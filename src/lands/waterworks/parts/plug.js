import { ink } from '../../../art/brush.js'
import { done } from '../../kit/parts/finds/done.js'
import { slide } from '../../kit/parts/movers/machinery.js'
import { size } from '../../kit/tiles.js'

// The rubber plug of the whole bath, as wide as a cart. It hangs on a chain that the lift can pull (`tackle` in
// parts/tackle.js). Once it is out it is put down beside the hole for good.
const R = Math.round
/** How high it has to be before it swings aside, and how far aside it is put down. */
export const height = 86
export const aside = 72
const across = 1.5
const falling = 70

const kind = {
  always: true,
  layer: -1,
  mark: (it) => (it.out ? null : 'left'),
  start(it, w) {
    it.out = w.meets(it)
    // How far it hangs over its hole, and since when it is on its way to the side.
    it.up = it.want = 0
    it.leaves = null
    it.wobble = 0
    if (!it.out) return
    Object.assign(it, { x: it.homeX + aside, y: it.homeY - size })
  },
  box: (it) => ({
    left: it.x - it.w / 2,
    right: it.x + it.w / 2,
    top: it.y - it.h,
    bottom: it.y,
    // Beside its hole nobody has to climb over it.
    ledge: it.out || it.leaves !== null,
  }),
  step(it, w, dt) {
    if (it.out) return
    if (w.meets(it)) return kind.start(it, w)
    const h = w.hero
    if (it.leaves === null) {
      const on = w.rests(h.ground, it)
      if (on && !it.stood) ((it.wobble = 1), w.noise('spring', it.x, it.y, { soft: true }))
      it.stood = on
      it.wobble = Math.max(0, it.wobble - dt * 1.4)
      const before = it.up
      it.up = Math.min(height, it.want)
      if (before < 2 && it.up >= 2) {
        // The hole breathes in for the first time in years.
        w.call('swallow', it.x, it.y, it, 300)
        w.puff({ x: it.x, y: it.y, wide: 28, vy: -36, count: 16, life: 0.8, colors: ['#a5f3ee', '#5fb7c6', '#cfeadb'] }) // prettier-ignore
      }
      if (it.up !== before) lift(it, w, it.homeX, it.homeY - it.up)
      if (it.up >= height) {
        it.leaves = w.time
        w.noise('clank', it.x, it.y - 30)
      }
      return
    }
    const part = Math.min(1, (w.time - it.leaves) / across)
    const x = it.homeX + aside * part * part * (3 - 2 * part)
    if (part === 1) it.up = Math.max(0, it.up - falling * dt)
    // Flat on the floor its top is one step high.
    lift(it, w, x, it.homeY - size * Math.min(1, part * 2) - Math.max(0, it.up - size))
    if (it.up > size || part < 1) return
    it.out = true
    lift(it, w, it.homeX + aside, it.homeY - size)
    w.call('thud', it.x, it.y, it, 300)
    w.puff({ x: it.x, y: it.y, wide: 34, vy: -14, count: 14, colors: ['#8d8aa6', '#5d5a78'] })
    done(w, it, { x: it.homeX, y: it.homeY })
  },
  paint(it, b, w) {
    const shake = it.wobble && !w.reduced ? R(it.wobble * 2 * Math.sin(w.time * 16)) : 0
    const [x, y] = [R(it.x) + shake, R(it.y - it.h)]
    const half = it.w / 2
    b.d(ink, x - half, y, it.w, it.h)
    for (let v = 1; v < it.h - 1; v++) {
      const side = half - 1 - R((v / it.h) * 6)
      b.d('#6d3945', x - side, y + v, 2 * side)
      b.d('#8a4d4c', x - side, y + v, R(side * 0.7))
    }
    b.d('#e79a7c', x - half + 1, y, it.w - 2, 2)
    b.d('#c57351', x - half + 1, y + 2, it.w - 2, 2)
    // The ring for the chain.
    b.disk(ink, x, y - 6, 8)
    b.disk('#ed965b', x, y - 6, 7)
    b.disk('#ffcc87', x - 1, y - 7, 5)
    b.disk('#10273a', x, y - 6, 4)
    b.d(ink, x - 7, y - 2, 14, 3)
    b.d('#a85c50', x - 6, y - 1, 12, 2)
    if (!it.out && it.up < 1) return
    seep(it, b, w)
  },
}

function lift(it, w, x, y) {
  if (!slide(w, it, x, y)) w.glide(it, x, y)
}

// What has always wanted to run off: one white thread over the edge into the dark.
function seep(it, b, w) {
  const [x, y] = [R(it.homeX) - 23, R(it.homeY) - size]
  b.d('#5fb7c6', x - 26, y, 26, 1)
  b.d('#cfeadb', x - 18, y, 18, 1)
  b.d('#cfeadb', x, y, 2, 3 * size)
  const run = w.reduced ? 0 : R(w.time * 90) % 12
  for (let v = -12 + run; v < 3 * size; v += 12)
    b.d('#5fb7c6', x, y + Math.max(0, v), 1, Math.min(5, v + 5))
}

/** `when` the signal it sets once it is out, `wide` squares; its square is the one left of its middle. */
export const plug = ({ when, wide = 4, ...more }) => ({
  kind,
  when,
  sets: when,
  w: wide * size,
  h: size,
  dx: size / 2,
  free: true,
  ...more,
})
