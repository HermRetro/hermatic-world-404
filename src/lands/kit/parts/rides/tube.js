import * as art from './art.js'
import { ride } from '../../ride.js'
import { openAt } from './path.js'
import { along, facing } from './rails.js'
import { ink, red, rose, cream } from '../../../../art/brush.js'
import { iron, brass } from './art.js'
import { prompts } from '../../../words.js'

const R = Math.round

const radius = 17
const middle = 17
const glass = (s, length) => s % 120 > 52 && s % 120 < 100 && s > 40 && s < length - 40

// A pipe is drawn by its cross section: every step along it, a stroke from edge to edge.
function pipe(b, line, from, to, shade, open = null) {
  along(
    line,
    from,
    to,
    ({ x, y, tx, ty }, s) => {
      for (let n = -radius; n <= radius; n++) {
        const tone = shade(n, s)
        const [u, v] = [x - ty * n, y - middle + tx * n]
        if (tone && (!open || open(u, v))) b.d(tone, u, v, 2, 2)
      }
    },
    0.8,
  )
}
// The light falls from above, whichever way the pipe runs.
const lit = (n) => (Math.abs(n) >= radius - 1 ? ink : n < -11 ? 1 : n < -6 ? 2 : n < 6 ? 1 : 0)
const metal = [brass.dark, brass.face, brass.light]

const capsule = art.sprite(40, 28, (b) => {
  b.disk(ink, 8, 14, 7, 13)
  b.disk(ink, 31, 14, 7, 13)
  b.d(ink, 8, 1, 24, 27)
  b.disk(red, 8, 14, 5, 11)
  b.disk(red, 31, 14, 5, 11)
  b.d('#1f3f63', 10, 3, 20, 23)
  b.d(red, 8, 3, 3, 23)
  b.d(red, 29, 3, 3, 23)
  b.d(rose, 8, 3, 24, 1)
  b.d('#5fb7c6', 12, 5, 3, 8)
})

// Of a buried pipe only what comes out of the ground beside its two mouths is seen.
const outside = 110
const above = (it, w) => (it.buried ? (x, y) => openAt(w, x, y) : null)
const seen = (it, from, to) =>
  it.buried
    ? [
        [from, Math.min(to, outside)],
        [Math.max(from, it.line.length - outside), to],
      ]
    : [[from, to]]

/**
 * A pneumatic tube. She climbs into a capsule and is sucked through the pipe; the glass pieces show her go by.
 * It may turn any way it likes, and it does not let go on the way.
 * Options: `to` (a third number in a point rounds that corner), `from`, `far`, `when`, `halfway`, `sets`, `buried`:
 * its pipe runs unseen between its two mouths, through rock and behind whatever rooms lie on its way.
 */
export const tube = (options) => pneumatic({ ...(options.buried && { bore: false }), ...options })

const pneumatic = ride({
  w: 40,
  h: 34,
  word: prompts.climbIn,
  call: prompts.knock,
  ring: 'knock',
  stance: 'sit',
  seat: { y: 4 },
  hidden: true,
  clings: true,
  brisk: 1.7,
  pull: 0,
  bore: { w: 52, h: 52 },
  run: 'whoosh',
  stride: 90,
  depart(it, w) {
    w.call('pop', it.x, it.y - 16, it)
    w.puff({
      x: it.x,
      y: it.y - 16,
      count: 8,
      spread: 50,
      vy: 0,
      gravity: 0,
      colors: ['#a9a2c0', cream],
    })
  },
  arrive(it, w) {
    w.call('pop', it.x, it.y - 16, it)
    w.puff({
      x: it.x,
      y: it.y - 16,
      count: 12,
      spread: 70,
      vy: 0,
      gravity: 0,
      colors: ['#a9a2c0', cream],
    })
  },
  track(b, it, from, to, w) {
    along(
      it.line,
      from - 60,
      to + 60,
      ({ x, y }, s) =>
        !it.buried &&
        s > 40 &&
        s < it.line.length - 40 &&
        art.hold(b, w, x, y, { depth: 2, above: 34, tones: brass }),
      94,
    )
    const behind = (n) => (Math.abs(n) >= radius - 1 ? ink : n < -10 ? '#2b4a68' : '#1b2a4a')
    for (const [a, z] of seen(it, from, to)) pipe(b, it.line, a, z, behind, above(it, w))
  },
  front(b, it, from, to, w) {
    const { length } = it.line
    const shade = (n, s) => {
      const end = s < 22 || s > length - 22
      if (end) return null
      const band = s % 60
      if (band < 9)
        return Math.abs(n) >= radius - 1 || band < 1.5 || band > 7.5
          ? ink
          : n < -7
            ? iron.light
            : iron.face
      if (glass(s, length)) return Math.abs(n) >= radius - 1 ? ink : n > -12 && n < -9 ? '#a5f3ee' : null
      const tone = lit(n)
      return typeof tone === 'string' ? tone : metal[tone]
    }
    for (const [a, z] of seen(it, from, to)) pipe(b, it.line, a, z, shade, above(it, w))
  },
  paint(it, b) {
    const x = R(it.x)
    const y = R(it.y) - middle
    capsule(b.ctx, x, y + 14, { slope: Math.abs(it.tx) < 0.6 ? 0 : it.ty / it.tx })
    if (it.trip?.hidden) art.face(b, x, y + 1, facing(it))
  },
  post(b, end, it, w, t) {
    // A bell mouth on a stand, with a little flag that says whether anything is in the pipe.
    const { x, y } = end
    const at = it.line.at(end.which ? it.line.length - 30 : 30)
    const side = Math.sign(at.x - x) || 0
    const busy = it.trip || it.bound !== null
    b.d(ink, x - 22, y - 2, 44, 5)
    b.d(iron.face, x - 21, y - 1, 42, 3)
    b.d(iron.light, x - 21, y - 1, 42, 1)
    if (side)
      for (let i = 0; i < 9; i++) {
        const half = radius + 6 - R(i * 0.7)
        const u = x + side * (12 + i)
        b.d(ink, u, y - middle - half - 1, 1, 2 * half + 2)
        b.d(i < 2 ? brass.light : brass.face, u, y - middle - half, 1, half)
        b.d(brass.dark, u, y - middle, 1, half)
      }
    const u = x - (side || 1) * 26
    art.beam(b, u, y - 44, y + 3, 4)
    b.d(ink, u - 1, y - (busy ? 44 : 32), 11, 8)
    b.d(busy ? red : '#46625c', u, y - (busy ? 43 : 31), 9, 6)
    b.d(busy ? cream : '#91ac76', u, y - (busy ? 43 : 31), 9, 1)
    if (busy && !w.reduced && Math.floor(t * 3) % 2) b.d(cream, u + 10, y - 42, 2, 4)
  },
})
