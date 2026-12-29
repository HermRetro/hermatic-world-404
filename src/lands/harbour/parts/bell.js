import { ink } from '../../../art/brush.js'
import { done } from '../../kit/parts/finds/done.js'
import { ring } from '../../kit/ring.js'
import { chain, spring } from '../../kit/parts/movers/machinery.js'
import { toward } from '../../kit/numbers.js'
import { still } from '../../kit/paint/decor.js'
import { size } from '../../kit/tiles.js'

const R = Math.round
// So far the stud stands out of the rock, and so wide must be whatever drives it in. She and a crate do not count.
const high = 11
const broad = 6 * size

/** The lower edge of the widest thing over a place, or null. */
function over(w, it) {
  let foot = null
  for (const box of w.boxes) {
    if (box.right - box.left < broad || box.left > it.x || box.right < it.x || box.ledge) continue
    if (box.bottom > it.y - 40 && box.bottom <= it.y + 2) foot = Math.max(foot ?? -Infinity, box.bottom)
  }
  return foot
}

const studKind = {
  layer: 2,
  start(it, w) {
    it.out = w.on(it.land, it.sets) ? 1 : high
    it.dip = 0
  },
  step(it, w, dt) {
    const h = w.hero
    const stands = h.ground && Math.abs(h.x - it.x) < 9 && Math.abs(h.y - it.y) < 3
    if (stands && !it.dip && it.out > 1) w.noise('clank', it.x, it.y, { soft: true })
    // Under her it gives a little and no more.
    it.dip = toward(it.dip, stands ? 2 : 0, dt * 20)
    if (w.on(it.land, it.sets)) return
    const foot = over(w, it)
    it.out = foot === null ? toward(it.out, high, dt * 30) : Math.max(1, Math.min(it.out, it.y - foot))
    if (it.out > 1) return
    done(w, it, { x: it.x + 24, y: it.y })
    w.call('thud', it.x, it.y, it, 420)
  },
  paint(it, b) {
    const [x, y] = [R(it.x), R(it.y)]
    const up = Math.max(1, R(it.out - it.dip))
    // Its rod goes under the plate and on to the lid.
    b.d(ink, x - 9, y - 1, 32, 4)
    b.d('#6b7ba6', x - 8, y, 30, 2)
    b.d(ink, x - 5, y - up - 2, 10, up + 2)
    b.d('#6b7ba6', x - 4, y - up - 1, 8, up + 1)
    b.d('#a9b6cf', x - 4, y - up - 1, 3, up + 1)
    b.d(ink, x - 7, y - up - 4, 14, 5)
    b.d('#a9b6cf', x - 6, y - up - 3, 12, 3)
    b.d('#dfe3da', x - 6, y - up - 3, 12, 1)
  },
}
/** An iron stud in the rock. Only something as wide as a house drives it in, and then it stays. */
export const stud = (options) => ({ kind: studKind, w: 18, h: 14, ...options })

const cast = still(46, 44, (b, w, h) => {
  const [x, y] = [w / 2, h - 5]
  for (let v = 0; v < 32; v++) {
    const half = R(v < 6 ? 5 + v * 0.8 : 10 + ((v - 6) / 26) ** 2.4 * 9)
    b.d(ink, x - half - 1, y - 32 + v, 2 * half + 2, 1)
    b.d('#8a5a4c', x - half, y - 32 + v, 2 * half, 1)
    b.d('#c57351', x - half, y - 32 + v, R(half * 1.3), 1)
    b.d('#ffcc87', x - half + 2, y - 32 + v, 2, 1)
  }
  for (const v of [9, 11, 25])
    b.d('#5b2f45', x - 10 - (v > 20 ? 4 : 0), y - 32 + v, 20 + (v > 20 ? 8 : 0), 1)
  b.d(ink, x - 20, y, 40, 3)
  b.d('#d48a59', x - 19, y, 38, 2)
  b.d(ink, x - 6, y - 35, 12, 4)
})

function sound(it, w, soft) {
  it.swayV += soft ? 14 : 46
  w.call('bell', it.x, it.y, it, soft ? 500 : 1200)
  ring(w, it.land, it.x, it.y - 12)
}

const bellKind = {
  touchedBy: {bobbin:true, fork:true},
  layer: -1,
  reach: 40,
  start(it) {
    it.sway = it.swayV = 0
    it.due = []
  },
  prompt: () => 'Ring',
  use(it, w) {
    if (Math.abs(it.sway) > 3) return
    sound(it, w, false)
    // Once another bell hangs in the fog somewhere, this one says it again by itself.
    if (w.on(it.land, it.answers)) it.due = [w.time + 2.6, w.time + 4.4]
    return 'operate'
  },
  step(it, w, dt) {
    spring(it, 'sway', 0, dt, 22, 0.9)
    if (!it.due.length || w.time < it.due[0]) return
    it.due.shift()
    sound(it, w, true)
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    const lean = w.reduced ? 0 : R(it.sway)
    chain(b, x, y - it.long, y - 34)
    // The end of its rope is tied to nothing.
    for (let v = 0; v < 24; v++)
      b.d(v % 5 < 3 ? '#d48a59' : '#8a5a4c', x - lean + R((lean * v) / 24), y + v, 2, 1)
    b.d(ink, x - 1, y + 23, 4, 4)
    b.d(ink, x - 3 - lean * 2, y - 2, 7, 6)
    b.d('#a9b6cf', x - 2 - lean * 2, y - 1, 5, 4)
    cast(b.ctx, x + lean, y + 5)
  },
}
/** A bell on a chain, its lower edge at the foot of its square and the roof `long` pixels over that. `answers` is a signal: from then on it rings twice more. */
export const fogBell = (options) => ({ kind: bellKind, w: 30, h: 34, long: 96, ...options })
