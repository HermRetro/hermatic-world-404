import { ink } from '../../../../art/brush.js'
import { done } from '../../../kit/parts/finds/done.js'
import { bar, dust, roofOver, rope } from '../../../kit/parts/movers/machinery.js'
import { toward } from '../../../kit/numbers.js'
import { size } from '../../../kit/tiles.js'
import { flown } from '../flags/grammar.js'
import { heap } from './art.js'

// The cargo. No flag means it, so nobody can call for it, but it goes along with everything that is not something
// else. It hangs in tackle from the roof and lies on the way down to the Bilge.
const R = Math.round
const pace = 34
const [rise, slack] = [4 * size, 9]
const wide = 9 * size
// Left, right and height of what stands on what, in squares.
const steps = [
  [0, 9, 2],
  [1, 7, 3],
  [3, 6, 4],
]

const boxesOf = (it) => {
  const left = R(it.x) - wide / 2
  return steps.map(([from, to, tall]) => ({
    left: left + from * size,
    right: left + to * size,
    top: R(it.y) - tall * size,
    bottom: R(it.y) - (tall === 2 ? 0 : (tall - 1) * size),
  }))
}
const within = (it, h) => Math.abs(h.x - it.x) < wide / 2 + 10 && h.y > it.y - rise && h.y < it.y + 20
// Whether there is room to stand over the lid.
const cleared = ({ land }) => {
  const it = land.things.find((one) => one.kind === pileKind)
  return !!it && it.homeY - it.y > 3 * size
}

const pileKind = {
  layer: 1,
  always: true,
  heavy: true,
  blocked: 'stop',
  start(it, w) {
    it.wish = 0
    it.speed = it.jolt = 0
    it.y = it.homeY
    it.high = [-52, 52].map((u) => roofOver(w, it.homeX + u, it.homeY - 7 * size, 12) ?? it.homeY - 240)
    // Lashed for good.
    if (w.kept(it)) it.y = it.homeY - rise
    it.woken = true
  },
  obey(it, w, order) {
    if (order.act !== 'up') return false
    if (!order.turned) it.wish = 1
    return true
  },
  told: (it, order) => (order.thing === 'she' ? 'piano' : 'freight'),
  unsaid: (it) => (it.wish = 0),
  box: boxesOf,
  step(it, w, dt) {
    // She woke up where it wants to lie.
    if (it.woken && within(it, w.hero)) it.y = it.homeY - rise
    it.woken = false
    const goal = it.homeY - (it.wish || w.kept(it) ? rise : 0)
    const rest = goal - it.y
    it.speed = toward(it.speed, Math.sign(rest) * Math.min(pace, Math.abs(rest) * 4 + 3), dt * 70)
    if (Math.abs(rest) < 0.3) it.speed = 0
    if (it.speed && !w.glide([[it, it.x, Math.abs(rest) < 0.6 ? goal : it.y + it.speed * dt]]))
      it.speed = 0
    const moved = it.homeY - it.y
    if (R(moved / 14) !== it.jolt) {
      it.jolt = R(moved / 14)
      w.noise('ratchet', it.x, it.y)
      if (it.jolt === 0) land(it, w)
    }
    // Something under it breathes.
    if (moved < 1 && w.ticks % 110 === it.beat)
      for (const side of [-1, 1])
        w.puff({ x: it.x + side * (wide / 2 + 3), y: it.y - 1, vy: -26, wide: 3, count: 3, life: 1.1 })
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    const image = heap()
    for (const [n, u] of [-52, 52].entries()) tackle(b, x + u, it.high[n], y - 3 * size, it, w)
    b.ctx.drawImage(image, x - wide / 2, y - image.height)
  },
}

function land(it, w) {
  w.call('thud', it.x, it.y, it, 240)
  dust(w, it.x, it.y, wide / 2, 18)
}

// A block under the roof and one at the net, and two ropes between them.
function tackle(b, x, from, to, it, w) {
  b.d(ink, x - 5, from, 11, 9)
  b.d('#6d3945', x - 4, from + 1, 9, 7)
  b.d('#ffcc87', x - 4, from + 1, 9, 1)
  const hum = !w.reduced && Math.abs(it.speed) > 4 && w.ticks % 6 < 3 ? 1 : 0
  for (const u of [-3, 3]) rope(b, x + u + (u > 0 ? hum : 0), from + 9, to - slack, R(it.y))
  b.d(ink, x - 5, to - slack - 2, 11, 8)
  b.d('#6b7ba6', x - 4, to - slack - 1, 9, 6)
  b.d('#a9b6cf', x - 4, to - slack - 1, 9, 1)
  b.d(ink, x - 1, to - slack + 6, 3, slack)
  if (!w.kept(it)) return
  // Four knots, one from each of them. It stays there.
  for (const v of [16, 21]) {
    bar(b, ink, x - 6, from + v, x + 6, from + v + 3, 5)
    bar(b, '#e17c50', x - 5, from + v + 1, x + 5, from + v + 3, 2)
  }
}

/** The pile; its square is the one over its middle. Everything but one thing is what it goes by. */
export const pile = (more) => ({
  kind: pileKind,
  obeys: 'freight',
  by: ['hall'],
  w: wide,
  h: 4 * size,
  beat: 40,
  ...more,
})

const ringKind = {
  touchedBy: {bobbin:true},
  layer: 0,
  reach: 14,
  // Under the pile there is nothing to be had.
  prompt: (it, w) => (it.pulled || !cleared(it) ? null : 'Pull'),
  start(it, w) {
    it.pulled = w.kept(it)
  },
  use(it, w) {
    if (it.pulled || !cleared(it)) return null
    it.pulled = true
    w.keep(it.land.things.find((one) => one.kind === pileKind))
    done(w, it, { x: it.x, y: it.y })
    w.noise('chain', it.x, it.y)
    return 'operate'
  },
  paint(it, b) {
    if (it.pulled) return
    const [x, y] = [R(it.x), R(it.y)]
    b.d(ink, x - 8, y - 3, 17, 3)
    b.d('#a9b6cf', x - 7, y - 2, 15, 1)
    for (const u of [-5, 3]) b.d(ink, x + u, y - 8, 3, 6)
    b.d(ink, x - 4, y - 9, 9, 3)
    b.d('#dfe3da', x - 3, y - 8, 7, 1)
  },
}

/** The ring in the lid. It can be pulled as soon as the pile is out of the way, and then `sets`. */
export const lidRing = (more) => ({ kind: ringKind, w: 18, h: 8, ...more })

/** Whether the crew of a mast has been told to go up with everything else. */
export const uplifted = (it) => {
  const { order } = it.obeyed ?? {}
  return Number(!!order?.except && order.act === 'up' && !order.turned && !!flown(it.land, it.mast))
}
