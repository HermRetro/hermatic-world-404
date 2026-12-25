import { ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { done } from '../../kit/parts/finds/done.js'
import { people } from '../texts.js'

const R = Math.round
const [turns, spread] = [0.55, 30]
// Where the sixth shadow sits down, in pixels from the mobile, and how fast it gets there.
const [seat, walk] = [-68, 20]

const figures = {
  hare(b) {
    b.d(ink, 3, 0, 2, 5)
    b.d(ink, 6, 0, 2, 5)
    b.disk(ink, 6, 8, 5, 4)
    b.disk('#c57351', 6, 8, 4, 3)
    b.d('#fff3bb', 1, 9, 2, 2)
  },
  fish(b) {
    b.disk(ink, 6, 6, 5, 4)
    b.disk('#7fb6bd', 6, 6, 4, 3)
    b.d(ink, 0, 3, 3, 7)
    b.d('#7fb6bd', 1, 4, 1, 5)
    b.d('#fff3bb', 8, 5, 1, 1)
  },
  bird(b) {
    b.disk(ink, 6, 6, 4, 4)
    b.disk('#e8a95e', 6, 6, 3, 3)
    b.d(ink, 0, 4, 5, 3)
    b.d(ink, 10, 5, 3, 2)
    b.d('#fff3bb', 7, 4, 1, 1)
  },
  snail(b) {
    b.d(ink, 0, 8, 13, 4)
    b.d('#dcd58c', 1, 9, 11, 2)
    b.disk(ink, 5, 5, 4, 4)
    b.disk('#a04a68', 5, 5, 3, 3)
    b.d(ink, 11, 4, 1, 5)
  },
  mole(b) {
    b.disk(ink, 6, 7, 5, 5)
    b.disk('#6b5f8c', 6, 7, 4, 4)
    b.d('#f39b9b', 11, 7, 2, 2)
    b.d('#fff3bb', 8, 5, 1, 1)
  },
  // Cut out of black and white paper, a long time ago.
  girl(b) {
    b.d(ink, 3, 0, 7, 6)
    b.d('#eef6e6', 4, 2, 5, 3)
    b.d(ink, 2, 2, 2, 3)
    b.d(ink, 9, 2, 2, 3)
    b.d('#eef6e6', 3, 6, 7, 5)
    b.d(ink, 4, 7, 5, 3)
    b.d(ink, 4, 11, 2, 2)
    b.d(ink, 7, 11, 2, 2)
  },
}
const order = ['hare', 'fish', 'bird', 'snail', 'mole', 'girl']
const pictures = Object.fromEntries(order.map((name) => [name, still(13, 13, figures[name])]))
const shadow = still(13, 13, (b) => {
  const tone = '#1d1330'
  b.d(tone, 3, 0, 7, 6)
  b.d(tone, 2, 2, 9, 3)
  b.d(tone, 3, 6, 7, 5)
  b.d(tone, 4, 11, 2, 2)
  b.d(tone, 7, 11, 2, 2)
})

const kind = {
  always: true,
  layer: -2,
  start(it, w) {
    it.a = 0
    it.v = 0
    it.walked = 0
    it.up = w.kept(it)
  },
  step(it, w, dt) {
    const runs = w.on(it.land, it.when)
    it.v += ((runs ? turns : 0) - it.v) * Math.min(1, dt * 1.5)
    it.a += it.v * dt * 2 * Math.PI * 0.35
    if (runs && it.v > 0.3 && w.ticks % 60 === 0) w.play(it, [2, 1, 0, 1][(w.ticks / 60) % 4], { name: 'music-box', soft: true, up: 34, range: 160 }) // prettier-ignore
    if (it.up) return
    if (runs && !it.walked) it.walked = 1
    else if (it.walked && it.walked < -seat) it.walked = Math.min(-seat, it.walked + walk * dt)
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    // The hoop hangs by one thread from the roof, so it has always hung a little crooked.
    b.line('#d48a59', x, y - it.cord, x, y - 30, 1)
    b.line('#d48a59', x, y - 30, x - spread + 6, y - 22, 1)
    b.line('#d48a59', x, y - 30, x + spread - 6, y - 20, 1)
    b.d(ink, x - spread - 1, y - 22, 2 * spread + 3, 3)
    b.d('#c57351', x - spread, y - 21, 2 * spread + 1, 1)
    const count = it.up ? 6 : 5
    for (let n = 0; n < count; n++) {
      const a = it.a + (n / count) * 2 * Math.PI
      const u = x + R(spread * Math.cos(a))
      const deep = Math.sin(a)
      const v = y - 5 + R(4 * deep) + (n % 2 ? 5 : 0)
      b.line('#d48a59', u, y - 20, u, v - 13, 1)
      pictures[order[n]](b.ctx, u, v)
    }
    // What the jar throws of them on the wall: always six of them.
    const age = it.walked
    b.ctx.globalAlpha = 0.45
    for (let n = 0; n < 6; n++) {
      const a = it.a + (n / 6) * 2 * Math.PI
      const u = x + R(1.5 * spread * Math.cos(a))
      if (n === 5 && !it.up && age) continue
      shadow(b.ctx, u, y + 34 + R(3 * Math.sin(a)))
    }
    if (!it.up && age) {
      const there = age >= -seat
      const bob = there || w.reduced ? 0 : Math.floor(age / 5) % 2
      shadow(b.ctx, x - age, y + it.fall - 8 - bob + (there ? 3 : 0))
    }
    b.ctx.globalAlpha = 1
  },
}

/**
 * Five animals over the beds, and on the wall behind them six shadows. While `when` is on it turns, and the sixth
 * walks away along the wall and sits down (at `seat` pixels to the left). `cord` is how far up the roof is, `fall`
 * how far down the floor.
 */
export const mobile = ({ when, cord, fall, ...more }) => ({
  kind,
  when,
  cord,
  fall,
  w: 80,
  h: 40,
  free: true,
  ...more,
})

const boards = still(24, 28, (b) => {
  b.d(ink, 0, 0, 24, 28)
  for (const v of [1, 10, 19]) {
    b.d('#6d3945', 1, v, 22, 8)
    b.d('#9f514b', 1, v, 22, 1)
  }
  b.d('#ffcc87', 3, 13, 2, 2)
})

const panel = {
  reach: 12,
  layer: -3,
  start(it, w) {
    it.open = w.kept(it) ? 2 : 0
  },
  prompt(it) {
    const one = mobileOf(it)
    if (!one || it.open === 2 || one.walked < -seat) return null
    return it.open ? 'Take' : 'Open'
  },
  use(it, w) {
    if (!it.open) {
      it.open = 1
      w.noise('shut', it.x, it.y)
      return 'operate'
    }
    it.open = 2
    w.noise('paper', it.x, it.y - 10)
    const one = mobileOf(it)
    one.up = true
    w.glance(one.x, one.y, 2.4)
    done(w, one, { y: one.y })
    w.keep(it)
    const nurse = it.land.things.find((other) => other.name === 'nurse')
    if (nurse) w.say(people.nurse.mobile, nurse, { murmur: true })
    return 'found'
  },
  paint(it, b) {
    const [x, y] = [R(it.x), R(it.y)]
    if (!it.open) return crack(b, x, y, !!mobileOf(it)?.walked)
    b.d(ink, x - 12, y - 30, 24, 28)
    b.d('#1d1330', x - 11, y - 29, 22, 26)
    if (it.open === 1) {
      // Tissue paper, yellow by now, and something black and white in it.
      b.d('#f3e0bb', x - 9, y - 12, 18, 8)
      b.d('#cfa982', x - 9, y - 6, 18, 1)
      pictures.girl(b.ctx, x, y - 6)
    } else b.d('#f3e0bb', x - 7, y - 6, 13, 2)
    boards(b.ctx, x + 21, y)
  },
}
const crack = (b, x, y, lit = false) => {
  // Boards like all the others, but for the dust in their joints, which is missing.
  boards(b.ctx, x, y - 2)
  if (lit) b.d('#ffcf6d', x - 12, y - 31, 24, 1)
}
const mobileOf = (it) => it.land.things.find((one) => one.name === it.of)

/** The place in the wall under which the sixth shadow sits down. `of` is the mobile it has left. */
export const tissue = ({ of, ...more }) => ({ kind: panel, of, w: 24, h: 30, ...more })
