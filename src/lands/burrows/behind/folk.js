import { ink } from '../../../art/brush.js'
import { halo, smooth, stamp } from '../../kit/behind/marks.js'
import { toward } from '../../kit/numbers.js'
import { behindOf, groundAt, sound } from '../../kit/behind/stage.js'
import { near, period, windows } from '../look/far.js'

// Who lives behind the picture. They are as large as a thumb, they have their own evening, and they have seen her.
const R = Math.round
const S = Math.sin
const mod = (a, n) => ((a % n) + n) % n

// ---- the windows

const bright = '#ffcc87'
// Head and snout of a mole before a lamp, as heights of seven columns from the sill, looking right.
const head = [3, 6, 7, 7, 6, 4, 3]
const [walking, slow] = [17, 5]

/** The window that never lights up: seen from the hall it is the crack through which the perch looks out. */
const darkOne = (it, { x, y }) => {
  const { rate } = it.layer
  const far = (/** @type {number[]} */ [u, v]) => Math.hypot(mod(u - x * rate + period / 2, period) - period / 2, it.layer.y * rate + v - y * rate)
  return windows.reduce((best, one) => (far(one) < far(best) ? one : best))
} // prettier-ignore

/**
 * Forty lit windows. Now and then somebody passes behind them, always the way she is going. When she sits down they
 * stop at the nearest window and look out.
 */
export const homes = ({ dark, ...more }) => ({
  act: {
    name: 'homes',
    start(it) {
      it.dark = darkOne(it, dark)
      it.way = 1
      it.folk = [80, 330, 610, 930, 1130].map((u, n) => ({ u, v: 0, n, still: false }))
    },
    // Without motion they stand at their windows, and it is another window each time she has gone on.
    hold(it, w) {
      const step = Math.floor(w.hero.x / 400)
      for (const one of it.folk) {
        const at = windows[mod(one.n * 7 + step * 3, windows.length)]
        Object.assign(one, { u: at[0], v: at[1], still: true })
      }
    },
    step(it, w, dt) {
      if (Math.abs(w.hero.vx) > 20) it.way = Math.sign(w.hero.vx)
      const sits = w.quiet >= 1
      for (const one of it.folk) {
        if (!sits) {
          one.still = false
          one.u = mod(one.u + it.way * (walking + slow * (one.n % 3)) * dt, period)
          continue
        }
        const gap = (at) => mod(at[0] - one.u + period / 2, period) - period / 2
        const at = windows.reduce((best, w1) => (Math.abs(gap(w1)) < Math.abs(gap(best)) && w1 !== it.dark ? w1 : best))
        one.still = Math.abs(gap(at)) < 1
        one.u = mod(one.u + Math.max(-1, Math.min(1, gap(at))) * Math.min(1, walking * dt), period)
      }
    },
    paint(it, b, s) {
      const { d } = b
      for (let k = Math.floor(s.left / period); k * period < s.right; k++)
        for (const one of windows) {
          const [x, y] = [one[0] + k * period, s.foot + one[1]]
          if (x < s.left - 30 || x > s.right + 30) continue
          if (one === it.dark) {
            d(near.shade, x - 4, y - 12, 9, 13)
            d(near.rim, x - 6, y - 9, 13, 1)
            d(near.rim, x - 6, y - 4, 13, 1)
            continue
          }
          for (const who of it.folk) {
            const off = R(mod(who.u - one[0] + period / 2, period) - period / 2)
            if (Math.abs(off) > 8) continue
            for (const [c, tall] of head.entries()) {
              const u = off + it.way * (c - 3)
              if (Math.abs(u) < 4) d(ink, x + u, y - tall, 1, tall)
            }
            if (!who.still || Math.abs(off) > 1) continue
            d('#fff3bb', x - 1, y - 5, 1, 1)
            d('#fff3bb', x + 2, y - 5, 1, 1)
          }
          s.shine(x, y - 6, 26, 0xff9a51, 0.5)
        }
    },
  },
  ...more,
}) // prettier-ignore

// ---- moles

const inks = { K: '#1a0f22', c: '#6b4150', h: '#a65d4a', f: '#e3a07c', L: '#ffcc87' }
const mole = [
  ['...KKKK...', '..KhhhhK..', '.KhhhhhhL.', '..KKKKKKK.', '..KccccfK.', '..KcccccfK', '.KcccccKK.', '.KccccccK.', '.KccccccK.', '..KKKKKK..', '..KK..KK..'],
  ['...KKKK...', '..KhhhhK..', '.KhhhhhhL.', '..KKKKKKK.', '..KccccfK.', '..KcccccfK', '.KcccccKK.', '.KccccccK.', '.KccccccK.', '..KKKKKK..', '...KKKK...'],
] // prettier-ignore

/** One of them, with his foot at (x, y), looking right or left. */
function small(b, x, y, way, step = 0) {
  const rows = mole[step]
  stamp(b, way > 0 ? rows : rows.map((row) => [...row].reverse().join('')), inks, R(x) - 5, R(y) - 11)
}

/**
 * Three who hammer at a beam. They hold still when anything is loud, and when she sits down they put their tools
 * away, turn to the `hint` and lift a lamp, all three at once.
 */
export const threesome = (more) => ({
  act: {
    name: 'threesome',
    start(it) {
      it.lift = it.wait = it.beat = 0
      it.way = 1
      // Somebody has looked for the most level place about here before he put down the first stone.
      const uneven = (x) => {
        const heights = [-34, -12, 10, 36].map((u) => groundAt(it, x + u))
        return Math.max(...heights) - Math.min(...heights)
      }
      const places = Array.from({ length: 41 }, (_, n) => it.x + (n % 2 ? -4 : 4) * ((n + 1) >> 1) * 2)
      it.x = R(places.reduce((best, x) => (uneven(x) < uneven(best) - 1 ? x : best)))
    },
    hear(it, name) {
      if (name === 'thud' || name === 'bell') it.wait = 3.5
    },
    hold(it, w) {
      it.lift = w.quiet >= 1 ? 1 : 0
      it.way = it.lift ? Math.sign(behindOf(it, w, it.hint).x - it.x) || 1 : 1
    },
    step(it, w, dt) {
      it.wait = Math.max(0, it.wait - dt)
      const looks = w.quiet >= 1
      it.lift = toward(it.lift, looks ? 1 : 0, dt * 0.9)
      it.way = it.lift > 0.2 ? Math.sign(behindOf(it, w, it.hint).x - it.x) || 1 : 1
      if (looks || it.wait || it.lift > 0) return
      const before = Math.floor(it.beat)
      it.beat += dt * 0.8
      if (Math.floor(it.beat) !== before) sound(it, w, 'tock', { volume: 0.22, range: 700 })
    },
    paint(it, b, s) {
      const y = R(Math.min(...[-28, 0, 34].map((u) => groundAt(it, it.x + u)))) + 1
      // The beam they are at, on two stones, or whatever it takes until it lies level.
      b.d(ink, it.x - 34, y - 5, 74, 4)
      b.d('#6b4150', it.x - 33, y - 5, 72, 1)
      for (const u of [-30, 32]) b.d(ink, it.x + u, y - 1, 6, R(groundAt(it, it.x + u + 3)) - y + 4)
      // Their lamp stands on it.
      halo(b.ctx, it.x + 34, y - 9, 14, bright)
      b.d(ink, it.x + 32, y - 12, 5, 7)
      b.d(bright, it.x + 33, y - 11, 3, 5)
      s.shine(it.x + 34, y - 9, 26, bright, 0.6)
      for (const n of [0, 1, 2]) {
        const x = it.x - 24 + n * 22
        const foot = R(groundAt(it, x)) + 2
        small(b, x, foot, it.lift > 0.2 ? it.way : n === 1 ? -1 : 1)
        if (it.lift > 0.2) {
          const [u, v] = [x + it.way * 7, y - 6 - 8 * smooth(it.lift)]
          halo(b.ctx, u, v, 9, bright)
          b.d(ink, u - 1, v - 1, 3, 4)
          b.d(bright, u - 1, v, 2, 2)
          s.shine(u, v, 18, bright, 0.6 * it.lift)
          continue
        }
        // One hammer after the other, never all at once.
        const down = s.t > 0 && !it.wait ? S(((it.beat + n / 3) % 1) * Math.PI) : 0.4
        const way = n === 1 ? -1 : 1
        b.line(ink, x + way * 3, y - 6, x + way * 8, y - 6 - 8 * down, 1)
        b.d('#8a7f9e', x + way * 8 - 1, y - 8 - 8 * down, 3, 2)
      }
    },
  },
  ...more,
})

// ---- the procession

const wool = ['#8d4c47', '#c57351']
const things = {
  thread(b, x, y) {
    b.disk(ink, x, y - 4, 4, 4)
    b.disk(wool[0], x, y - 4, 3, 3)
  },
  ball(b, x, y) {
    b.disk(ink, x, y - 13, 14, 14)
    b.disk(wool[0], x, y - 13, 13, 13)
    for (let n = -9; n < 12; n += 5) b.line(wool[1], x - 9, y - 13 + n, x + 9, y - 17 + n, 1)
  },
  needle(b, x, y) {
    b.d(ink, x - 74, y - 6, 148, 4)
    b.d('#b98d6c', x - 73, y - 5, 146, 1)
    b.disk(ink, x - 76, y - 4, 6, 6)
    b.disk('#a04a68', x - 76, y - 4, 5, 5)
  },
  button(b, x, y) {
    b.disk(ink, x, y - 15, 16, 16)
    b.disk('#6b5a8a', x, y - 15, 15, 15)
    b.disk('#4a3a66', x, y - 15, 11, 11)
    for (const [u, v] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) b.d(ink, x + u - 1, y - 16 + v, 3, 3) // prettier-ignore
  },
  /** At last one whole sock, as long as six of them. */
  sock(b, x, y) {
    b.d(ink, x - 62, y - 21, 98, 20)
    b.d(ink, x + 14, y - 45, 24, 34)
    b.d(wool[0], x - 60, y - 19, 96, 16)
    b.d(wool[0], x + 16, y - 43, 20, 36)
    b.d('#e3b98f', x + 16, y - 43, 20, 6)
    b.d('#e3b98f', x - 60, y - 19, 12, 16)
    for (let u = -44; u < 34; u += 5)
      for (let v = 0; v < 3; v++) b.d(wool[1], x + u, y - 16 + v * 5, 2, 1)
  },
}
/** What it is this time. Whoever comes back nine times sees what it was all for. */
const carried = (visit) =>
  visit >= 9
    ? 'sock'
    : ['thread', 'ball', 'needle', 'button', 'needle', 'ball', 'button', 'ball'][
        Math.max(0, visit - 1) % 8
      ]

const line = [-88, -56, -24, 8, 40, 72, 96]
/** Seven in a row with something over their heads that is too large for any of them. For `far.passing`. */
export function procession(b, s, it) {
  const what = carried(s.w.visits('burrows'))
  const foot = groundAt(it, it.x)
  const at = (u) => groundAt(it, it.x + u) - foot + 1
  const bob = (n) => (s.t ? R(Math.abs(S(it.gone * 0.16 + n))) : 0)
  for (const [n, u] of line.entries()) {
    small(b, u, at(u) - bob(n), 1, Math.floor(it.gone / 5 + n) % 2)
    if (what !== 'thread' && n > 0 && n < 6) b.d('#1a0f22', u - 1, at(u) - 15 - bob(n), 3, 5)
  }
  // The thread comes from out of the picture and goes on after them.
  for (let u = -420; u < 92; u += 2) {
    const n = Math.max(0, line.findIndex((x) => x > u))
    const v = u < -88 ? 4 + S(u * 0.05) * 2 : 13 - Math.abs(S(((u + 88) / 32) * Math.PI)) * 4 + bob(n)
    b.d(u % 6 ? wool[0] : wool[1], u, at(u) - v, 2, 1)
  }
  things[what](b, 8, at(8) - 14 - bob(3))
  // The first has the lamp.
  const [x, y] = [104, at(96) - 8]
  halo(b.ctx, x, y, 12, bright)
  b.d(ink, x - 1, y - 2, 4, 5)
  b.d(bright, x, y - 1, 2, 3)
} // prettier-ignore
