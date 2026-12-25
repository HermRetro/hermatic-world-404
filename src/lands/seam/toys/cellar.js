import { ink, paper, wood } from '../look/tones.js'
import { R, S, says, shake, swell } from './draw.js'

// What answers in the library: what makes music and what stands about in corners.

const phrase = [2, 4, 3, 2, 0, 1, 2, 0]
export const piano = {
  w: 58,
  h: 40,
  lasts: 0.7,
  word: says('Press'),
  touch(it, w) {
    // The next note of the tune this land hums all day, always one at a time.
    w.play(it, phrase[(it.turns - 1) % phrase.length], {
      name: 'piano',
      sound: 'pluck',
      over: 30,
      up: 40,
    })
  },
  paint(b, x, y, { u, turns }) {
    const { d } = b
    d(ink, x - 28, y - 40, 56, 38)
    d(wood.face, x - 27, y - 39, 54, 36)
    d(wood.light, x - 27, y - 39, 54, 3)
    d(wood.rim, x - 27, y - 39, 54)
    for (const n of [-24, 3]) {
      d(wood.shade, x + n, y - 33, 21, 9)
      d(wood.light, x + n, y - 24, 21)
    }
    d(ink, x - 30, y - 21, 60, 7)
    d(wood.light, x - 29, y - 16, 58, 1)
    for (let n = 0; n < 18; n++) {
      const down = u !== null && n === 3 + phrase[(turns + 7) % phrase.length] * 2 ? 1 : 0
      d(paper.light, x - 27 + n * 3, y - 20 + down, 2, 4 - down)
      if (n % 7 !== 2 && n % 7 !== 6) d(ink, x - 25 + n * 3, y - 20, 1, 2)
    }
    d(wood.shade, x - 27, y - 13, 54, 10)
    for (const n of [-29, 24]) {
      d(ink, x + n, y - 14, 6, 14)
      d(wood.light, x + n + 1, y - 13, 3, 12)
    }
    for (const n of [-3, 2]) d(wood.gold, x + n, y - 3, 3, 2)
    // Whatever is on the stand has been open at that place for years.
    d(ink, x - 9, y - 32, 19, 12)
    d(paper.face, x - 8, y - 31, 8, 10)
    d(paper.light, x + 1, y - 31, 8, 10)
    for (let n = 0; n < 4; n++) d(paper.shade, x - 7, y - 29 + n * 2, 15)
  },
}

export const gramophone = {
  w: 30,
  h: 44,
  lasts: 4,
  word: says('Crank'),
  voice: 'key-ratchet',
  step(it, w) {
    const age = w.time - it.since
    const n = age > 3.9 ? 0 : Math.floor((age - 0.6) / 0.5)
    if (n <= 0 || n === it.beat) return void (it.beat = n)
    it.beat = n
    w.noise('fiddle', it.x, it.y - 30, { note: [0, 2, 1, 3, 2, 0][(n + it.turns) % 6], soft: true })
  },
  paint(b, x, y, { u, t }) {
    const { d, disk } = b
    d(ink, x - 11, y - 16, 22, 16)
    d(wood.light, x - 10, y - 15, 20, 14)
    d(wood.rim, x - 10, y - 15, 20)
    d(wood.face, x - 10, y - 5, 20, 4)
    d(ink, x - 12, y - 18, 24, 3)
    d('#2a1c2e', x - 9, y - 19, 18, 1)
    if (u !== null) d(paper.shade, x - 5 + (Math.floor(t * 6) % 9), y - 19, 2)
    const wag = u === null ? 0 : R(1.2 * S(t * 9))
    d(ink, x + 5, y - 26, 3, 9)
    d(wood.gold, x + 6, y - 26, 1, 9)
    for (let n = 0; n < 15; n++) {
      const half = 2 + R((n * n) / 22)
      d(ink, x + 6 - n, y - 29 - R(n * 0.5) - half + wag, 1, 2 * half + 2)
      d(
        n > 11 ? wood.rim : n % 4 === 3 ? '#a8714f' : wood.gold,
        x + 6 - n,
        y - 28 - R(n * 0.5) - half + wag,
        1,
        2 * half,
      )
    }
    disk('#4a2f3a', x - 9, y - 36 + wag, 2, 9)
    d(ink, x + 11, y - 9, 4, 2)
    d(wood.gold, x + 14, y - 11 + (u !== null && u < 0.15 ? 3 : 0), 2, 4)
  },
}

/** A suit of armour. Somebody lives in it who was not asked either. */
export const armour = {
  w: 26,
  h: 48,
  lasts: 2.4,
  voice: 'clank',
  sounds: { soft: true },
  word: says('Open'),
  touch: (it, w) => w.noise('mouse', it.x, it.y - 40),
  paint(b, x, y, { u, t }) {
    const { d, disk } = b
    const [dark, mid, light] = ['#4a5068', '#7c86a0', '#c3cbd8']
    for (const n of [-7, 2]) {
      d(ink, x + n, y - 18, 6, 18)
      d(mid, x + n + 1, y - 17, 4, 15)
      d(light, x + n + 1, y - 17, 1, 15)
      d(dark, x + n + 1, y - 9, 4, 2)
      d(ink, x + n - 1, y - 3, 8, 3)
      d(mid, x + n, y - 2, 6, 1)
    }
    disk(ink, x, y - 25, 10, 9)
    disk(mid, x, y - 25, 9, 8)
    disk(light, x - 3, y - 28, 4, 4)
    d(dark, x - 7, y - 20, 15, 1)
    for (const n of [-12, 8]) {
      d(ink, x + n, y - 32, 5, 16)
      d(mid, x + n + 1, y - 31, 3, 14)
      d(light, x + n + 1, y - 31, 1, 6)
    }
    const up = u === null ? 0 : R(5 * Math.min(1, swell(u) * 2))
    disk(ink, x, y - 40, 7, 8)
    disk(mid, x, y - 40, 6, 7)
    d('#0f1224', x - 5, y - 42, 11, 6)
    if (up > 3 && (t + 1) % 1.4 > 0.12) for (const n of [-3, 2]) d(paper.light, x + n, y - 40, 2, 2)
    d(ink, x - 6, y - 43 - up, 13, 7)
    d(light, x - 5, y - 42 - up, 11, 5)
    for (const n of [-3, 0, 3]) d(ink, x + n, y - 40 - up, 1, 2)
    // A plume, or what the moths have left of it.
    d('#9f514b', x - 1, y - 52, 3, 5)
    d('#c57351', x - 4, y - 51, 4, 2)
  },
}

export const jars = {
  w: 48,
  h: 30,
  lasts: 1.2,
  word: says('Tap'),
  touch: (it, w) =>
    [0, 1, 2].forEach((n) =>
      w.noise('glass-note', it.x + n * 9, it.y - 20, { note: (it.turns + n * 2) % 5, soft: n > 0 }),
    ),
  paint(b, x, y, { u }) {
    const { d } = b
    d(ink, x - 24, y - 13, 48, 4)
    d(wood.light, x - 23, y - 12, 46, 2)
    for (const n of [-22, 18]) {
      d(ink, x + n, y - 10, 4, 10)
      d(wood.face, x + n + 1, y - 10, 2, 9)
    }
    const inside = ['#c57351', '#4d6a5c', '#d6a066', '#694459']
    for (let n = 0; n < 4; n++) {
      const hop = u === null ? 0 : R(3 * Math.max(0, S(u * 9 - n)) * (1 - u))
      const [left, top] = [x - 21 + n * 11, y - 28 + (n % 2) * 2]
      d(ink, left, top, 9, y - 13 - top)
      d('#6f9a9c', left + 1, top + 3, 7, y - 14 - top - 3)
      d(inside[n], left + 1, top + 7, 7, y - 14 - top - 7)
      // One of them looks back.
      if (n === 2) for (const e of [2, 5]) d(paper.light, left + e, top + 9, 1, 2)
      d('#b7e3d0', left + 2, top + 4, 1, 6)
      d(ink, left - 1, top - hop, 11, 4)
      d(wood.gold, left, top + 1 - hop, 9, 2)
    }
  },
}

export const coatstand = {
  w: 26,
  h: 54,
  lasts: 1,
  voice: 'cloth',
  word: says('Touch'),
  paint(b, x, y, { u }) {
    const { d, disk, line } = b
    line(ink, x, y - 8, x - 9, y - 2, 3)
    line(ink, x, y - 8, x + 8, y - 2, 3)
    d(ink, x - 2, y - 48, 4, 47)
    d(wood.light, x - 1, y - 47, 2, 46)
    for (const [n, v] of [
      [-9, -42],
      [7, -42],
      [-8, -32],
    ])
      line(wood.gold, x, y + v + 4, x + n, y + v, 2)
    // A coat nobody has asked for, and a hat with a mind of its own.
    const sway = shake(u, 3, 3)
    d(ink, x + 2, y - 40, 11, 27)
    d('#4d6a5c', x + 3 + (sway >> 1), y - 39, 9, 25)
    d('#7f9c79', x + 3 + (sway >> 1), y - 39, 2, 25)
    d(wood.gold, x + 8 + (sway >> 1), y - 32, 1, 2)
    d(wood.gold, x + 8 + (sway >> 1), y - 26, 1, 2)
    const hop = u === null ? 0 : R(13 * Math.abs(S(u * 2 * Math.PI)) * (1 - u))
    d(ink, x - 9, y - 50 - hop, 18, 3)
    disk(ink, x, y - 52 - hop, 6, 5)
    disk('#694459', x, y - 52 - hop, 5, 4)
    d('#c57351', x - 5, y - 51 - hop, 11, 2)
    d('#a4566a', x - 8, y - 49 - hop, 16, 1)
  },
}

/** A knight of a chess set that must be somewhere. It goes two to one side and one up, and back. */
export const knight = {
  w: 40,
  h: 34,
  lasts: 0.6,
  voice: 'wood',
  word: says('Push'),
  paint(b, x, y, { u, turns }) {
    const { d, disk } = b
    const [from, to] = turns % 2 ? [-12, 12] : [12, -12]
    const go = !turns ? -12 : u === null ? to : from + (to - from) * Math.min(1, u * 1.4)
    const up = u === null ? 0 : R(18 * swell(Math.min(1, u * 1.2)))
    const X = x + R(go)
    const Y = y - up
    const way = turns % 2 ? -1 : 1
    const r = (c, n, v, wide, high = 1) => d(c, way > 0 ? X + n : X - n - wide + 1, Y + v, wide, high)
    d(ink, X - 9, Y - 6, 19, 6)
    d(paper.face, X - 8, Y - 5, 17, 4)
    d(paper.light, X - 8, Y - 5, 17)
    d(ink, X - 6, Y - 9, 13, 4)
    d(paper.shade, X - 5, Y - 8, 11, 2)
    r(ink, -6, -22, 12, 14)
    r(paper.face, -5, -21, 10, 12)
    disk(ink, X - way, Y - 24, 7, 7)
    disk(paper.face, X - way, Y - 24, 6, 6)
    r(ink, 2, -27, 9, 9)
    r(paper.face, 2, -26, 8, 7)
    r(paper.light, -3, -29, 6, 3)
    r(ink, -4, -34, 4, 5)
    r(paper.light, -3, -33, 2, 4)
    r(ink, 3, -26, 2, 2)
    r(ink, 7, -21, 4, 1)
    for (let n = 0; n < 5; n++) r(paper.shade, -7, -28 + n * 4, 3, 2)
  },
}
