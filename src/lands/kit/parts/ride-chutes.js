import { ride } from '../ride.js'
import { along, facing } from './ride-rails.js'
import * as art from './ride-art.js'

const { ink, red, rose, peach, cream, wood, iron, brass } = art
const R = Math.round
const water = ['#a5f3ee', '#5fb7c6', '#2f7f97']

// ---- the chute ----

function trough(b, it, from, to, w, wet) {
  along(it.line, from - 60, to + 60, ({ x, y }, s) => s > 20 && art.hold(b, w, x, y, { depth: 7 }), 66)
  along(
    it.line,
    from,
    to,
    ({ x, y }, s) => {
      const [u, v] = [R(x), R(y)]
      b.d(ink, u, v - 9, 2, 18)
      b.d(wet ? '#1f3f63' : wood.deep, u, v - 8, 2, 8)
      if (wet) b.d(water[2], u, v - 5, 2, 5)
      b.d(wood.face, u, v - 8, 2, 2)
      b.d(wood.light, u, v - 8, 2, 1)
    },
    0.7,
  )
  return from
}

function lip(b, it, from, to) {
  along(
    it.line,
    from,
    to,
    ({ x, y }, s) => {
      const [u, v] = [R(x), R(y)]
      const seam = s % 44 < 1.4
      b.d(ink, u, v - 3, 2, 11)
      b.d(seam ? ink : wood.face, u, v - 2, 2, 6)
      b.d(seam ? ink : wood.dark, u, v + 4, 2, 3)
      b.d(peach, u, v - 2, 2, 1)
      if (s % 44 > 6 && s % 44 < 8) b.d(peach, u, v + 1, 1, 1)
    },
    0.7,
  )
  for (let s = 22; s < it.line.length; s += 88) {
    if (s < from || s > to) continue
    const { x, y } = it.line.at(s)
    b.d(ink, x - 3, R(y) - 4, 7, 14)
    b.d(iron.face, x - 2, R(y) - 3, 5, 12)
    b.d(iron.light, x - 2, R(y) - 3, 5, 1)
  }
}

// Water running down it, drawn where it shows between the two sides.
function stream(it, b, w, t) {
  const { e, f } = b.ctx.getTransform()
  const flow = w.reduced ? 0 : t * 150
  for (let s = flow % 23; s < it.line.length; s += 23) {
    const { x, y } = it.line.at(s)
    if (x < -e - 8 || x > b.ctx.canvas.width - e + 8 || y < -f - 8 || y > b.ctx.canvas.height - f + 8)
      continue
    b.d(R(s / 23) % 2 ? water[0] : water[1], x, R(y) - 5, 5, 1)
  }
  const { x, y } = it.line.at(it.line.length)
  for (let i = 0; i < 5; i++) {
    const u = (w.reduced ? i * 0.2 : (t * 1.7 + i * 0.2) % 1) * 9
    b.d(water[i % 2], x - 6 + i * 4, y - 1 - u * (1 - u / 9) * 3, 2, 2)
  }
}

const mouth = (b, end, it) => {
  if (end.which) return
  // A frame to sit down in, with a rail worn bright by hands.
  const out = -(Math.sign(it.line.at(40).x - end.x) || 1)
  for (const dx of [-13, 13]) art.beam(b, end.x + dx, end.y - 44, end.y + 3, 5)
  art.boards(b, end.x - 19, end.y - 47, 39, 5)
  b.d(ink, end.x - 11, end.y - 38, 22, 4)
  b.d(brass.face, end.x - 11, end.y - 37, 22, 2)
  b.d(peach, end.x - 8, end.y - 37, 14, 1)
  b.d(red, end.x + out * 13 - 2, end.y - 40, 5, 9)
  b.d(cream, end.x + out * 13 - 2, end.y - 37, 5, 2)
}

/**
 * A wooden chute. She sits down and is gone; the steeper, the faster. It only runs down, unless `back` is
 * given: then a knotted rope lies in it, and she can pull herself up again.
 * Options: `to`, `back` (true, or the signal that lets the rope down), `from`, `when`, `halfway`, `sets`.
 */
export const slide = ride({
  w: 18,
  h: 30,
  rooted: true,
  oneway: true,
  word: 'Slide',
  up: 'Climb',
  stance: 'sit',
  seat: { y: 1 },
  pull: 1.1,
  bore: { w: 46, h: 48 },
  run: 'scrape',
  stride: 60,
  pace: (it) => (it.way > 0 ? 1.1 : Math.min(1.6, 300 / it.fast)),
  aboard(it, w, h) {
    it.trip.stance = it.way > 0 ? 'sit' : 'climb'
    if (it.way > 0 && it.v > 200 && w.ticks % 8 === 0)
      w.puff({ x: h.x - h.dir * 8, y: h.y - 2, count: 1, vy: -30, life: 0.4, colors: [peach, rose] })
  },
  arrive(it, w) {
    w.puff({ x: it.x, y: it.y, count: 9, wide: 10, vy: -40, spread: 40 })
  },
  track: (b, it, from, to, w) => trough(b, it, from, to, w, false),
  live(it, b, w) {
    if (it.back === undefined || (it.back !== true && !w.meets(it, it.back))) return
    along(it.line, 0, it.line.length, ({ x, y }) => b.d('#d48a59', x, R(y) - 5, 5, 1), 5)
    along(it.line, 20, it.line.length, ({ x, y }) => b.d(peach, x - 1, R(y) - 6, 3, 3), 34)
  },
  near: null,
  front: lip,
  post: mouth,
})

const log = art.sprite(50, 24, (b) => {
  b.disk(ink, 8, 15, 7, 8)
  b.d(ink, 7, 7, 36, 17)
  b.disk(ink, 43, 15, 6, 8)
  b.d(wood.dark, 8, 8, 35, 15)
  b.d(wood.face, 8, 8, 35, 10)
  b.d(wood.light, 8, 8, 35, 3)
  b.d(peach, 9, 8, 33, 1)
  for (const [x, y, w] of [
    [12, 13, 9],
    [25, 15, 12],
    [16, 18, 14],
    [33, 12, 7],
  ])
    b.d(wood.dark, x, y, w, 1)
  b.disk(wood.light, 43, 15, 5, 7)
  b.disk(wood.dark, 43, 15, 3, 5)
  b.disk(peach, 43, 15, 2, 3)
  b.d(ink, 12, 7, 24, 4)
  b.d(wood.deep, 13, 8, 22, 3)
  // A twig that never gave up.
  b.d(ink, 14, 1, 3, 7)
  b.d('#46625c', 15, 1, 1, 7)
  b.d('#91ac76', 12, 1, 4, 2)
  b.d('#91ac76', 16, 3, 3, 2)
})

/**
 * A log in a chute full of running water. It shoots down with a splash and is hauled up again by itself.
 * Options: `to`, `from`, `when`, `halfway`, `sets`.
 */
export const flume = ride({
  w: 46,
  h: 22,
  oneway: true,
  word: 'Sit on',
  call: 'Ring',
  stance: 'sit',
  seat: { x: 2, y: 12 },
  deck: { half: 20, up: 14 },
  pull: 1.1,
  brisk: 1.1,
  bore: { w: 56, h: 60 },
  run: 'water',
  stride: 70,
  step(it, w) {
    if (it.v > 120 && it.trip && w.ticks % 5 === 0)
      w.puff({
        x: it.x + facing(it) * 22,
        y: it.y - 6,
        vx: it.tx * it.v * 0.5,
        vy: -80,
        spread: 40,
        count: 2,
        life: 0.5,
        gravity: 320,
        colors: water,
      })
  },
  arrive(it, w, h) {
    if (!h) return
    w.call('splash', it.x, it.y, it)
    w.puff({
      x: it.x,
      y: it.y - 6,
      wide: 22,
      count: 34,
      vy: -150,
      spread: 90,
      gravity: 420,
      colors: water,
      size: 2,
    })
  },
  track: (b, it, from, to, w) => trough(b, it, from, to, w, true),
  live: stream,
  front: lip,
  post: mouth,
  paint: (it, b) =>
    log(b.ctx, it.x, it.y - 1, {
      slope: Math.abs(it.tx) < 0.2 ? 0 : it.ty / it.tx,
      flip: it.line.xs.at(-1) < it.line.xs[0],
    }),
})

// ---- the tube ----

const radius = 17
const middle = 17
const glass = (s, length) => s % 120 > 52 && s % 120 < 100 && s > 40 && s < length - 40

// A pipe is drawn by its cross section: every step along it, a stroke from edge to edge.
function pipe(b, line, from, to, shade) {
  along(
    line,
    from,
    to,
    ({ x, y, tx, ty }, s) => {
      for (let n = -radius; n <= radius; n++) {
        const tone = shade(n, s)
        if (tone) b.d(tone, x - ty * n, y - middle + tx * n, 2, 2)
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

/**
 * A pneumatic tube. She climbs into a capsule and is sucked through the pipe; the glass pieces show her go by.
 * It may turn any way it likes, and it does not let go on the way.
 * Options: `to` (a third number in a point rounds that corner), `from`, `far`, `when`, `halfway`, `sets`.
 */
export const tube = ride({
  w: 40,
  h: 34,
  word: 'Climb in',
  call: 'Knock',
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
        s > 40 && s < it.line.length - 40 && art.hold(b, w, x, y, { depth: 2, above: 34, tones: brass }),
      94,
    )
    pipe(b, it.line, from, to, (n) =>
      Math.abs(n) >= radius - 1 ? ink : n < -10 ? '#2b4a68' : '#1b2a4a',
    )
  },
  front(b, it, from, to) {
    const { length } = it.line
    pipe(b, it.line, from, to, (n, s) => {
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
    })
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
