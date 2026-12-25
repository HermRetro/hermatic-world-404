import * as art from './art.js'
import { ride } from '../../ride.js'
import { along, facing } from './rails.js'
import { ink, red, rose, peach, cream } from '../../../../art/brush.js'
import { wood, iron, brass } from './art.js'
import { prompts } from '../../../words.js'

const R = Math.round
const water = ['#a5f3ee', '#5fb7c6', '#2f7f97']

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
  word: prompts.slide,
  up: prompts.climb,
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
  word: prompts.sitOn,
  call: prompts.ring,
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
