import { hemAt } from '../parts/line.js'
import { ink, mix, paper, wood } from '../look/tones.js'
import { R, S, says, swell } from './draw.js'

// Small things of somebody large, and a few that are the same on both sides.
/** A thimble. To her it is a bell without a rope. */
export const thimble = {
  w: 22,
  h: 24,
  lasts: 1.6,
  word: says('Knock'),
  touch: (it, w) => w.call('bell', it.x, it.y - 12, it, 240, { sound: 'triangle' }),
  paint(b, x, y, { u }) {
    const { d } = b
    const wag = u === null ? 0 : R(1.4 * (1 - u) * S(u * 60))
    for (let v = 0; v < 22; v++) {
      const half = 6 + R(v * 0.17) - (v < 3 ? 3 - v : 0)
      d(ink, x - half - 1 + wag, y - 23 + v, 2 * half + 3)
      d('#a7b0c4', x - half + wag, y - 23 + v, 2 * half + 1)
      d('#e6ecf2', x - half + 1 + wag, y - 23 + v, 2)
      if (v > 3 && v < 16 && v % 3 === 0)
        for (let n = -half + 4; n < half; n += 3) d('#6f7894', x + n + wag, y - 23 + v)
    }
    d(ink, x - 11 + wag, y - 3, 23, 3)
    d('#d6a066', x - 10 + wag, y - 2, 21)
  },
}

/** A shirt button on its edge, against the wall. */
export const button = {
  w: 30,
  h: 30,
  lasts: 2.4,
  voice: 'coin',
  word: says('Turn'),
  paint(b, x, y, { u, turns }) {
    const { d, disk } = b
    const part = u === null ? 0 : (1 - u) ** 2
    const half = Math.max(2, R(14 * Math.abs(Math.cos(part * 9))))
    disk(ink, x, y - 14, half + 1, 14)
    disk('#c57351', x, y - 14, half, 13)
    disk('#e79a6a', x, y - 14, Math.max(1, half - 3), 10)
    disk('#c57351', x, y - 14, Math.max(1, half - 4), 9)
    if (half < 7) return
    const lean = turns % 2 ? 1 : 0
    for (const [n, v] of [
      [-4, -4 + lean],
      [3, -4],
      [-4, 3],
      [3, 3 + lean],
    ])
      d(ink, x + n, y - 14 + v, 3, 3)
    d(paper.light, x - 2, y - 15, 5)
  },
}

/** A match as long as a bench. It is one: two can sit on it. */
export const match = {
  w: 70,
  h: 12,
  lasts: 1.4,
  voice: 'wood',
  word: says('Push'),
  seat: [30, 9],
  paint(b, x, y, { u }) {
    const { d } = b
    const roll = u === null ? 0 : R(3 * S(u * Math.PI * 2) * (1 - u))
    // It lies on two crumbs of eraser.
    for (const n of [-24, 20]) {
      d(ink, x + n, y - 5, 8, 5)
      d('#d98a86', x + n + 1, y - 4, 6, 3)
    }
    d(ink, x - 34 + roll, y - 10, 66, 6)
    d(wood.gold, x - 33 + roll, y - 9, 60, 4)
    d(wood.rim, x - 33 + roll, y - 9, 60)
    for (let n = 0; n < 5; n++) d(wood.light, x - 28 + n * 12 + roll, y - 7, 6)
    d(ink, x + 24 + roll, y - 12, 12, 10)
    d('#9f514b', x + 25 + roll, y - 11, 10, 8)
    d('#d07a6c', x + 25 + roll, y - 11, 8, 2)
  },
}

/** A lump of sugar, and an ant who has been told to bring it home. */
export const sugar = {
  w: 26,
  h: 22,
  lasts: 2.2,
  voice: 'scrape',
  word: says('Push'),
  paint(b, x, y, { u, t }) {
    const { d } = b
    d(ink, x - 9, y - 19, 20, 19)
    d('#d9e4ea', x - 8, y - 18, 18, 17)
    d('#ffffff', x - 8, y - 18, 18, 3)
    d('#a9b9c8', x + 6, y - 15, 4, 14)
    for (let n = 0; n < 12; n++)
      d(n % 2 ? '#ffffff' : '#b7c6d2', x - 7 + ((n * 7) % 16), y - 16 + ((n * 5) % 14))
    // It pushes. One has to give it that.
    const far = u === null ? 0 : R(2 * S(u * 30))
    const leg = t ? Math.floor(t * (u === null ? 2 : 10)) % 2 : 0
    d(ink, x - 14 + far, y - 5, 3, 3)
    d(ink, x - 17 + far, y - 5, 2, 2)
    d(ink, x - 21 + far, y - 6, 4, 4)
    for (const n of [-19, -16, -13]) d(ink, x + n + far + leg, y - 2, 1, 2)
    d(ink, x - 11 + far, y - 8, 1, 3)
  },
}

/** A paper clip that hums when it is plucked. */
export const clip = {
  w: 28,
  h: 40,
  lasts: 1.4,
  word: says('Touch'),
  touch: (it, w) => w.play(it, it.turns % 5, { name: 'chime', sound: 'pluck', over: 26 }),
  paint(b, x, y, { u }) {
    const wag = u === null ? 0 : R(3 * (1 - u) * S(u * 70))
    const loop = (tone, thick, off) => {
      const at = [
        [-7, 0, -7, -30],
        [-7, -30, 7, -30],
        [7, -30, 7, -8],
        [7, -8, -3, -8],
        [-3, -8, -3, -24],
        [-3, -24, 3, -24],
        [3, -24, 3, -14],
      ]
      for (const [a, c, e, f] of at)
        b.line(
          tone,
          x + a + off + (c < -20 ? wag : 0),
          y + c + off,
          x + e + off + (f < -20 ? wag : 0),
          y + f + off,
          thick,
        )
    }
    loop(ink, 4, -1)
    loop('#a7b0c4', 2, 0)
  },
}

/** An end of the thread, where somebody has not cut it off. Pull, and the whole sea answers. */
export const looseEnd = {
  w: 12,
  h: 50,
  lasts: 2.4,
  voice: 'line-twang',
  word: says('Pull'),
  touch(it, w) {
    const y = it.land.state.low
    for (let n = -5; n <= 5; n++)
      w.puff({
        x: it.x + n * 34,
        y: y + 4,
        vy: 20,
        spread: 12,
        wide: 12,
        count: 3,
        gravity: 260,
        size: 2,
        colors: ['#b7e3d0', '#5fb3ae'],
      })
    w.noise('drip', it.x, it.y)
  },
  paint(b, x, y, { u, t, it }) {
    const top = R(it.land.state.low)
    const long = y - top
    for (let v = 0; v < long; v++) {
      const slack = u === null ? (t ? 1.2 * S(t + v * 0.08) : 0) : 3 * (1 - u) * S(u * 50 + v * 0.2)
      b.d(v % 6 === 5 ? wood.light : paper.light, x + R((slack * v) / long), top + v)
    }
    const end = u === null ? (t ? R(1.2 * S(t + long * 0.08)) : 0) : 0
    b.d(ink, x - 3 + end, y - 2, 7, 6)
    b.d(paper.light, x - 2 + end, y - 1, 5, 4)
    b.d(wood.gold, x - 1 + end, y, 2, 2)
  },
}
export const endOfThread = (it) => Math.min(hemAt(it.land, 36) - 12, it.land.state.low + 62)

/** A stone that sounds as if there were a room below. There is. */
export const hollow = {
  w: 40,
  h: 6,
  lasts: 1,
  voice: 'hollow',
  word: says('Knock'),
  touch: (it, w) => w.call('thud', it.x, it.y, it, 180, { sound: 'hollow' }),
  paint(b, x, y, { u }) {
    const { d } = b
    // A thin brass lip and a recessed ring mark the loose flagstone.
    d(ink, x - 15, y - 3, 30, 4)
    d('#986351', x - 14, y - 2, 28, 2)
    d(paper.shade, x - 14, y - 2, 28, 1)
    b.disk(ink, x, y - 3, 5, 3)
    b.disk('#d6a066', x, y - 3, 4, 2)
    b.disk(ink, x, y - 3, 2, 1)
    if (u === null) return
    for (const n of [-14, 13]) d(paper.shade, x + n, y - 1 - R(3 * swell(u)), 1, 2)
  },
}

/** It has been put where it drips. */
export const bucket = {
  w: 22,
  h: 18,
  lasts: 1,
  voice: 'clank',
  sounds: { soft: true },
  word: says('Kick'),
  step(it, w) {
    const n = Math.floor(w.time / 2.6)
    if (n === it.drop) return
    it.drop = n
    if (Math.abs(w.hero.x - it.x) < 260) w.noise('drip', it.x, it.y - 10, { note: n % 3 })
  },
  touch: (it, w) =>
    w.puff({
      x: it.x,
      y: it.y - 16,
      vy: -70,
      spread: 40,
      count: 8,
      gravity: 300,
      size: 2,
      colors: ['#b7e3d0', '#5fb3ae'],
    }),
  paint(b, x, y, { u, t }) {
    const { d } = b
    const lean = u === null ? 0 : R(3 * (1 - u) * S(u * 24))
    for (let v = 0; v < 15; v++) {
      const half = 9 - R(v * 0.2)
      const off = R((lean * (15 - v)) / 15)
      d(ink, x - half - 1 + off, y - 15 + v, 2 * half + 3)
      d('#7c86a0', x - half + off, y - 15 + v, 2 * half + 1)
      d('#c3cbd8', x - half + 1 + off, y - 15 + v, 3)
    }
    d(ink, x - 10, y - 1, 20)
    d('#2f7f97', x - 8 + lean, y - 15, 16, 2)
    d('#b7e3d0', x - 6 + lean + (t ? Math.floor(t * 2) % 4 : 0), y - 15, 6)
    const fall = t ? (t % 2.6) / 2.6 : 0
    if (fall > 0.8) d('#b7e3d0', x, y - 15 - R(60 * (1 - (fall - 0.8) / 0.2)), 1, 3)
  },
}

/** As tall as she is, and it blushes when she breathes on it. */
export const thermometer = {
  w: 16,
  h: 62,
  lasts: 6,
  voice: 'glass-tap',
  word: says('Blow'),
  paint(b, x, y, { u }) {
    const { d, disk } = b
    d(ink, x - 7, y - 62, 15, 58)
    d(paper.face, x - 6, y - 61, 13, 56)
    d(paper.light, x - 6, y - 61, 13)
    for (let n = 0; n < 11; n++) d(ink, x + 3, y - 57 + n * 4, n % 5 ? 2 : 4)
    d(ink, x - 3, y - 58, 5, 48)
    d('#c9dde0', x - 2, y - 57, 3, 46)
    disk(ink, x - 1, y - 9, 5)
    disk('#c4443f', x - 1, y - 9, 4)
    const up = 18 + R(22 * (u === null ? 0 : u < 0.2 ? u / 0.2 : 1 - (u - 0.2) / 0.8))
    d('#c4443f', x - 1, y - 11 - up, 1, up + 2)
    d('#ff9a7a', x - 3, y - 11, 1, 2)
  },
}

/** A door somebody has painted on the wall. The draught under it is real. */
export const paintedDoor = {
  w: 26,
  h: 40,
  lasts: 1.6,
  voice: 'knock',
  word: says('Knock'),
  touch: (it, w) =>
    w.puff({
      x: it.x,
      y: it.y - 2,
      vx: -70,
      vy: -8,
      spread: 20,
      wide: 12,
      count: 14,
      gravity: 6,
      life: 1.4,
      colors: ['#e8cf98', '#a08263'],
    }),
  paint(b, x, y, { u, t }) {
    const { d } = b
    const chalk = mix(paper.light, '#3a2f4a', 0.3)
    // Only lines, and the hand was not quite steady.
    for (const [n, v, wide, high] of [
      [-11, -38, 23, 1],
      [-11, -38, 1, 38],
      [11, -37, 1, 37],
      [-7, -33, 15, 1],
      [-7, -33, 1, 11],
      [7, -33, 1, 11],
      [-7, -22, 15, 1],
      [-7, -17, 15, 1],
      [-7, -17, 1, 11],
      [7, -17, 1, 11],
      [-7, -6, 15, 1],
    ])
      d(chalk, x + n, y + v, wide, high)
    d(wood.gold, x + 5, y - 20, 2, 2)
    // Dust that is blown out below it, all the time.
    for (let n = 0; n < 5; n++) {
      const far = ((t * (0.4 + 0.1 * n) + n * 0.37) % 1) * (u === null ? 22 : 40)
      d(paper.shade, x - 9 - R(far), y - 2 - (n % 3), 2)
    }
  },
}

/** The spout of a drawer of the map cabinet. What comes out is never a map. */
export const drawer = {
  w: 40,
  h: 24,
  lasts: 2.6,
  voice: 'slide',
  word: says('Open'),
  paint(b, x, y, { u, t, turns }) {
    if (u === null) return
    const { d } = b
    const out = R(9 * Math.min(1, swell(u) * 2))
    d(ink, x - 17, y - 2, 34, out + 4)
    d(wood.shade, x - 16, y - 1, 32, out)
    d(wood.light, x - 16, y - 1 + out, 32, 3)
    d(wood.rim, x - 4, y + out, 8, 1)
    if (out < 6) return
    const up = R(10 * swell(u))
    const what = turns % 4
    if (what === 1) {
      // A moth, on its way out for years.
      const wing = Math.floor(t * 8) % 2 ? 1 : 3
      const X = x + R(20 * u)
      d(paper.light, X - 3, y - 6 - R(40 * u), 3, wing)
      d(paper.light, X + 1, y - 6 - R(40 * u), 3, wing)
    } else if (what === 2) {
      d(ink, x - 9, y - up, 3, up)
      d(paper.light, x - 8, y - up, 1, up)
      for (const n of [-9, -7, -5]) d(ink, x + n, y - up - 3, 1, 4)
    } else if (what === 3) {
      for (const [n, tone] of ['#9f514b', '#4d6a5c', '#d6a066'].entries())
        d(tone, x - 11 + n * 8, y - (up >> 1), 6, up >> 1)
    } else {
      d(ink, x - 6, y - up, 13, up)
      d('#a98a90', x - 5, y - up + 1, 11, up)
      for (const n of [-6, 4]) d('#e08a80', x + n, y - up - 3, 4, 4)
      for (const n of [-3, 3]) d(ink, x + n, y - up + 4, 1, 2)
    }
  },
}

/** Books that lie so that one of them has to come out some day. */
export const slide = {
  w: 34,
  h: 16,
  lasts: 2.2,
  voice: 'stack',
  word: says('Pull'),
  paint(b, x, y, { u, turns }) {
    const { d } = b
    const book = (n, X, Y, lean) => {
      const tone = ['#9f514b', '#4d6a5c', '#8a7a52', '#694459'][(n + turns) % 4]
      d(ink, X - 9, Y - 6 + lean, 19, 7)
      d(tone, X - 8, Y - 5 + lean, 17, 5)
      d(paper.face, X + 5, Y - 5 + lean, 4, 5)
      d(wood.rim, X - 5, Y - 3 + lean, 6)
    }
    book(1, x - 2, y, 0)
    book(2, x + 3, y - 6, 0)
    if (u === null) return void book(3, x - 1, y - 12, 0)
    // It goes down the whole heap on its belly, and another one is on top again.
    if (u > 0.75) book(3, x - 1, y - 12 - R(30 * (1 - u)), 0)
    const far = Math.min(1, u * 1.5)
    if (u < 0.85) book(0, x + R(44 * far), y - 12 + R(50 * far * far), R(3 * S(far * 9)))
  },
}
