import { cream, ink, peach } from '../../../art/brush.js'
import { age, swing, trifle } from './trifle.js'

// What lies about on every desk, only that the desk is a land here.
const R = Math.round
const [dark, red, brass, gold] = ['#5c344a', '#a85c50', '#ed965b', '#ffcc87']
const [deep, blue, pale, white] = ['#234a83', '#2f649c', '#5b92c4', '#a9cdf0']
const confetti = [cream, white, '#c9747a', gold]

/** A flat ruler that sticks out over an edge. Flicked it hums, lower the longer it is. */
export const flick = ({ long = 34, way = 1, ...more }) =>
  trifle({
    w: 20,
    h: 8,
    ...more,
    does(it, w) {
      w.noise('spring', it.x, it.y, { pitch: 26 / long })
      w.noise('twang', it.x, it.y, { pitch: 30 / long, soft: true })
    },
    draw({ d }, x, y, it, w) {
      const far = swing(it, w, 9, 1.5) * 8
      for (let u = 0; u < long; u++) {
        const v = R(far * (u / long) ** 2)
        d(ink, x + way * u, y - 4 + v, 1, 5)
        d(brass, x + way * u, y - 3 + v, 1, 3)
        d(u % 4 ? gold : dark, x + way * u, y - 3 + v)
      }
      // What holds it down: a book of matches.
      d(ink, x - 9, y - 9, 13, 9)
      d(red, x - 8, y - 8, 11, 7)
      d('#c9747a', x - 8, y - 8, 11, 2)
    },
  })

/** A punch. It eats a sheet that is not there, and out come small rounds. */
export const punch = (more = {}) =>
  trifle({
    w: 26,
    h: 16,
    word: 'Press',
    ...more,
    does(it, w) {
      w.noise('clack', it.x, it.y)
      w.puff({
        x: it.x + 8,
        y: it.y - 4,
        wide: 4,
        vy: -70,
        vx: 14,
        spread: 60,
        count: 14,
        life: 1.6,
        gravity: 150,
        drag: 1.5,
        colors: confetti,
      })
    },
    draw({ d, disk }, x, y, it, w) {
      const down = age(it, w) < 0.18 ? 4 : 0
      d(ink, x - 13, y - 5, 27, 5)
      d(deep, x - 12, y - 4, 25, 3)
      d(ink, x + 3, y - 10, 7, 6)
      d(brass, x + 4, y - 9, 5, 4)
      for (let u = 0; u < 22; u++) {
        const v = R((u / 22) * (7 - down))
        d(ink, x + 10 - u, y - 11 - v + down * 0.5, 1, 6)
        d(blue, x + 10 - u, y - 10 - v + down * 0.5, 1, 4)
        d(pale, x + 10 - u, y - 10 - v + down * 0.5)
      }
      disk(ink, x + 7, y - 9, 2)
      disk(gold, x + 7, y - 9, 1)
      // What has fallen out of it before.
      for (const [u, tone] of [
        [15, cream],
        [18, white],
        [-15, '#c9747a'],
      ])
        d(tone, x + u, y - 1, 2, 1)
    },
  })

/** A stapler. Each bite throws it a little farther, until it has had enough and goes back. */
export const stapler = (more = {}) =>
  trifle({
    w: 28,
    h: 14,
    word: 'Press',
    ...more,
    begins: (it) => (it.from = it.x),
    does(it, w, h) {
      w.noise('clack', it.x, it.y, { pitch: 1.3 })
      const way = h.x < it.x ? 1 : -1
      it.from = it.x
      it.way = way
    },
    goes(it, w) {
      const u = age(it, w) / 0.28
      if (u > 1.1) return
      const x = it.from + it.way * 18 * Math.min(1, u)
      if (Math.abs(x - it.homeX) < 40 && w.plane.filled(x, it.y, it.y + 2)) it.x = x
    },
    draw({ d }, x, y, it, w) {
      const u = age(it, w) / 0.28
      const up = u < 1 && !w.reduced ? R(9 * Math.sin(u * Math.PI)) : 0
      const open = u < 0.4 ? 0 : 3
      for (let n = 0; n < Math.min(4, it.count); n++)
        d('#c9d4dc', R(it.homeX) - 20 + n * 13, y - 1, 4, 1)
      const v = y - up
      d(ink, x - 14, v - 4, 28, 4)
      d(dark, x - 13, v - 3, 26, 2)
      for (let n = 0; n < 26; n++) {
        const lift = R(((n + 4) / 30) * open)
        d(ink, x - 13 + n, v - 10 - lift, 1, 7)
        d(red, x - 13 + n, v - 9 - lift, 1, 5)
        d('#c9747a', x - 13 + n, v - 9 - lift, 1, 2)
      }
      d(gold, x - 12, v - 9, 3, 1)
      d('#c9d4dc', x + 7, v - 4 - open, 4, 1)
    },
  })

/** A sharpener with a rest of pencil in it. Turned it lets out a curl of wood, longer with every turn. */
export const sharpener = (more = {}) =>
  trifle({
    w: 18,
    h: 12,
    word: 'Turn',
    ...more,
    does: (it, w) => w.noise('scrape', it.x, it.y, { pitch: 1.4 }),
    draw({ d }, x, y, it, w) {
      const turn = age(it, w) < 0.5 && !w.reduced ? Math.floor(age(it, w) * 12) % 2 : 0
      d(ink, x - 8, y - 11, 16, 11)
      d('#6f8fb8', x - 7, y - 10, 14, 9)
      d('#c9d4dc', x - 7, y - 10, 14, 2)
      d(ink, x - 4, y - 7, 9, 2)
      d(ink, x + 7, y - 9, 13, 7)
      d(brass, x + 8, y - 8, 10, 5)
      d(gold, x + 8, y - 8 + turn * 2, 10, 1)
      d('#c9747a', x + 17, y - 8, 2, 5)
      // It breaks off at the seventh and lies there.
      const n = it.count % 7
      for (let i = 0; i < n * 5; i++) {
        const u = x - 5 - R(i * 0.7) - R(3 * Math.sin(i * 0.8))
        d(i % 5 < 2 ? red : gold, u, y - 5 + R(4 * Math.cos(i * 0.8)) * (i > 4 ? 1 : 0), 2, 1)
      }
      for (let i = 0; i < Math.min(3, Math.floor(it.count / 7)); i++)
        d(gold, x - 22 - i * 5, y - 2, 4, 2)
    },
  })

const backs = [
  // A sun, a fish, somebody who smiles, a house: whoever turns it often enough has seen them all.
  ({ d }, x, y) => {
    d(red, x + 4, y + 4, 4, 4)
    for (const [u, v] of [
      [5, 1],
      [6, 10],
      [1, 5],
      [10, 6],
      [2, 2],
      [9, 9],
    ])
      d(red, x + u, y + v)
  },
  ({ d }, x, y) => {
    d(blue, x + 2, y + 5, 6, 3)
    d(blue, x + 3, y + 4, 4, 5)
    d(blue, x + 8, y + 4, 2, 1)
    d(blue, x + 8, y + 8, 2, 1)
    d(ink, x + 3, y + 5)
  },
  ({ d }, x, y) => {
    d(ink, x + 3, y + 3, 1, 2)
    d(ink, x + 8, y + 3, 1, 2)
    d(ink, x + 3, y + 8)
    d(ink, x + 4, y + 9, 4)
    d(ink, x + 8, y + 8)
  },
  ({ d, line }, x, y) => {
    line(red, x + 2, y + 5, x + 6, y + 1)
    line(red, x + 6, y + 1, x + 10, y + 5)
    d(blue, x + 3, y + 5, 1, 5)
    d(blue, x + 9, y + 5, 1, 5)
    d(blue, x + 3, y + 10, 7)
  },
]
/** A yellow slip that sticks at one edge. It turns over and has something on its back, each time something else. */
export const sticky = (more = {}) =>
  trifle({
    w: 14,
    h: 30,
    word: 'Turn',
    free: true,
    layer: -2,
    ...more,
    does: (it, w) => w.noise('paper', it.x, it.y),
    draw(b, x, y, it, w) {
      const u = age(it, w)
      const { d } = b
      const top = y - 24
      // On its edge for a moment while it turns, over at once with reduced motion.
      const lift = u < 0.2 ? 1 - u / 0.2 : u < 0.4 ? (u - 0.2) / 0.2 : u < 3 ? 1 : u < 3.3 ? 0.4 : 1
      const high = Math.max(2, R(12 * (w.reduced ? 1 : lift)))
      const over = u > 0.2 && u < 3.15
      const at = over ? top - high : top
      d(ink, x - 7, at - 1, 14, high + 2)
      d(over ? cream : gold, x - 6, at, 12, high)
      if (!over) {
        d(brass, x - 6, top, 12, 2)
        if (high > 10) for (const v of [5, 8]) d(red, x - 4, top + v, v === 5 ? 8 : 5, 1)
      } else if (high > 11) backs[(it.count - 1) % backs.length](b, x - 6, at)
    },
  })

/** A pin on its head: flicked it spins on its point for a while and falls over to the other side. */
export const top = (more = {}) =>
  trifle({
    w: 14,
    h: 12,
    ...more,
    does: (it, w) => w.noise('whoosh', it.x, it.y, { soft: true, pitch: 1.6 }),
    draw({ d }, x, y, it, w, t) {
      const u = age(it, w)
      if (u < 4 && !w.reduced) {
        const lean = R((u / 4) ** 2 * 2 * Math.sin(t * 9))
        const at = x + R(10 * Math.sin(u * 1.4) * (1 - u / 4))
        d('#c9d4dc', at, y - 5, 1, 5)
        d(ink, at - 6 + lean, y - 9, 13, 5)
        d(red, at - 5 + lean, y - 8, 11, 3)
        d(Math.floor(t * 8) % 2 ? gold : brass, at - 4 + lean, y - 8, 9, 1)
        d(ink, at - 2 + lean, y - 12, 5, 4)
        d(brass, at - 1 + lean, y - 11, 3, 2)
        return
      }
      const way = it.count % 2 ? -1 : 1
      const p = (u0, v, n, m, tone) => d(tone, way > 0 ? x + u0 : x - u0 - n, y + v, n, m)
      p(-5, -11, 5, 11, ink)
      p(-4, -10, 3, 9, red)
      p(-4, -10, 1, 9, gold)
      p(-8, -8, 4, 5, ink)
      p(-7, -7, 3, 3, brass)
      p(0, -5, 7, 1, '#c9d4dc')
    },
  })

/** A level. Its bubble goes to the side she stands on: she is always a little heavier than nothing. */
export const level = (more = {}) =>
  trifle({
    w: 34,
    h: 9,
    ...more,
    begins: (it) => (it.off = 0),
    does: (it, w) => w.noise('plip', it.x, it.y),
    goes(it, w, dt) {
      const far = w.hero.x - it.x
      const goal = Math.abs(w.hero.y - it.y) < 40 ? Math.max(-6, Math.min(6, -far / 6)) : 0
      it.off += (goal - it.off) * Math.min(1, dt * 3)
    },
    draw({ d }, x, y, it, w) {
      d(ink, x - 17, y - 9, 34, 9)
      d(brass, x - 16, y - 8, 32, 7)
      d(gold, x - 16, y - 8, 32, 1)
      d(red, x - 16, y - 3, 32, 2)
      d(ink, x - 11, y - 7, 22, 4)
      d('#8fe3c8', x - 10, y - 6, 20, 2)
      for (const u of [-4, 3]) d(ink, x + u, y - 6, 1, 2)
      d(cream, x - 2 + R(it.off + swing(it, w, 3, 1.4) * 6), y - 6, 4, 1)
    },
  })

/** A roll of sticky tape. Pushed it rolls away, lays down a strip and comes back along it. */
export const tape = ({ way = 1, ...more } = {}) =>
  trifle({
    w: 18,
    h: 18,
    word: 'Push',
    ...more,
    does: (it, w) => w.noise('roll', it.x, it.y),
    draw({ d, disk }, x, y, it, w) {
      const u = Math.min(1, age(it, w) / 3)
      const far = w.reduced ? 0 : R(46 * Math.sin(u * Math.PI))
      const at = x + way * far
      if (far) d('#8fa9cc', way > 0 ? x : at, y - 1, far, 1)
      disk(ink, at, y - 9, 9)
      disk('#c9d4dc', at, y - 9, 8)
      disk(white, at - 1, y - 10, 6)
      disk(ink, at, y - 9, 4)
      disk('#1c386f', at, y - 9, 3)
      const a = (way * far) / 8
      d(peach, at + R(6 * Math.cos(a)), y - 9 + R(6 * Math.sin(a)), 2, 2)
    },
  })
