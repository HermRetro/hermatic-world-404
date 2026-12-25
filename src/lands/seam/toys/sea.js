import { emit } from '../../../lighting/lights.js'
import { gravel, ink, paper, plaster, weed } from '../look/tones.js'
import { bubbles, R, S, says, swell } from './draw.js'

// What answers in the sea. Each stands where the library has something of the same outline.
/** A lamp on the other side. It goes out by shutting, and comes on again when it has forgotten. */
export const anemone = {
  w: 24,
  h: 22,
  lasts: 4,
  voice: 'pop',
  sounds: { soft: true },
  word: says('Touch'),
  touch: (it, w) => bubbles(w, it.x, it.y - 14, { count: 3 }),
  paint(b, x, y, { u, t }) {
    const { d } = b
    const open = u === null ? 1 : u < 0.06 ? 1 - u / 0.06 : u < 0.7 ? 0 : (u - 0.7) / 0.3
    d(ink, x - 7, y - 9, 15, 9)
    d(gravel[1], x - 6, y - 8, 13, 8)
    d(gravel[2], x - 6, y - 8, 4, 8)
    d(gravel[3], x - 6, y - 8, 13)
    for (let n = -5; n <= 5; n++) {
      const sway = t ? 1.7 * S(t * 1.3 + n * 0.7) : 0
      const tall = R(3 + (10 - Math.abs(n)) * open)
      for (let v = 0; v < tall; v++) {
        const X = x + R(n * (0.5 + 0.7 * open) + (n * v * open) / 9 + (sway * v * open) / 9)
        d(ink, X - 1, y - 9 - v, 3)
        d(v > tall - 3 ? gravel[4] : n % 2 ? gravel[3] : '#c96f7a', X, y - 9 - v, v > tall - 3 ? 2 : 1)
      }
    }
    if (open > 0.3) emit(b.ctx, x, y - 14, 40, 0xffc39a, 0.55 * open)
  },
}

export const urchin = {
  w: 28,
  h: 20,
  lasts: 1.6,
  voice: 'crystal',
  sounds: { soft: true },
  word: says('Touch'),
  paint(b, x, y, { u, t }) {
    const { line, disk } = b
    const long = 9 + R(5 * swell(u))
    const turn = u === null ? 0 : S(u * 14) * 0.15
    for (let n = 0; n < 13; n++) {
      const a = Math.PI + (n / 12) * Math.PI + turn + (t ? 0.05 * S(t + n) : 0)
      const [X, Y] = [x + R((long + 4) * Math.cos(a)), y - 6 + R((long + 3) * S(a))]
      line(ink, x, y - 6, X, Y, 2)
      line(n % 2 ? '#7a6bb0' : '#a99ad6', x, y - 6, X, Y)
    }
    disk(ink, x, y - 6, 8, 6)
    disk('#4a3d7c', x, y - 6, 7, 5)
    disk('#7a6bb0', x - 2, y - 8, 3, 2)
  },
}

/** The armchair of the sea, with somebody small already in it. */
export const clam = {
  w: 38,
  h: 28,
  lasts: 3,
  voice: 'creak',
  sounds: { soft: true },
  word: says('Knock'),
  touch: (it, w) => bubbles(w, it.x, it.y - 14, { wide: 14, count: 12 }),
  paint(b, x, y, { u }) {
    const { d, disk } = b
    const up = R(15 * Math.min(1, swell(u) * 1.6))
    if (up > 2) {
      d('#2a1c3e', x - 14, y - 10 - up, 28, up + 3)
      d('#c96f7a', x - 12, y - 9, 24, 3)
      disk('#fffbe6', x + 1, y - 11, 4)
      disk('#c9e6e0', x + 2, y - 10, 2)
      emit(b.ctx, x, y - 12, 54, 0xfff0d0, 0.9)
    }
    for (let n = -17; n <= 17; n++) {
      const high = R(9 * Math.sqrt(1 - (n / 18) ** 2)) + (Math.abs(n) % 6 < 3 ? 1 : 0)
      const tone = Math.abs(n) % 6 < 3 ? plaster[2] : plaster[1]
      d(ink, x + n, y - 9, 1, 9)
      d(tone, x + n, y - 8, 1, 7 - Math.max(0, 5 - high))
      const top = y - 9 - up - high
      d(ink, x + n, top - 1, 1, high + 2)
      d(tone, x + n, top, 1, high)
      d(plaster[3], x + n, top)
    }
  },
}

export const starfish = {
  w: 26,
  h: 26,
  lasts: 1.6,
  voice: 'slither',
  word: says('Turn'),
  paint(b, x, y, { u, turns }) {
    const { d, line, disk } = b
    // A fifth of a turn each time. It takes that very seriously.
    const part = u === null ? 1 : 1 - (1 - u) ** 2
    const from = ((turns - 1 + part) * 2 * Math.PI) / 10
    for (let n = 0; n < 5; n++) {
      const a = from + (n * 2 * Math.PI) / 5 - Math.PI / 2
      for (let r = 11; r >= 0; r--) {
        const [X, Y] = [x + R(r * Math.cos(a)), y - 12 + R(r * S(a))]
        disk(ink, X, Y, 4 - (r >> 2))
      }
    }
    for (let n = 0; n < 5; n++) {
      const a = from + (n * 2 * Math.PI) / 5 - Math.PI / 2
      line('#d9683f', x - 1, y - 13, x + R(10 * Math.cos(a)) - 1, y - 12 + R(10 * S(a)) - 1, 3)
      line('#ffb070', x, y - 12, x + R(9 * Math.cos(a)), y - 12 + R(9 * S(a)))
    }
    for (const n of [-3, 2]) d(paper.light, x + n, y - 14, 2, 2)
    for (const n of [-2, 2]) d(ink, x + n, y - 13)
  },
}

/** Holds a tune, but one has to put an ear to it. */
export const conch = {
  w: 32,
  h: 24,
  lasts: 3,
  word: says('Listen'),
  step(it, w) {
    const n = Math.floor((w.time - it.since) / 0.7)
    if (n > 3 || n === it.beat) return
    it.beat = n
    w.noise('glass-note', it.x, it.y - 12, { note: [2, 4, 3, 1][n], soft: true })
    bubbles(w, it.x - 12, it.y - 10, { count: 2 })
  },
  paint(b, x, y, { u }) {
    const { d, disk } = b
    for (let n = 0; n < 6; n++) {
      disk(ink, x - 6 + n * 4, y - 9 - n, 10 - n * 1.5, 9 - n * 1.3)
      disk(n % 2 ? '#d98a86' : '#ffc4a8', x - 6 + n * 4, y - 9 - n, 9 - n * 1.5, 8 - n * 1.3)
      disk(n % 2 ? '#ffc4a8' : '#fff0dc', x - 8 + n * 4, y - 12 - n, 4 - n * 0.5, 3)
    }
    disk(ink, x - 10, y - 8, 6, 7)
    disk('#a4566a', x - 10, y - 8, 5, 6)
    disk('#5a2f4a', x - 9, y - 7, 3 + (u === null ? 0 : 1), 4)
    d('#fff0dc', x + 14, y - 16, 3, 2)
  },
}

/** Where the library has armour the sea has somebody in a helmet. */
export const diver = {
  w: 28,
  h: 44,
  lasts: 2.4,
  voice: 'bubble',
  word: says('Open'),
  touch: (it, w) => bubbles(w, it.x + 2, it.y - 38, { count: 16, spread: 22 }),
  paint(b, x, y, { u, t }) {
    const { d, disk } = b
    for (const n of [-9, 2]) {
      d(ink, x + n, y - 16, 8, 16)
      d('#8a7a52', x + n + 1, y - 15, 6, 12)
      d('#c9b27a', x + n + 1, y - 15, 2, 12)
      d(ink, x + n - 1, y - 4, 10, 4)
      d('#6f7c88', x + n, y - 3, 8, 2)
    }
    disk(ink, x, y - 20, 12, 9)
    disk('#8a7a52', x, y - 20, 11, 8)
    disk('#c9b27a', x - 4, y - 22, 5, 4)
    d(ink, x - 9, y - 26, 19, 3)
    d('#d6a066', x - 8, y - 25, 17)
    disk(ink, x, y - 34, 10, 9)
    disk('#a8714f', x, y - 34, 9, 8)
    disk('#ffcc87', x - 4, y - 37, 3, 3)
    disk(ink, x + 1, y - 33, 6, 5)
    disk('#123047', x + 1, y - 33, 5, 4)
    // A fish has moved in, and would rather one shut the door.
    if (u !== null) {
      if ((t + 2) % 1.6 > 0.14) for (const n of [-1, 3]) d(paper.light, x + n, y - 34, 2, 2)
      d(ink, x + 8, y - 38, 3, 10)
      d('#d6a066', x + 9, y - 37, 1, 8)
    } else {
      d('#5fb3ae', x - 2, y - 36, 3)
      d('#d6a066', x + 1, y - 38, 1, 10)
      d('#d6a066', x - 4, y - 33, 11)
    }
  },
}

/** Jars there, sea squirts here: just as full, and less patient. */
export const squirts = {
  w: 46,
  h: 24,
  lasts: 1.2,
  voice: 'pop',
  word: says('Tap'),
  touch: (it, w) =>
    [-16, -5, 6, 17].forEach((n) => bubbles(w, it.x + n, it.y - 20, { count: 3, spread: 6, vy: -80 })),
  paint(b, x, y, { u, t }) {
    const { d, disk } = b
    for (let n = 0; n < 4; n++) {
      const X = x - 16 + n * 11
      const low = u === null ? (t ? R(S(t * 1.2 + n)) : 0) : R(6 * swell(u))
      const tall = 14 + (n % 2) * 4 - low
      disk(ink, X, y - tall / 2, 5, tall / 2 + 1)
      disk(['#c9a23f', '#5fb3ae', '#a4566a', '#7a9c4f'][n], X, y - tall / 2, 4, tall / 2)
      d('#fff3bb', X - 2, y - tall + 4, 1, tall - 9)
      d(ink, X - 2, y - tall - 1, 5, 3)
      d('#1a1530', X - 1, y - tall, 3)
    }
  },
}

/** The typewriter of the sea: two loud hands, and it always goes to the side. */
export const crab = {
  w: 30,
  h: 18,
  lasts: 1.1,
  voice: 'crab',
  word: says('Poke'),
  paint(b, x, y, { u, t, turns }) {
    const { d, disk, line } = b
    const [from, to] = turns % 2 ? [-5, 5] : [5, -5]
    const X = x + (!turns ? -5 : u === null ? to : R(from + (to - from) * u))
    const run = u === null ? 0 : Math.floor(t * 12) % 2
    for (const way of [-1, 1])
      for (let n = 0; n < 3; n++)
        line(ink, X + way * (4 + n * 2), y - 6, X + way * (8 + n * 3), y - 1 - ((n + run) % 2), 2)
    disk(ink, X, y - 8, 10, 6)
    disk('#c0564a', X, y - 8, 9, 5)
    disk('#f08a5d', X - 2, y - 10, 5, 2)
    for (const way of [-1, 1]) {
      const up = u === null ? 0 : (Math.floor(t * 9) + (way > 0 ? 1 : 0)) % 2 ? 4 : 0
      const [cx, cy] = [X + way * 12, y - 11 - up]
      disk(ink, cx, cy, 5, 4)
      disk('#e0705a', cx, cy, 4, 3)
      d(ink, cx - 1, cy - 4, 2, up ? 2 : 4)
      d(ink, X + way * 3 - 1, y - 18, 3, 6)
      d(paper.light, X + way * 3 - 1, y - 18, 3, 3)
      d(ink, X + way * 3, y - 17, 1, 2)
    }
  },
}

/** A coral like a coat stand, and who hangs on it by the tail. */
export const coral = {
  w: 28,
  h: 46,
  lasts: 1.8,
  voice: 'whistle',
  sounds: { soft: true, pitch: 2 },
  word: says('Touch'),
  paint(b, x, y, { u, t }) {
    const { line, disk } = b
    const arms = [
      [0, 0, -1, -24],
      [-1, -14, -10, -26],
      [-10, -26, -10, -36],
      [-1, -22, 8, -32],
      [8, -32, 8, -43],
      [-1, -24, -3, -40],
    ]
    for (const [a, c, e, f] of arms) line(ink, x + a - 2, y + c - 1, x + e - 2, y + f - 1, 5)
    for (const [a, c, e, f] of arms) line('#c96f4f', x + a - 1, y + c, x + e - 1, y + f, 3)
    for (const [a, c, e, f] of arms) line('#ffb37a', x + a - 1, y + c, x + e - 1, y + f)
    disk(ink, x, y - 2, 7, 3)
    disk('#8a4650', x, y - 2, 6, 2)
    // It holds on with its tail and lets the rest of itself be blown about.
    const bob = (t ? R(1.5 * S(t * 1.7)) : 0) - R(9 * swell(u))
    seahorse(b, x + 10, y - 13 + bob, 1, '#d6b24a', '#fff0a0')
  },
}

/** Drawn round the middle of its belly. */
export function seahorse({ d, disk }, x, y, way, tone, light) {
  const r = (c, n, v, wide, high = 1) => d(c, way > 0 ? x + n : x - n - wide + 1, y + v, wide, high)
  disk(ink, x, y, 4, 6)
  r(ink, -2, -13, 6, 9)
  r(ink, 3, -11, 7, 4)
  r(tone, -1, -12, 4, 8)
  r(tone, 3, -10, 6, 2)
  disk(tone, x, y, 3, 5)
  r(light, 1, -3, 2, 6)
  r(ink, 1, -11, 2, 2)
  r(light, -3, -13, 2, 2)
  for (const [n, v] of [
    [-1, 6],
    [-2, 8],
    [-1, 10],
    [1, 11],
    [3, 10],
    [3, 8],
  ]) {
    r(ink, n - 1, v - 1, 4, 4)
    r(tone, n, v, 2, 2)
  }
  r(light, -6, -2, 3, 4)
}

/** The knight of the other set. It rides nobody and nobody rides it. */
export const horse = {
  w: 34,
  h: 38,
  lasts: 1.2,
  voice: 'swim',
  word: says('Push'),
  paint(b, x, y, { u, t, turns }) {
    const [from, to] = turns % 2 ? [-10, 10] : [10, -10]
    const at = !turns ? -10 : u === null ? to : R(from + (to - from) * u)
    const up = R(12 * swell(u)) + (t ? R(2 * S(t * 1.3)) : 0)
    b.ctx.save()
    b.ctx.translate(x + at, y - 26 - up)
    seahorse(b, 0, 0, turns % 2 ? -1 : 1, '#c57351', '#ffcc87')
    b.ctx.restore()
  },
}

/** A brain coral, as heavy as a year of newspapers, and it has thought about all of them. */
export const brain = {
  w: 32,
  h: 24,
  lasts: 1.6,
  voice: 'bubble',
  word: says('Poke'),
  touch: (it, w) => bubbles(w, it.x, it.y - 22, { wide: 12, count: 10 }),
  paint(b, x, y, { u }) {
    const { d, disk } = b
    const big = R(2 * swell(u))
    disk(ink, x, y - 9, 16 + big, 13 + big)
    disk('#7a5a8c', x, y - 9, 15 + big, 12 + big)
    disk('#a07ab0', x - 3, y - 12, 10, 7)
    for (let v = 0; v < 6; v++)
      for (let n = 0; n < 9; n++)
        if ((n * 3 + v * 5) % 4 < 2) d('#5a3f72', x - 12 + n * 3 + (v % 2), y - 19 + v * 3, 2, 1)
    d(ink, x - 18, y, 36, 3)
  },
}

/** Small and round and at home in a hole. Touched it is only round, and fills the hole. */
export const puffer = {
  w: 26,
  h: 16,
  lasts: 3.4,
  voice: 'pop',
  sounds: { pitch: 0.7 },
  word: says('Poke'),
  touch: (it, w) => bubbles(w, it.x - 10, it.y - 8, { count: 4 }),
  paint(b, x, y, { u, t }) {
    const { d, disk } = b
    // It is big at once, and small again little by little.
    const big = u === null ? 0 : u < 0.06 ? u / 0.06 : u < 0.55 ? 1 : (1 - u) / 0.45
    const [wide, high] = [5 + R(5 * big), 3 + R(4 * big)]
    const Y = y - 8 + (t ? R((1 - big) * 1.4 * S(t * 1.4)) : 0)
    const fan = t ? R(1.5 * S(t * 7)) : 0
    d(ink, x + wide, Y - 3 - fan, 6, 7 + 2 * fan)
    d('#d98a3f', x + wide, Y - 2 - fan, 5, 5 + 2 * fan)
    if (big > 0.4)
      for (let n = 0; n < 12; n++) {
        const a = (n * Math.PI) / 6
        d(ink, x + R((wide + 2) * Math.cos(a)) - 1, Y + R((high + 2) * S(a)) - 1, 3, 3)
        d('#fff3bb', x + R((wide + 2) * Math.cos(a)), Y + R((high + 2) * S(a)))
      }
    disk(ink, x, Y, wide + 1, high + 1)
    disk('#e8b04a', x, Y, wide, high)
    disk('#fff0c0', x - 1, Y + R(high * 0.45), wide - 3, Math.max(1, R(high * 0.45)))
    for (const n of [-1, 3]) d('#a8652f', x + n, Y - high + 2, 2, 2)
    // One eye on whoever it is. The mouth was never big.
    d(ink, x - wide + 1, Y - 3, 4, 4)
    d(paper.light, x - wide + 1, Y - 3, 3, 3)
    d(ink, x - wide + 1, Y - 2, 1, 2)
    d(ink, x - wide - 1, Y + 1, 2, 2)
  },
}

/** A plaster head that has been down here longer than the other one has been up there. */
export const sunkenHead = (dryHead) => ({
  ...dryHead,
  voice: 'stone',
  paint(b, x, y, s) {
    dryHead.paint(b, x, y, s)
    const { d, line } = b
    // Moss on its shoulders, and a starfish where one would wear a hat.
    d(weed[1], x - 8, y - 22, 9, 2)
    d(weed[2], x - 6, y - 23, 4)
    const at = s.u === null ? 0 : R(3 * S(s.u * 9))
    for (const [n, v] of [
      [0, -6],
      [6, -2],
      [4, 4],
      [-4, 4],
      [-6, -2],
    ])
      line('#e0764f', x + at, y - 42, x + at + n, y - 42 + v, 3)
    d('#ffcc87', x + at, y - 42, 2, 2)
  },
})
