import { ink } from '../../../art/brush.js'
import { write } from '../../kit/text/write.js'
import { still } from '../../kit/paint/decor.js'
import { people } from '../texts.js'
import { hop, trifle } from './trifle.js'

const R = Math.round
const near = (it, w, far = 90) => Math.hypot(w.hero.x - it.x, w.hero.y - it.y) < far

const boards = (tone, light, dark) =>
  still(20, 20, (b) => {
    b.d(ink, 1, 2, 18, 18)
    b.d(tone, 2, 3, 16, 16)
    for (const v of [7, 13]) b.d(dark, 2, v, 16, 1)
    b.d(light, 2, 3, 16, 1)
    b.d(dark, 2, 3, 2, 16)
    b.d(dark, 16, 3, 2, 16)
    for (const [u, v] of [[2, 4], [17, 4], [2, 17], [17, 17]]) b.d('#ffcc87', u, v) // prettier-ignore
  })
const looks = [
  boards('#8d4c47', '#d08a5c', '#6d3945'),
  boards('#7b4442', '#c57351', '#54303f'),
  boards('#a65d4a', '#ffcc87', '#7b4442'),
]
const chalk = /** @type {const} */ ({ font: 'small', color: '#f3e0bb', align: 'center' })

/** A crate with a question mark on it, `off` pixels from where it stands, and its lid `ajar` so many over it. */
function crate(b, x, y, look, { off = 0, ajar = 0 } = {}) {
  if (ajar > 0) {
    b.d('#25101f', x + off - 8, y - 18 - ajar, 16, ajar + 2)
    b.d(ink, x + off - 10, y - 20 - ajar, 20, 4)
    b.d('#d08a5c', x + off - 9, y - 19 - ajar, 18, 1)
    b.d('#7b4442', x + off - 9, y - 18 - ajar, 18, 1)
  }
  looks[look](b.ctx, x + off, y)
  write(b, '?', x + off, y - 13, chalk)
}
const shiver = ({ since, calm }, from, to) =>
  calm || since < from || since > to ? 0 : Math.floor(since * 14) % 2

/** It purrs. Nobody has ever seen by what, and the paw proves nothing. */
export const purring = (more = {}) =>
  trifle({
    word: 'Knock',
    noise: 'knock',
    after: 0.6,
    answer: (it, w) => w.noise('purr', it.x, it.y - 8),
    art(b, x, y, s) {
      crate(b, x, y, 0, { off: shiver(s, 0.6, 2.6), ajar: s.since > 0.6 && s.since < 2.8 ? 2 : 0 })
      if (s.since < 1.2 || s.since > 2.4) return
      b.d(ink, x + 4, y - 20, 7, 8)
      b.d('#c4694c', x + 5, y - 19, 5, 6)
      b.d('#fff5d9', x + 5, y - 14, 5, 2)
      b.d('#efa855', x + 5, y - 17, 5, 1)
    },
    w: 18,
    h: 18,
    ...more,
  })

/** It ticks. When asked it stops, for exactly as long as it takes to be worried about it. */
export const ticking = (more = {}) =>
  trifle({
    word: 'Knock',
    noise: 'knock',
    runs(it, w) {
      if (w.time - it.at < 7 || !near(it, w)) return
      if (w.ticks % 60 === 0) w.noise('glass-tap', it.x, it.y - 8, { soft: true, quiet: true })
    },
    art(b, x, y, s) {
      crate(b, x, y, 1)
      // Behind a gap between its boards something goes to and fro.
      const u = s.since < 7 || s.calm ? 0 : Math.floor(s.t * 2) % 2 ? 2 : -2
      b.d('#25101f', x - 5, y - 6, 10, 3)
      b.d('#ffcf6d', x - 1 + u, y - 6, 2, 3)
    },
    w: 18,
    h: 18,
    ...more,
  })

/** Somebody lives in it. */
export const occupied = (more = {}) =>
  trifle({
    word: 'Knock',
    noise: 'knock',
    after: 0.5,
    answer: (it, w) => w.say(people.crate.knock, it),
    art(b, x, y, s) {
      const ajar = s.since > 0.4 && s.since < 2.2 ? 4 : 0
      crate(b, x, y, 2, { ajar })
      if (!ajar) return
      for (const u of [-4, 2]) b.d('#fff3bb', x + u, y - 20, 2, 2)
    },
    w: 18,
    h: 18,
    ...more,
  })

/** There is nothing in it, but the lid is warm. */
export const warmLid = (more = {}) =>
  trifle({
    word: 'Open',
    noise: 'creak',
    after: 1.6,
    answer: (it, w) => w.noise('shut', it.x, it.y - 16, { soft: true }),
    art(b, x, y, s) {
      crate(b, x, y, 0, { ajar: s.since < 1.6 ? R(7 * Math.min(1, s.since / 0.2)) : 0 })
      if (s.calm) return
      // Whoever was in there cannot have been gone for long.
      for (const n of [0, 1, 2]) {
        const u = (s.t * 0.45 + n / 3) % 1
        const strong = s.since < 1.6 ? 1 : 0.4
        if (u > strong) continue
        b.d('#c9b3a8', x - 5 + 5 * n + R(2 * Math.sin(s.t * 2 + n)), y - 22 - R(14 * u), 2, 2)
      }
    },
    w: 18,
    h: 18,
    ...more,
  })

/**
 * Tea for one, `up` pixels over the floor. It is still hot.
 * @param {{ up?: number, [more: string]: any }} [options]
 */
export const tea = ({ up = 16, ...more } = {}) =>
  trifle({
    word: 'Touch',
    noise: 'porcelain',
    up,
    art(b, x, y, s) {
      const v = y - up - R(2 * hop(s, 0.3))
      b.d(ink, x - 7, y - up - 2, 14, 3)
      b.d('#dfeee0', x - 6, y - up - 1, 12, 1)
      b.d(ink, x - 5, v - 9, 10, 8)
      b.d('#eef6e6', x - 4, v - 8, 8, 6)
      b.d('#c9d7e8', x + 1, v - 8, 3, 6)
      b.d(ink, x + 5, v - 7, 3, 4)
      b.d('#7b4442', x - 4, v - 8, 8, 1)
      for (const n of [0, 1]) {
        const u = s.calm ? 0.4 : (s.t * 0.4 + n / 2) % 1
        b.d('#c9d7e8', x - 2 + 4 * n + R(1.5 * Math.sin(u * 7)), v - 12 - R(11 * u), 1, 3)
      }
    },
    w: 14,
    h: up + 10,
    ...more,
  })
