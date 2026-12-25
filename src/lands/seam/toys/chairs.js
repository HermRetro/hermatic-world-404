import { emit } from '../../../lighting/lights.js'
import { ink, paper, plaster, spines, wood } from '../look/tones.js'
import { puff, R, S, says, swell } from './draw.js'

// What answers in the library: what one sits on, reads by and looks at. How such a drawing is written stands in
// `parts/touch.js`.

export const lamp = {
  w: 22,
  h: 28,
  lasts: 0.3,
  voice: 'switch',
  word: (it) => (it.on ? 'Put out' : 'Light'),
  shine: { up: 16, radius: 70 },
  paint(b, x, y, { on }) {
    const { d } = b
    d(ink, x - 7, y - 4, 14, 4)
    d(wood.gold, x - 6, y - 3, 12, 2)
    d(wood.rim, x - 6, y - 3, 8)
    d(ink, x - 2, y - 18, 4, 15)
    d(wood.gold, x - 1, y - 18, 2, 14)
    for (let n = 0; n < 8; n++) {
      d(ink, x - 6 - (n >> 1), y - 27 + n, 13 + 2 * (n >> 1), 1)
      d(on ? '#3f8f6a' : '#1f6656', x - 5 - (n >> 1), y - 27 + n, 11 + 2 * (n >> 1), 1)
    }
    d(on ? '#7fcf9a' : '#3f8f6a', x - 5, y - 26, 4, 3)
    d(ink, x - 10, y - 19, 21, 1)
    d(on ? '#fff3bb' : '#1f6656', x - 8, y - 18, 17, on ? 2 : 1)
    // Its little chain.
    d(wood.rim, x + 5, y - 17, 1, 5)
    d(wood.rim, x + 4, y - 12, 3, 2)
    if (on) emit(b.ctx, x, y - 14, 74, 0xffcc87, 0.8)
  },
}

/** The same on a pile of books, for where there is no table. */
export const lampOnBooks = {
  ...lamp,
  h: 42,
  shine: { up: 30, radius: 80 },
  paint(b, x, y, s) {
    for (const [n, tone] of [spines[0], spines[3], spines[4]].entries()) {
      const u = (n * 5) % 4
      b.d(ink, x - 11 + u, y - 5 - n * 5, 21, 6)
      b.d(tone, x - 10 + u, y - 4 - n * 5, 19, 4)
      b.d(paper.face, x + 6 + u, y - 4 - n * 5, 3, 4)
    }
    lamp.paint(b, x, y - 15, s)
  },
}

const lands = [
  '..11..111...',
  '.1111.1111..',
  '.111...111.1',
  '..11...11.11',
  '..1....1....',
  '.......1..1.',
]
export const globe = {
  w: 26,
  h: 36,
  lasts: 3,
  voice: 'rustle',
  word: says('Turn'),
  paint(b, x, y, { u, look }) {
    const { d, disk } = b
    d(ink, x - 8, y - 4, 17, 4)
    d(wood.light, x - 7, y - 3, 15, 2)
    d(ink, x - 1, y - 12, 4, 9)
    d(wood.gold, x, y - 12, 2, 8)
    disk(ink, x, y - 22, 13)
    disk(wood.gold, x, y - 22, 12)
    disk(ink, x, y - 22, 11)
    disk('#2f6f78', x, y - 22, 10)
    // Land goes by, fast at first and then as if it had never been in a hurry.
    const gone = u === null ? 0 : R(36 * (1 - (1 - u) ** 2)) * look
    for (let v = 0; v < 6; v++) {
      const half = [7, 9, 10, 10, 9, 7][v]
      for (let n = -half; n <= half; n++) {
        const c = (((R(n * 0.6) + gone + 6) % 12) + 12) % 12
        if (lands[v][c] === '1')
          d(n < -3 ? '#d6b27a' : '#a8844f', x + n, y - 29 + v * 2 + (v > 2 ? 1 : 0), 1, 2)
      }
    }
    d('#7fc0c0', x - 5, y - 30, 4)
    d('#7fc0c0', x - 7, y - 28, 2, 2)
    d(ink, x - 1, y - 36, 3, 2)
  },
}

/** Somebody of plaster, with something on their ears. It follows her about, but only when she asks. */
export const bust = {
  w: 24,
  h: 42,
  lasts: 0.8,
  voice: 'stone',
  sounds: { soft: true },
  word: says('Touch'),
  touch(it, w, h) {
    it.way = Math.sign(h.x - it.x) || 1
    puff(w, it.x, it.y - 34, { count: 4 })
  },
  paint(b, x, y, { u, it }) {
    const { d, disk } = b
    d(ink, x - 9, y - 16, 19, 16)
    d(plaster[1], x - 8, y - 15, 17, 15)
    d(plaster[2], x - 8, y - 15, 6, 15)
    d(plaster[3], x - 8, y - 15, 17)
    d(ink, x - 8, y - 11, 17)
    // Shoulders, neck, and a head that has turned a little.
    d(ink, x - 9, y - 22, 19, 7)
    d(plaster[2], x - 8, y - 21, 17, 5)
    d(plaster[3], x - 8, y - 21, 12)
    d(ink, x - 3, y - 26, 7, 5)
    d(plaster[1], x - 2, y - 26, 5, 5)
    const way = u !== null && u < 0.5 ? 0 : (it.way ?? 1)
    disk(ink, x, y - 32, 8, 9)
    disk(plaster[2], x, y - 32, 7, 8)
    disk(plaster[3], x - 2, y - 34, 4, 5)
    d(ink, x + way * 7 - (way < 0 ? 2 : 0), y - 32, 3, 3)
    d(plaster[2], x + way * 7 - (way < 0 ? 1 : 0), y - 32, 2, 2)
    for (const n of way ? [way * 2, way * 5] : [-3, 3]) {
      d(plaster[0], x + n, y - 34, 2, 2)
      d(plaster[0], x + n - 1, y - 36, 3)
    }
    d(plaster[0], x + way * 3 - 1, y - 27, 4)
    // Curls, and over them the band of the headphones.
    for (let n = -6; n < 7; n += 3) d(plaster[1], x + n, y - 40 + (Math.abs(n) >> 1), 3, 3)
    for (let n = -8; n <= 8; n++) d(ink, x + n, y - 42 + R((n * n) / 9), 1, 2)
    if (way >= 0) disk(ink, x - 7, y - 31, 3, 4)
    if (way <= 0) disk(ink, x + 7, y - 31, 3, 4)
    d('#c57351', x - (way || 1) * 7 - 1, y - 33, 2, 4)
  },
}

export const armchair = {
  w: 36,
  h: 34,
  lasts: 1.6,
  voice: 'sigh',
  word: says('Press'),
  seat: [12, 13],
  touch: (it, w) => puff(w, it.x, it.y - 16),
  paint(b, x, y, { u }) {
    const { d } = b
    const low = R(3 * swell(u))
    d(ink, x - 14, y - 34, 28, 26)
    d('#8f4450', x - 13, y - 33, 26, 24)
    d('#b45a5c', x - 13, y - 33, 26, 2)
    d('#6d3345', x + 8, y - 31, 5, 22)
    for (const [n, v] of [
      [-7, -26],
      [1, -26],
      [-3, -20],
    ])
      d('#5a2a3c', x + n, y + v, 2, 2)
    d(ink, x - 13, y - 16 + low, 26, 9 - low)
    d('#a8505a', x - 12, y - 15 + low, 24, 7 - low)
    d('#d07a6c', x - 12, y - 15 + low, 24)
    for (const side of [-1, 1]) {
      const u0 = side < 0 ? x - 18 : x + 11
      d(ink, u0, y - 21, 7, 19)
      d('#8f4450', u0 + 1, y - 20, 5, 16)
      d('#d07a6c', u0 + 1, y - 20, 5)
    }
    d(ink, x - 12, y - 8, 24, 6)
    d('#6d3345', x - 11, y - 7, 22, 4)
    for (const n of [-15, 12]) {
      d(ink, x + n, y - 3, 4, 3)
      d(wood.gold, x + n + 1, y - 3, 2, 2)
    }
  },
}

/** A tall clock without hands. Somebody has wound it anyway, and so may she. */
export const clock = {
  w: 28,
  h: 58,
  lasts: 11,
  voice: 'key-ratchet',
  word: says('Wind'),
  step(it, w) {
    const age = w.time - it.since
    if (age > 11.2 || age < 1) return void (it.beat = 0)
    const n = Math.floor(age)
    if (n === it.beat) return
    it.beat = n
    if (n < 11) return w.noise(n % 2 ? 'tick' : 'tock', it.x, it.y - 40)
    // It strikes one, whatever the hour may be. That is right once a night.
    w.call('bell', it.x, it.y - 44, it, 260, { sound: 'clock' })
  },
  paint(b, x, y, { u, t }) {
    const { d, disk } = b
    d(ink, x - 12, y - 5, 24, 5)
    d(wood.face, x - 11, y - 4, 22, 4)
    d(ink, x - 9, y - 40, 18, 36)
    d(wood.light, x - 8, y - 39, 16, 34)
    d(wood.face, x + 3, y - 39, 5, 34)
    d(ink, x - 5, y - 36, 10, 27)
    d('#1a1530', x - 4, y - 35, 8, 25)
    const swing = u === null ? 0 : t ? R(3 * S(t * Math.PI)) : 2
    d(wood.gold, x + (swing >> 1), y - 35, 1, 16)
    disk(wood.rim, x + swing, y - 18, 2)
    d(ink, x - 13, y - 57, 26, 19)
    d(wood.light, x - 12, y - 56, 24, 17)
    d(wood.rim, x - 12, y - 56, 24)
    disk(ink, x, y - 47, 8)
    disk(paper.face, x, y - 47, 7)
    disk(paper.light, x - 1, y - 48, 5)
    for (const [n, v] of [
      [0, -6],
      [0, 6],
      [-6, 0],
      [6, 0],
    ])
      d(ink, x + n, y - 47 + v)
    d(ink, x, y - 47)
  },
}
