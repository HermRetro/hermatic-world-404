import { ink } from '../../../art/brush.js'
import { sided } from '../../kit/parts/creatures/art.js'
import { startling } from '../../kit/parts/creatures/being.js'
import { done } from '../../kit/parts/finds/done.js'
import { still } from '../../kit/paint/decor.js'
import { size } from '../../kit/tiles.js'
import { puffin } from '../look/puffins.js'
import { grey, sitting, upright } from '../look/tibb.js'
import { marked } from './visitor/prints.js'
import { flown } from './flags/grammar.js'

// Tibb lays planks and cannot bear chatter. A line without a word on it wakes one of his eyes, and then she has to
// say nothing as well: sit, until he is sure of it. Every movement of hers is a word to him.
const R = Math.round
// Until he is sure, in seconds, from one eye to standing up.
const sure = 4
const pace = 34
// The bench is so high, and so far from the middle of it he sits.
const [seat, aside] = [13, 8]

const bench = still(52, 30, (b, w, h) => {
  const x = w / 2
  for (const u of [-20, 14]) {
    b.d(ink, x + u, h - 13, 6, 13)
    b.d('#6d3945', x + u + 1, h - 13, 4, 12)
    b.d('#9f514b', x + u + 1, h - 13, 1, 12)
  }
  b.d(ink, x - 25, h - seat - 5, 50, 7)
  b.d('#c57351', x - 24, h - seat - 4, 48, 5)
  b.d('#ffcc87', x - 24, h - seat - 4, 48, 1)
  b.d('#9f514b', x - 24, h - seat, 48, 1)
  for (const u of [-17, 16]) b.d('#41234b', x + u, h - seat - 2, 2, 1)
})

function hammer(b, x, y, dir, up) {
  const d = sided(b, x, y, dir)
  if (up) {
    d(ink, 5, -22, 3, 12)
    d('#d48a59', 6, -21, 1, 10)
    d(ink, 2, -27, 9, 6)
    d('#a9b6cf', 3, -26, 7, 4)
  } else {
    d(ink, 6, -11, 12, 3)
    d('#d48a59', 6, -10, 11, 1)
    d(ink, 16, -14, 6, 9)
    d('#a9b6cf', 17, -13, 4, 7)
  }
}

// The ground under him, or null over the shaft of the Rope Walk.
function rock(w, x, y) {
  for (let v = -24; v < 24; v++) if (w.plane.filled(R(x), R(y) + v, R(y) + v + 1)) return R(y) + v
  return null
}
const silent = (it, w) => flown(it.land, it.mast)?.read?.nothing === true
const moving = (h) => Math.abs(h.vx) > 4 || !h.ground || !!h.hold

const does = {
  sleep(it, w, dt, h) {
    const near = Math.abs(h.x - it.x) < 12 * size && Math.abs(h.y - it.y) < 7 * size
    it.eye = near && silent(it, w) && w.time - it.shut > 1
    if (!it.eye || moving(h)) {
      // He had begun to believe her.
      if (it.trust > 0.4) {
        it.shut = w.time
        w.noise('sigh', it.x, it.y - 12)
      }
      it.trust = 0
      return
    }
    // Sitting beside him, or the wet outline of two perfectly still feet.
    const goal = h.sit > 0.3 || marked(w,it.x+13,it.y) ? sure : 1
    it.trust = Math.min(Math.max(it.trust, goal), it.trust + dt)
    if (it.trust < sure) return
    it.does = 'rise'
    it.since = w.time
    w.noise('sigh', it.x, it.y - 14)
  },
  rise(it, w) {
    if (w.time - it.since < 1.1) return
    it.does = 'go'
  },
  go(it, w, dt) {
    const goal = it.fence.x + it.fence.w / 2 + 9
    it.at = Math.max(goal, it.at - pace * dt)
    if (Math.floor(it.at / 9) !== Math.floor((it.at + pace * dt) / 9))
      w.noise('step wood', it.at, it.y, { soft: true })
    if (it.at > goal) return
    it.does = 'work'
    it.since = w.time
    it.blows = 0
  },
  // Two blows to a board, and it goes.
  work(it, w) {
    const age = w.time - it.since
    if (age > (it.blows + 1) * 0.55 + Math.floor(it.blows / 2) * 0.7) {
      it.blows++
      w.call('clank', it.at - 8, it.y - 10, it, 180)
      if (it.blows % 2 === 0) it.fence.loose = it.blows / 2
    }
    if (it.fence.fallen.at(-1) < 1) return
    done(w, it, { x: it.fence.x, y: it.fence.y - 20 })
    it.does = 'look'
    it.since = w.time
  },
  // He looks along what he has laid, and goes back to where it is quiet.
  look(it, w) {
    if (w.time - it.since > 3) it.does = 'back'
  },
  back(it, w, dt) {
    it.at = Math.min(it.x - aside, it.at + pace * dt)
    if (it.at === it.x - aside) it.does = 'rest'
  },
  rest() {},
}

const tibbKind = {
  layer: 1,
  always: true,
  start(it, w) {
    it.at = it.x - aside
    it.foot = it.y
    it.flies = false
    it.does = w.on(it.land, it.sets) ? 'rest' : 'sleep'
    it.trust = it.since = it.blows = 0
    it.shut = -9
    it.eye = false
  },
  hear(it, w, { name }) {
    // Not him. He hears nothing but talk.
    if (it.does !== 'sleep' || !startling.has(name)) return
    it.trust = 0
    it.shut = w.time
  },
  step(it, w, dt) {
    it.fence ??= it.land.things.find((one) => one.id === it.land.id + '/' + it.lays)
    if (it.does !== 'rest' && it.does !== 'sleep') {
      const foot = rock(w, it.at, it.foot)
      it.flies = foot === null
      it.foot = foot ?? it.foot
    }
    does[it.does](it, w, dt, w.hero)
  },
  paint(it, b, w, t) {
    const [x, y] = [R(it.x), R(it.y)]
    bench(b.ctx, x, y)
    const seated = y - seat - 4
    if (it.does === 'sleep' || it.does === 'rest') {
      const breath = w.reduced || it.eye ? 0 : R((Math.sin(t * 1.1) + 1) * 0.6)
      const mood = it.does === 'rest' || it.trust > 2.6 ? 'awake' : it.eye ? 'eye' : 'asleep'
      sitting[mood](b, x - aside, seated + breath, it.does === 'rest' ? -1 : 1)
      if (mood === 'asleep') snoring(b, x, seated, w, t)
      hammer(b, x + 4, seated + 9, 1, false)
      if (it.eye) for (let n=0;n<Math.floor(it.trust);n++)
        b.d('#fff3bb',x+15-4*n,seated+1,2,2)
      return
    }
    const rising = it.does === 'rise'
    const dir = it.does === 'back' ? 1 : -1
    const age = w.time - it.since
    const walks = (it.does === 'go' || it.does === 'back') && !w.reduced
    // He stands on his bench first, and thinks about it.
    const foot = rising ? seated : it.foot
    if (it.flies) {
      const beat = w.reduced ? 0 : Math.floor(t * 9) % 2
      return puffin(b, it.at, foot - 9 - beat * 3, dir, beat ? 'wings' : 'stand', { dye: grey })
    }
    const d = sided(b, it.at, foot, dir)
    const lift = walks ? Math.floor(it.at / 5) % 2 : 2
    for (const [n, u] of [-3, 1].entries()) {
      d(ink, u - 1, -3 - (lift === n ? 2 : 0), 5, 4)
      d('#efa855', u, -2 - (lift === n ? 2 : 0), 3, 1)
    }
    upright(b, it.at, foot - 2, dir)
    const swing = it.does === 'work' && age % 0.55 < 0.36
    hammer(b, it.at, foot, dir, it.does !== 'work' || swing)
  },
}

// Three little bubbles of sleep, one after the other.
function snoring(b, x, y, w, t) {
  if (w.reduced) return
  const age = (t * 0.45) % 1
  for (let n = 0; n < 3; n++) {
    const u = age * 3 - n * 0.6
    if (u < 0 || u > 1.4) continue
    b.disk('#a9b6cf', x + 6 + n * 5 + u * 3, y - 9 - u * 9 - n * 3, 1 + (n > 1 ? 1 : 0))
  }
}

/** He sits on his bench until nobody says anything. `mast` is the line he watches, `lays` the fence he takes down. */
export const tibb = ({ ...more }) => ({ kind: tibbKind, w: 52, h: 34, ...more })
