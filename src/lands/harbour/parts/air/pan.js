import { pan } from '../../../kit/parts/movers/pan.js'
import { toward } from '../../../kit/numbers.js'
import { done } from '../../../kit/parts/finds/done.js'
import { ink } from '../../../../art/brush.js'
import { balloon, tarpaulin } from '../../look/silk.js'
import { isBalloon, tie, tiedTo } from './balloon.js'

// A deck under a moored balloon. What the rings on its neck say it lifts, and what is tied to it lifts as well.
const R = Math.round
const most = 3
const pace = 60
const between = 40

const rings = (it, w) => (w.kept(it) ? 3 : it.draft > 0 ? 2 : 1)

// The balloon stands over the middle of the deck and leans to where she stands.
function moored(it, b, w, t) {
  const [x, top] = [R(it.x), R(it.y) - it.h]
  const still = w.reduced ? 0 : 1
  const shiver = it.shiver > 0 ? Math.sin(t * 50) * it.shiver * 2 * still : 0
  const neck = [R(x + Math.sin(t * 0.8) * 2 * still + shiver), top - between]
  for (const side of [-1, 1]) {
    const from = x + side * (it.w / 2 - 6)
    b.line(ink, from, top, neck[0] + side * 3, neck[1] + 2, 3)
    b.line('#d48a59', from, top, neck[0] + side * 3, neck[1] + 2, 1)
    b.d(ink, from - 3, top - 3, 7, 4)
    b.d('#6b7ba6', from - 2, top - 2, 5, 2)
  }
  // A gust buys a second ring for one ascent. The crate still weighs one.
  const filling = it.draft > 0 && !w.kept(it)
  balloon(b, neck[0], neck[1], filling ? 23 : 20, 17, filling ? 2 : 1)
  if (filling) b.d('#a5f3ee', neck[0] - 2, neck[1] + 3, 5, 2)
  if (it.cover > 0.02) tarpaulin(b, neck[0], neck[1] - 42, 24, 44, it.cover)
  // Somebody has tied a second one to it for good, of two rings, so that the crate may stay where it is.
  if (!w.kept(it)) return
  const at = x + it.w / 2 - 12
  b.line('#ffcc87', at, top, at + 3, top - 30, 1)
  b.d(ink, at - 2, top - 3, 5, 4)
  b.d('#ffcc87', at - 1, top - 2, 3, 2)
  balloon(b, R(at + 3 + Math.sin(t * 1.3) * still), top - 30, 12, 13, 2)
}

/** `low` and `high` are the signals of the cords that pull it to its stops; everything else as for a `pan`. */
export function balloonPan({ id, low, high, ...more }) {
  const [it, ...crew] = pan({
    id,
    lift: (one, w) => rings(one, w) + tiedTo(one).length,
    beads: false,
    chains: null,
    raise: (w, one) => one.wish > 0 || w.on(one.land, high),
    lower: (w, one) => one.wish < 0 || w.on(one.land, low),
    obeys: 'balloon',
    ...more,
  })
  const base = it.kind
  const kind = {
    ...base,
    reach: 10,
    toolPoint: (one) => ({x:one.x,y:one.y-one.h-16}),
    acceptsTool: (one,w) => !w.kept(one),
    touchedBy: {
      umbrella(one,w) {
        one.draft = 5
        w.call('blow', one.x, one.y - between, one, 100)
      },
    },
    start(one, w) {
      one.tied = []
      one.draft = 0
      one.shiver = one.last = one.wish = one.cover = 0
      one.pace = pace
      one.veiled = false
      base.start(one, w)
    },
    step(one, w, dt) {
      one.draft = Math.max(0, one.draft - dt)
      base.step(one, w, dt)
      one.shiver = toward(one.shiver, 0, dt * 1.6)
      one.cover = toward(one.cover, one.veiled ? 1 : 0, dt * 2)
      const on = w.rests(w.hero.ground, one)
      // Whoever steps on it feels that it nearly goes.
      if (on !== one.last) {
        if (on) one.shiver = 1
        one.last = on
      }
      if (on && one.end < 0 && one.rise) done(w, one)
    },
    seat: (one, balloonOnIt) => [
      R(one.x) - one.w / 2 + 12 + 14 * Math.max(0, one.tied.indexOf(balloonOnIt)),
      R(one.y) - one.h + 1,
    ],
    prompt: () => null,
    wants: (one, w, load) => (isBalloon(load) && tiedTo(one).length < most ? 'Tie' : null),
    use: (one, w) => tie(one, w),
    // BALLOON UP and NOT UP: whatever lies on it.
    obey(one, w, order) {
      const way = order.turned ? -1 : 1
      if (order.act === 'up') one.wish = way
      if (order.act === 'hold') one.pace = way > 0 ? 0 : pace
      if (order.act === 'where') one.veiled = way < 0
      return true
    },
    told: (one, order) => (order.act === 'where' && order.turned ? 'pan' : null),
    unsaid(one) {
      one.wish = 0
      one.pace = pace
      one.veiled = false
    },
    paint(one, b, w, t) {
      moored(one, b, w, t)
      base.paint(one, b, w, t)
    },
  }
  return [{ ...it, kind }, ...crew]
}
