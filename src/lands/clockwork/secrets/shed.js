import { bats } from '../../kit/parts/creatures/index.js'
import { label } from '../../kit/parts/notes/label.js'
import { hole } from '../../kit/parts/squares/hole.js'
import { square } from '../../kit/parts/squares/square.js'
import { at } from '../../kit/place.js'
import { still } from '../../kit/paint/decor.js'
import { romans, numeral } from '../look/numerals.js'
import { small, sway } from '../parts/small.js'
import { tinMouse } from '../parts/tinmouse.js'
import { labels, prints } from '../texts.js'

// The end of the line and the wheels beside it: what waits here has been waiting for a long time.
const ink = '#17101c'
const R = Math.round

// ---- the clock with a piece missing

const face = still(60, 70, ({ d, disk }) => {
  d(ink, 3, 3, 54, 60)
  d('#6d3945', 4, 4, 52, 58)
  d('#a8624a', 4, 4, 52, 3)
  d('#ed965b', 4, 4, 52, 1)
  for (const y of [0, 60]) {
    d(ink, 0, y, 60, 7)
    d('#a8624a', 1, y + 1, 58, 5)
    d('#ffcc87', 1, y + 1, 58, 1)
  }
  disk(ink, 30, 33, 25)
  disk('#d98a52', 30, 33, 24)
  disk(ink, 30, 33, 22)
  disk('#f2e3c4', 30, 33, 21)
  disk('#fff6dc', 28, 31, 16)
  for (const [n, word] of romans.entries()) {
    const a = (n * Math.PI) / 6
    if (n % 3 && n !== 5) d(ink, 29 + 18 * Math.sin(a), 32 - 18 * Math.cos(a), 2, 2)
    else numeral(d, word, R(30 + 16 * Math.sin(a)), R(31 - 16 * Math.cos(a)), ink)
  }
})
const mended = (w) => w.found.has('home:clockwork-1')
const hand = (b, x, y, part, long, tone) => {
  const [s, c] = [Math.sin(part * 2 * Math.PI), Math.cos(part * 2 * Math.PI)]
  b.line(tone, x, y, x + long * s, y - long * c, 2)
}

/** It hangs behind its own missing piece, and tells no time without it. */
const wallClock = small({
  id: 'shed-clock',
  layer: -5,
  w: 60,
  h: 66,
  free: true,
  draw: (b, x, y) => face(b.ctx, x, y),
})
/** Its hands, over the piece. They hang down until it is back, and from then on it strikes with the great one. */
const wallHands = small({
  layer: -3,
  w: 40,
  h: 40,
  free: true,
  begins: (it) => (it.left = 0),
  lives(it, w) {
    if (!mended(w)) return
    if (w.sky.struck !== null) [it.left, it.next] = [w.sky.struck % 12 || 12, w.time + 0.4]
    if (!it.left || w.time < it.next) return
    it.left--
    it.next = w.time + 0.8
    it.at = w.time
    w.noise('triangle', it.x, it.y, { range: 420, volume: 0.7 })
  },
  draw(b, x, y, age, it, w) {
    const hour = mended(w) ? w.sky.clock() : null
    const u = age < 0.5 ? R(sway(age, 0.5, 2, 40)) : 0
    hand(b, x + u, y, hour === null ? 0.5 : (hour / 12) % 1, 10, ink)
    hand(b, x + u, y, hour === null ? 0.515 : hour % 1, 16, '#6d3945')
    b.disk(ink, x + u, y, 2)
    b.d('#ffcc87', x + u - 1, y - 1, 1, 1)
  },
})

// ---- what stands about

const benchArt = still(44, 22, ({ d }) => {
  for (const x of [6, 34]) {
    d(ink, x, 9, 5, 13)
    d('#605878', x + 1, 9, 2, 12)
  }
  d(ink, 1, 5, 42, 6)
  d('#8f8ba4', 2, 6, 40, 4)
  d('#d5e4f0', 2, 6, 40, 1)
  for (let x = 6; x < 40; x += 7) d('#605878', x, 8, 3, 1)
  d(ink, 1, 0, 42, 4)
  d('#8f8ba4', 2, 1, 40, 2)
  d('#d5e4f0', 2, 1, 40, 1)
  for (const x of [4, 38]) d(ink, x, 3, 2, 3)
})
const bench = small({
  id: 'tin-bench',
  layer: -2,
  w: 40,
  h: 20,
  word: 'Tap',
  sounds: ['clank', [0.25, 'glass-tap', { pitch: 0.7 }]],
  draw: (b, x, y, age) => benchArt(b.ctx, x + R(sway(age, 0.5, 1.4, 50)), y),
})

const caseArt = still(34, 26, ({ d }) => {
  d(ink, 12, 0, 10, 5)
  d('#6d3945', 13, 1, 8, 2)
  d(ink, 13, 3, 8, 2)
  d(ink, 0, 4, 34, 22)
  d('#8a4a43', 1, 5, 32, 20)
  d('#b0684c', 1, 5, 32, 3)
  d('#ed965b', 1, 5, 32, 1)
  for (const x of [5, 26]) {
    d('#4a2836', x, 5, 3, 20)
    d('#ffcc87', x, 12, 3, 3)
  }
  // Labels of places it has been to, and one of a place it has not.
  d('#4fa088', 11, 10, 7, 5)
  d('#f2e3c4', 19, 14, 6, 6)
  d('#9f514b', 20, 16, 4, 1)
  d('#8fb0d8', 12, 18, 5, 4)
})
/** It hums when nobody is looking for the tune. Somebody of brass sits on it and keeps an eye on her. */
const suitcase = small({
  id: 'suitcase',
  w: 34,
  h: 30,
  word: 'Knock',
  lasts: 2.4,
  sounds: ['knock', [0.2, 'wood']],
  does: (it, w) => w.say(prints.suitcase, it, { murmur: true }),
  lives(it, w) {
    if (w.ticks % 480 === 0 && w.time - it.at > 5)
      w.noise('hum', it.x, it.y, { volume: 0.3, range: 150 })
  },
  draw(b, x, y, age, it, w, t) {
    const hums = age >= 2.4 && t ? R(0.5 + 0.5 * Math.sin(t * 40)) * (Math.floor(t / 4) % 2) : 0
    caseArt(b.ctx, x + hums, y)
    const dir = Math.sign(w.hero.x - x) || 1
    const up = age < 0.6 ? R(9 * Math.sin((age / 0.6) * Math.PI)) : 0
    const v = y - 23 - up
    const beat = up && Math.floor(age * 20) % 2 ? 4 : 0
    b.d(ink, x - 5, v - 7, 10, 7)
    b.d('#d98a52', x - 4, v - 6, 8, 5)
    b.d('#ffcc87', x - 4, v - 6, 8, 1)
    b.d(ink, x - 3 - dir, v - 5 - beat, 5, 3)
    b.d('#a8624a', x - 2 - dir, v - 5 - beat, 4, 2)
    b.d(ink, x + 3 * dir - 3, v - 12, 7, 7)
    b.d('#ed965b', x + 3 * dir - 2, v - 11, 5, 5)
    b.d(ink, x + 3 * dir + dir - (dir < 0 ? 1 : 0), v - 10, 1, 2)
    b.d('#ffe3a0', x + 7 * dir - (dir < 0 ? 1 : 0), v - 9, 2, 1)
    b.d(ink, x - 6 * dir - 1, v - 5, 3, 2)
    b.d(ink, x - 1, v, 1, 2)
    b.d(ink, x + 1, v, 1, 2)
  },
})

/** The buffer at the end of the rails. It has been hit once, and is still a little proud of it. */
const buffer = small({
  id: 'buffer',
  w: 20,
  h: 22,
  word: 'Push',
  sounds: ['twang', [0.3, 'spring', { volume: 0.5 }]],
  draw(b, x, y, age) {
    const u = R(sway(age, 1, 5, 18))
    b.d(ink, x - 9, y - 20, 7, 20)
    b.d('#6d3945', x - 8, y - 19, 5, 19)
    b.d('#ed965b', x - 8, y - 19, 5, 1)
    b.d(ink, x - 2, y - 15, 8 + u, 5)
    for (let n = 0; n < 4; n++) b.d('#a9a2c0', x - 1 + R((n * (7 + u)) / 4), y - 14, 1, 3)
    b.disk(ink, x + 7 + u, y - 13, 3, 6)
    b.disk('#d98a52', x + 7 + u, y - 13, 2, 5)
    b.d('#ffcc87', x + 6 + u, y - 17, 1, 6)
  },
})

export const shed = [
  at(32, 36, square({ art: 'clockwork-1', roam: 10 })),
  at(8, 35, bench),
  at(
    28,
    32,
    { ...wallClock, dx: -8, dy: 15 },
    { ...hole({ art: 'clockwork-1', view: 'room' }) },
    { ...wallHands, dx: -8, dy: -22 },
  ),
  at(5, 35, suitcase),
  at(2, 35, buffer),
]

export const wheels = [
  at(74, 23, bats({ id: 'gallery-bats', count: 7, over: [-64, -16], dip: 60 })),
  at(63, 35, tinMouse({ id: 'tin-mouse' })),
  at(64, 35, label({ text: labels.tinMouse, look: 'card', width: 88, up: 21, dx: -3 })),
]
