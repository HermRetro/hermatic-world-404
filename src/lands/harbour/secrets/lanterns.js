import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { at } from '../../kit/place.js'
import { toward } from '../../kit/numbers.js'
import { size } from '../../kit/tiles.js'
import { still } from '../../kit/paint/decor.js'
import { note } from '../../kit/parts/notes/note.js'
import { seat } from '../../kit/parts/places/seat.js'
import { listener } from '../../kit/parts/tapes/listener.js'
import { toy } from '../../kit/parts/toy.js'
import { prompts } from '../../words.js'

// Secret 7. Eight paper lanterns, tied down like something that might get away. They know one tune, and when they hear
// it they light up and rise as far as their strings let them, and two pairs of them take a board along.
const R = Math.round
const smooth = (k) => k * k * (3 - 2 * k)
const lit = 'lantern-stair'
const wide = 46

const paper = (tones) =>
  still(20, 26, (b, w, h) => {
    const x = w / 2
    b.d(ink, x - 4, 0, 8, 3)
    b.d('#9f514b', x - 3, 1, 6, 1)
    for (let v = 0; v < 20; v++) {
      const half = R(9 * Math.sqrt(1 - ((v - 9.5) / 11) ** 2))
      b.d(ink, x - half, 3 + v, 2 * half, 1)
      if (v && v < 19) {
        b.d(v % 4 ? tones[0] : tones[1], x - half + 1, 3 + v, 2 * half - 2, 1)
        b.d(tones[2], x - half + 1, 3 + v, Math.max(1, R(half * 0.5)), 1)
      }
    }
    b.d(ink, x - 4, h - 4, 8, 3)
  })
const cold = paper(['#4a3d5c', '#33244a', '#6b5a78'])
const warm = paper(['#f39b57', '#c57351', '#ffcc87'])

function lantern(b, x, foot, on, sway) {
  const X = R(x + sway)
  ;(on ? warm : cold)(b.ctx, X, foot)
  if (!on) return
  b.d('#fff3bb', X - 2, foot - 13, 4, 6)
  emit(b.ctx, X, foot - 11, 52, '#ffb060', 0.7)
}

const kind = {
  layer: -1,
  start(it, w) {
    it.goal = [it.homeX + it.aside * size, it.homeY - it.high * size]
    it.up = 0
    it.since = w.time
  },
  step(it, w, dt) {
    // In a game that goes on they are up there already.
    if (w.time - it.since < 0.1 && w.on(it.land, lit)) it.up = 1
    if (!w.on(it.land, lit) || it.up === 1) return
    const before = it.up
    it.up = w.reduced ? 1 : toward(it.up, 1, dt / it.slow)
    if (!before) w.noise('rustle', it.x, it.y - 20)
    if (it.up === 1 && it.board) w.noise('ropes', it.x, it.y, { soft: true })
  },
  // Only when it has come to rest, so that it lifts nobody and pins nobody.
  box(it) {
    if (!it.board || it.up < 1) return null
    const top = it.goal[1]
    return {
      left: it.goal[0] - wide / 2,
      right: it.goal[0] + wide / 2,
      top,
      bottom: top + 6,
      ledge: true,
    }
  },
  paint(it, b, w, t) {
    const k = smooth(it.up)
    const x = it.homeX + (it.goal[0] - it.homeX) * k
    const rest = it.homeY - (it.board ? 0 : 19)
    const y = rest + (it.goal[1] - rest) * k
    const pull = w.reduced ? 0 : Math.sin(t * (1.1 + it.homeX * 0.013) + it.homeX) * 2
    const on = it.up > 0.05
    // The peg in the ground and the string that holds it back.
    const peg = [R(it.homeX), R(it.homeY)]
    b.d(ink, peg[0] - 2, peg[1] - 5, 5, 6)
    b.d('#6b7ba6', peg[0] - 1, peg[1] - 4, 3, 4)
    if (!it.board) {
      b.line('#d48a59', peg[0], peg[1] - 4, x + pull, y - 12, 1)
      return lantern(b, x, y - 10, on, pull)
    }
    const left = R(x - wide / 2)
    const top = R(y) - (it.up ? 0 : 5)
    b.line('#8a5a4c', peg[0], peg[1] - 3, R(x), top + 5, 1)
    for (const u of [4, wide - 5]) {
      b.line('#d48a59', left + u, top, left + u + pull, top - 34, 1)
      lantern(b, left + u, top - 32, on, pull)
    }
    b.d(ink, left - 1, top - 1, wide + 2, 7)
    b.d('#9f514b', left, top, wide, 5)
    b.d('#ffcc87', left, top, wide, 1)
    for (const u of [4, wide - 5]) b.d('#41234b', left + u - 1, top + 2, 3, 2)
  },
}

/** One that rises by so many squares to the side and up; with `board` it is a pair and takes a board along. */
const rising = (aside, up, more) => ({
  kind,
  w: 46,
  h: 40,
  slow: 2.4,
  free: true,
  aside,
  high: up,
  ...more,
})

// Up in the nook it is a halt. Its arm goes up for whoever asks, and no train has ever minded.
const post = still(16, 58, (b, w, h) => {
  b.d(ink, 5, 0, 6, h)
  b.d('#6d3945', 6, 1, 4, h - 1)
  b.d('#9f514b', 6, 1, 2, h - 1)
  b.d('#ed965b', 6, 1, 1, h - 1)
  b.d(ink, 2, h - 4, 12, 4)
  b.d('#8d93ab', 3, h - 3, 10, 3)
})
const arm = toy({
  id: 'halt',
  w: 14,
  h: 52,
  reach: 5,
  dx: 8,
  word: prompts.raiseSignal,
  lasts: 3,
  does(it, w) {
    w.noise('lever', it.x, it.y - 40)
    // Something answers, very far away and not on these rails.
    w.noise('behind:far-train', it.x + 400, it.y, { soft: true })
  },
  paint(b, x, y, u) {
    post(b.ctx, x, y)
    const lift = Math.min(1, Math.min(u, 1 - u) * 8) * 1.1
    const [X, Y] = [x + Math.cos(0.5 - lift) * 20, y - 50 + Math.sin(0.5 - lift) * 20]
    b.line(ink, x, y - 51, X, Y - 1, 6)
    b.line('#e17c50', x + 1, y - 50, X, Y, 4)
    b.d('#fff3bb', X - 5, Y, 3, 4)
  },
})
const bench = (b, x, y) => {
  b.d(ink, x - 15, y - 12, 30, 5)
  b.d('#9f514b', x - 14, y - 11, 28, 3)
  b.d('#ed965b', x - 14, y - 11, 28, 1)
  for (const u of [-12, 8]) {
    b.d(ink, x + u, y - 7, 5, 7)
    b.d('#6d3945', x + u + 1, y - 7, 3, 6)
  }
}

export const stair = [
  at(57, 55, rising(-1, 3, { board: true })),
  at(54, 55, rising(-1.4, 6, { board: true, slow: 3.4 })),
  at(45, 55, rising(0, 3.4, { slow: 4 })),
  at(47, 55, rising(0.4, 4, { slow: 3 })),
  at(49, 55, rising(1.6, 11.6, { slow: 3.6 })),
  at(50, 55, rising(4, 10.6, { slow: 4.4 })),
  at(
    55,
    55,
    listener({ id: 'paper-horn', look: 'cone', tune: 'starlight', sets: lit, faces: 1, dx: -4 }),
  ),
  at(47, 46, note({ id: 'page:cal-4', dx: -6, reach: 9, lies: 'pinned' })),
  at(45, 46, seat({ high: 12, face: 1, draw: bench })),
  at(48, 46, arm),
]
