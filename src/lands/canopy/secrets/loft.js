import { cream, ink, peach } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { lensRing } from '../../kit/parts/instruments/lens-ring.js'
import { note } from '../../kit/parts/notes/note.js'
import { hole } from '../../kit/parts/squares/hole.js'
import { at } from '../../kit/place.js'
import { only } from '../parts/only.js'
import { spot } from '../parts/spot.js'
import { xOf, yOf } from '../squares.js'

// The Crow's Loft over the nest that is no nest: a ring that waits for the evening. The evening
// comes in once a square of it lies in its hole again.
const R = Math.round
const evening = (w) => w.hour() >= 16.5 && w.hour() < 22
const mended = (w) => w.found.has('home:burrows-3')
const ring = { x: xOf(31) + 8, y: yOf(7) - 28 }

// Light comes through the boards from above, where the eight others are only straw.
const underLight = {
  layer: 1,
  paint(it, b, w, t) {
    const [x, y] = [R(it.x), R(it.y)]
    const flicker = w.reduced ? 0 : R(Math.sin(t * 1.3))
    b.d('#ffe59a', x - 11, y, 22, 1)
    b.d('#ffbe74', x - 13 + flicker, y + 1, 26 - 2 * flicker, 1)
    emit(b.ctx, x, y + 6, 26, '#ffbe74', 0.5)
  },
}

// What falls in through the mended hole, over the leaves and onto the ring.
const dusk = {
  layer: 1,
  light: (it, w) => (w.meets(it) ? { x: ring.x + 40, y: ring.y, radius: 92 } : null),
  paint(it, b, w, t) {
    if (!w.meets(it)) return
    const from = { x: xOf(38), y: yOf(4) + 8 }
    const breathes = w.reduced ? 0.17 : 0.17 + 0.02 * Math.sin(t * 0.8)
    b.ctx.save()
    for (const [wide, strong] of [
      [7, breathes],
      [4, breathes],
    ]) {
      b.ctx.globalAlpha = strong
      b.ctx.fillStyle = '#ffcc87'
      b.ctx.beginPath()
      b.ctx.moveTo(from.x, from.y - wide)
      b.ctx.lineTo(ring.x, ring.y - wide - 3)
      b.ctx.lineTo(ring.x, ring.y + wide + 3)
      b.ctx.lineTo(from.x, from.y + wide)
      b.ctx.fill()
    }
    b.ctx.restore()
    for (let n = 0; n < 5; n++) {
      const u = w.reduced ? n / 5 : (n / 5 + t * 0.02) % 1
      b.d(cream, from.x + (ring.x - from.x) * u, from.y + 6 * Math.sin(n * 3 + t * 0.6) + 8 * u, 1, 1)
    }
  },
}

// ---- what the beam gets to ----

const answers = 6
/** On the coarse hill, far out, a window. It says yes three times, and once in every evening from then on. */
const reply = {
  always: true,
  layer: -9,
  start: (it) => (it.since = null),
  step(it, w) {
    if (!w.on(it.land, 'beam')) return
    if (it.since === null) {
      it.since = w.time
      if (!w.kept(it)) {
        w.keep(it)
        w.glance(it.x + 90, it.y + 20, 4)
        w.event ??= 'secret'
      }
    }
    const age = w.time - it.since
    const n = Math.floor(age / 1.4)
    if (age < answers && n < 3 && n !== it.blink) {
      it.blink = n
      w.noise('glass-note', w.hero.x - 120, w.hero.y - 40, { note: 2 + n, volume: 0.6 })
    }
  },
  paint(it, b, w) {
    if (it.since === null || w.hero.old) return
    const age = w.time - it.since
    const on = age < answers ? age % 1.4 < 0.8 : evening(w)
    if (!on) return
    const [x, y] = [R(it.x), R(it.y)]
    b.d('#7a4a64', x - 6, y - 6, 12, 12)
    b.d('#ffbe74', x - 5, y - 5, 10, 10)
    b.d('#fff3bb', x - 3, y - 4, 4, 5)
    b.d('#7a4a64', x, y - 5, 1, 10)
    emit(b.ctx, x, y, age < answers ? 34 : 18, '#ffbe74', 0.8)
  },
}

// A bud on the roof of the station's hut. In the light it opens, and what is in it is a drawing of a way through
// the air: the eight warm places, one after the other, and one bird.
const stops = [
  [-26, 6],
  [-16, -7],
  [-3, -12],
  [11, -10],
  [24, -4],
  [27, 7],
  [10, 10],
  [-9, 11],
]
const flower = {
  always: true,
  layer: 2,
  start: (it) => (it.open = 0),
  step(it, w, dt) {
    const goal = w.on(it.land, 'beam') && (evening(w) || w.hour() < 6) ? 1 : 0
    it.open = w.reduced ? goal : it.open + Math.max(-dt * 0.6, Math.min(dt * 0.6, goal - it.open))
  },
  light: (it) => (it.open > 0.3 ? { x: it.x, y: it.y - 34, radius: 74 * it.open } : null),
  paint(it, b, w, t) {
    const [x, y, u] = [R(it.x), R(it.y), it.open]
    b.d(ink, x - 2, y - 17, 4, 17)
    b.d('#4d7a56', x - 1, y - 17, 2, 17)
    b.d(ink, x + 1, y - 9, 8, 4)
    b.d('#8fae62', x + 2, y - 8, 6, 2)
    const top = y - 24
    if (u < 0.1) {
      b.disk(ink, x, top + 2, 5, 9)
      b.disk('#3d4668', x, top + 2, 4, 8)
      b.d('#6f7390', x - 2, top - 3, 1, 9)
      return
    }
    const [half, tall] = [R(8 + 30 * u), R(9 + 12 * u)]
    for (let n = 0; n < 9; n++) {
      const a = Math.PI * (n / 8)
      const [p, q] = [x + Math.cos(a) * half * 0.86, top - Math.sin(a) * tall * 0.4]
      b.disk(ink, p, q, 9 * u + 2, 11 * u + 2)
      b.disk(n % 2 ? '#8e79b8' : '#b7a5d6', p, q, 9 * u + 1, 11 * u + 1)
    }
    b.disk(ink, x, top, half, tall)
    b.disk('#1c2350', x, top, half - 1, tall - 1)
    if (u < 0.8) return
    for (const [n, [p, q]] of stops.entries()) {
      const [p2, q2] = stops[(n + 1) % stops.length]
      for (let i = 1; i < 5; i++)
        b.d('#7f86bd', x + p + ((p2 - p) * i) / 5, top + q + ((q2 - q) * i) / 5)
      b.d('#ffbe74', x + p - 1, top + q - 1, 3, 3)
      b.d(cream, x + p, top + q, 1, 1)
    }
    const way = w.reduced ? 2.3 : (t * 0.5) % stops.length
    const n = Math.floor(way)
    const [[p, q], [p2, q2]] = [stops[n], stops[(n + 1) % stops.length]]
    const [fx, fy] = [x + p + (p2 - p) * (way - n), top + q + (q2 - q) * (way - n)]
    b.d(peach, fx - 2, fy - 1, 4, 2)
    b.d('#e17c50', fx + 1, fy - 1, 2, 1)
    emit(b.ctx, x, top, 60, '#b7a5d6', 0.5 * u)
  },
}

export const loft = [
  at(30, 6, spot({ id: 'loft', w: 13 * 16, h: 4 * 16 })),
  at(28, 12, { kind: underLight, free: true, dx: -8, dy: -7, w: 28, h: 8 }),
  at(26, 6, note({ id: 'page:crayon-2', lies: 'flat', dx: 18 })),
  at(38, 4, hole({ art: 'burrows-3', view: 'dusk' })),
  at(35, 6, { kind: dusk, free: true, w: 130, h: 60, when: [mended, evening] }),
  at(
    31,
    6,
    only(lensRing({ id: 'dusk-ring', aim: 184.6, eye: 28, wide: 12, long: 60, light: 'sky', when: [mended, evening], sets: 'beam', keep: true })), // prettier-ignore
  ),
  at(0, 5, { kind: reply, id: 'answer', free: true, dx: -96, w: 20, h: 20 }),
  at(6, 4, { kind: flower, id: 'night-flower', free: true, w: 40, h: 40, dy: -54, dx: 2 }),
].flat()
