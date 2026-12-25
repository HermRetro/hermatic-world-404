import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { odds } from '../../odds.js'
import { still } from '../../kit/paint/decor.js'
import { at } from '../../kit/place.js'
import { odd } from '../../kit/parts/finds/odd.js'
import { seat } from '../../kit/parts/places/seat.js'
import { square } from '../../kit/parts/squares/square.js'
import { toy } from '../../kit/parts/toy.js'
import { ring } from '../../kit/ring.js'
import { prompts } from '../../words.js'

// Secrets 4, 14 and 19: what is among the hats, and what is behind the wall to the left of them.
const R = Math.round

const smallest = still(18, 9, (b, w, h) => {
  b.d(ink, 0, h - 4, w, 4)
  b.d('#4a2f56', 1, h - 3, w - 2, 2)
  b.d(ink, 4, 0, 10, 6)
  b.d('#6d3945', 5, 1, 8, 5)
  b.d('#c57351', 5, 4, 8, 1)
})

// The heap bears whoever jumps onto its top, for hats have been trodden on before.
const crown = {
  box: (it) => ({ left: it.x - 13, right: it.x + 13, top: it.y - 48, bottom: it.y - 42, ledge: true }),
}

// Left gloves on two strings. In the draught all of them wave a little, and when somebody waves first, much more.
/** @type {[string, string][]} */
const tones = [
  ['#c57351', '#ffcc87'],
  ['#2f7f97', '#6fa9bd'],
  ['#ead9b4', '#fff3bb'],
  ['#7a3344', '#b5533f'],
  ['#63a68e', '#a5d4b5'],
]
function glove(b, x, y, [base, lit], lean, small) {
  const n = small ? 1 : 2
  b.d(ink, x - n - 1, y - 1, 2 * n + 3, 4)
  b.d('#d48a59', x - 1, y - 2, 2, 3)
  // It hangs by its cuff: palm, four fingers, and the thumb on the left.
  b.d(ink, x - n - 2, y + 2, 2 * n + 5, 6)
  b.d(base, x - n - 1, y + 2, 2 * n + 3, 5)
  b.d(lit, x - n - 1, y + 2, 1, 5)
  for (let f = -n; f <= n; f++) {
    const u = x + f + R(lean * (0.7 + f * 0.1))
    b.d(ink, u - 1, y + 7, 3, 4 - Math.abs(f - 0.5))
    b.d(f % 2 ? base : lit, u, y + 7, 1, 3 - Math.abs(f - 0.5))
  }
  b.d(ink, x + n + 1 + R(lean * 0.3), y + 3, 3, 3)
  b.d(base, x + n + 1 + R(lean * 0.3), y + 4, 2, 1)
}

const gloves = toy({
  id: 'gloves',
  w: 60,
  h: 44,
  word: prompts.wave,
  lasts: 2.6,
  does: (it, w) => void w.noise('cloth', it.x, it.y - 30),
  lives(it, w) {
    if (!it.due || w.time < it.due[0]) return
    it.due.shift()
    if (!it.due.length) it.due = null
    // The ring comes out of a wall that ought to stop it.
    ring(w, it.land, it.x + 62, it.y - 40, { from: 8, to: 70, lasts: 1.6 })
    w.noise('bell', it.x, it.y - 30, { soft: true, pitch: 0.7 })
  },
  paint(b, x, y, u, it, t) {
    for (const [row, high] of [54, 34].entries()) {
      const top = y - high
      for (let v = -30; v <= 30; v += 2) b.d('#d48a59', x + v, top + R(3 - (v / 30) ** 2 * 3), 2, 1)
      for (const n of [0, 1, 2, 3, 4]) {
        const X = x - 24 + n * 12 + row * 3
        const much = 1 + 3 * Math.sin(Math.PI * u)
        const lean = Math.sin(t * (1.6 + u * 2) + n * 0.8 + row) * much
        glove(b, X, top + 5, tones[(n + row * 2) % tones.length], lean, (n + row) % 3 === 2)
      }
    }
  },
})
// The great bell answers through the wall as soon as there is another one to answer.
gloves.kind = {
  ...gloves.kind,
  hear(it, w, call) {
    if (call.name !== 'bell' || call.by?.name !== 'fog-bell' || !w.on(it.land, 'marsh/bell')) return
    if (!it.due) it.due = [w.time + 2.8, w.time + 4.6]
  },
}

const candle = {
  layer: -2,
  paint(it, b, w, t) {
    const [x, y] = [R(it.x), R(it.y)]
    b.d(ink, x - 7, y - 4, 14, 4)
    b.d('#8d93ab', x - 6, y - 3, 12, 3)
    for (const [u, tall] of [
      [-4, 9],
      [0, 14],
      [4, 6],
    ]) {
      b.d(ink, x + u - 2, y - 4 - tall, 4, tall)
      b.d('#ead9b4', x + u - 1, y - 3 - tall, 2, tall - 1)
      const up = w.reduced ? 0 : R(Math.sin(t * 2.3 + u) * 0.6)
      b.d('#f39b57', x + u - 1, y - 8 - tall - up, 2, 4 + up)
      b.d('#fff3bb', x + u - 1, y - 6 - tall, 1, 2)
    }
    emit(b.ctx, x, y - 16, 62, '#ffcc87', 0.75)
  },
}
const bench = (b, x, y) => {
  b.d(ink, x - 13, y - 12, 26, 5)
  b.d('#9f514b', x - 12, y - 11, 24, 3)
  b.d('#ed965b', x - 12, y - 11, 24, 1)
  for (const u of [-10, 7]) {
    b.d(ink, x + u - 1, y - 7, 5, 7)
    b.d('#6d3945', x + u, y - 7, 3, 7)
  }
}

export const pocket = [
  at(88, 72, { kind: crown, w: 26, h: 48 }),
  at(88, 69, square({ art: 'harbour-4', roam: 0 })),
  at(91, 72, { kind: { layer: 0, paint: (it, b) => smallest(b.ctx, it.x, it.y) }, w: 18, h: 9, dx: -9 }),
  at(91, 72, odd({ ...odds.harbour, dx: -9, dy: -6, free: true })),
  at(83, 72, gloves),
  at(82, 72, { kind: candle, w: 14, h: 20 }),
  at(84, 72, seat({ high: 12, face: -1, draw: bench })),
]
