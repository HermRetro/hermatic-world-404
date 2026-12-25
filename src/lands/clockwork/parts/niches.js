// Who lives behind the twelve doors of the dial, by the hour, twelve first. Each stands in a round room of
// twenty-six pixels, its floor at `y`; `age` is how long ago she was impolite, in seconds.
const R = Math.round
const S = Math.sin
const ink = '#17101c'

const ladder = {
  // Eleven rungs. The twelfth lies on the floor and would like to be left there.
  word: 'Tap',
  sound: 'wood',
  draw({ d }, x, y, age) {
    const u = age < 0.6 ? R(1.5 * S(age * 40)) : 0
    for (const s of [-6, 5]) d('#d98a52', x + s + u, y - 26, 2, 26)
    for (let n = 0; n < 11; n++) d('#ffcc87', x - 4 + u, y - 25 + n * 2, 9, 1)
    d(ink, x - 3, y - 2, 12, 2)
    d('#ffcc87', x - 2, y - 2, 10, 1)
  },
}

const table = ({ d }, x, y, cups) => {
  d('#fff3dc', x - 10, y - 9, 21, 3)
  d('#cfd6e0', x - 10, y - 6, 21, 2)
  for (const s of [-8, 7]) d('#8a4a43', x + s, y - 4, 2, 4)
  for (const u of cups) {
    d(ink, x + u - 2, y - 13, 5, 4)
    d('#8fb0d8', x + u - 1, y - 12, 3, 3)
  }
  d('#ffcc87', x, y - 15, 1, 6)
  d('#ff8a3c', x, y - 17, 1, 2)
}
const mouse = {
  word: 'Knock',
  sound: 'mouse',
  // He was just about to sit down. He bows, and the bow is long.
  draw(b, x, y, age) {
    table(b, x + 4, y, [5])
    const low = age < 1.6 ? R(5 * S((age / 1.6) * Math.PI)) : 0
    const { d, disk } = b
    d('#605878', x - 11, y - 12 + low, 6, 12 - low)
    d('#fff3dc', x - 7, y - 11 + low, 2, 5)
    disk('#8f8ba4', x - 7 + (low >> 1), y - 14 + low, 4)
    disk('#bf7161', x - 10 + (low >> 1), y - 18 + low, 2)
    d(ink, x - 6 + (low >> 1), y - 15 + low, 1, 2)
    d('#bf7161', x - 3 + (low >> 1), y - 13 + low, 2, 1)
  },
}
const second = {
  word: 'Tap',
  sound: 'porcelain',
  draw(b, x, y, age) {
    const u = age < 0.8 ? R(1.6 * (1 - age) * S(age * 30)) : 0
    table(b, x, y, [-6 + u, 6 - u])
    // A chair, pulled out a little.
    b.d('#8a4a43', x + 9, y - 14, 2, 14)
    b.d('#8a4a43', x + 5, y - 6, 5, 2)
  },
}
const oilCan = {
  word: 'Lift',
  sound: 'drip',
  draw({ d, disk, line }, x, y, age) {
    // It hangs its spout. It has dripped, and it knows it.
    const low = age < 2 ? R(4 * S((age / 2) * Math.PI)) : 0
    disk(ink, x - 3, y - 6, 8, 7)
    disk('#8f8ba4', x - 3, y - 6, 7, 6)
    disk('#d5e4f0', x - 5, y - 8, 3, 2)
    line(ink, x + 2, y - 10, x + 10, y - 13 + low, 3)
    line('#a9a2c0', x + 2, y - 10, x + 10, y - 13 + low, 1)
    d(ink, x - 6, y - 7, 2, 1)
    d(ink, x - 1, y - 7, 2, 1)
    d(ink, x - 4, y - 3, 3, 1)
    d('#1b2a45', x + 4, y - 1, 8, 2)
    if (age < 1) d('#1b2a45', x + 10, y - 10 + low + R(age * age * 9), 2, 2)
  },
}

const girl = [
  '...oooooo...',
  '..oooooooo..',
  '.oo......oo.',
  'ooo......ooo',
  'ooo.o..o.ooo',
  'ooo......ooo',
  '.oo......oo.',
  '..oooooooo..',
  '...oooooo...',
  '..oooooooo..',
  '...oooooo...',
  '..oooooooo..',
  '...oo..oo...',
  '...oo..oo...',
  '...oo..oo...',
]
const outline = {
  word: 'Look',
  sound: 'pencil',
  // Somebody has drawn round where she would be. Once she has been there, it is filled in.
  draw({ d }, x, y, age, it, w) {
    const four = w.on(it.land, 'four')
    for (const [v, row] of girl.entries())
      for (const [u, one] of [...row].entries()) {
        const edge =
          one === 'o' &&
          [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ].some(([p, q]) => (girl[v + q]?.[u + p] ?? '.') !== 'o')
        const at = [x - 6 + u, y - 17 + v]
        if (edge && (four || (u + v) % 3)) d('#fff3dc', ...at)
        else if (four && one === 'o') d(ink, ...at)
      }
    if (age < 1.4) d('#ffcc87', x - 6 + R(age * 9), y - 1, 2, 1)
  },
}
const bread = {
  word: 'Tap',
  sound: 'muffled',
  draw({ d, disk }, x, y, age, it, w, t) {
    disk(ink, x, y - 5, 11, 6)
    disk('#c57351', x, y - 5, 10, 5)
    disk('#ed965b', x - 1, y - 7, 8, 3)
    for (const u of [-5, 0, 5]) d('#ffe3a0', x + u, y - 9, 1, 4)
    d('#fff3dc', x - 12, y - 1, 25, 2)
    const wild = age < 2 ? 2 : 1
    for (let n = 0; n < 3 * wild; n++) {
      const a = (t * 0.4 + n * 0.29) % 1
      d('#f2e3c4', x - 6 + n * 3 + R(2 * S(a * 7 + n)), y - 11 - R(a * 12), 1, 2)
    }
  },
}
const secondHand = {
  // A small dial of its own, with a hole where its only hand belongs. See the hole over it.
  draw({ d, disk }, x, y, age, it, w) {
    disk('#f2e3c4', x, y - 11, 12)
    for (let n = 0; n < 12; n++) d(ink, x + R(10 * S(n * 0.5236)), y - 11 - R(10 * Math.cos(n * 0.5236)), 1, 1)
    if (w.found.has('home:still-2')) return
    d('#c4552f', x, y - 11, 1, 1)
  },
} // prettier-ignore
const letters = {
  draw({ d }, x, y) {
    for (const u of [-9, -3, 3]) {
      d(ink, x + u, y - 14, 6, 13)
      d('#6d3945', x + u + 1, y - 13, 4, 12)
      d('#ffcc87', x + u + 1, y - 10, 4, 1)
    }
    d('#d98a52', x - 12, y - 1, 25, 2)
  },
}
const spectacles = {
  word: 'Look',
  sound: 'glass-tap',
  // Nobody is behind them. They look round at her all the same.
  draw({ d, disk }, x, y, age, it, w, t) {
    const way = Math.sign(w.hero.x - it.x)
    const high = Math.sign(w.hero.y - it.y + 10)
    const shut = age < 0.25 || t % 4.7 < 0.14
    for (const s of [-6, 6]) {
      disk('#ffcc87', x + s, y - 9, 6)
      disk('#d5f2ea', x + s, y - 9, 4)
      if (shut) d(ink, x + s - 3, y - 9, 7, 1)
      else {
        d('#4a9392', x + s - 1 + way * 2, y - 11 + high * 2, 4, 4)
        d(ink, x + s + way * 2, y - 10 + high * 2, 2, 2)
      }
    }
    d('#ffcc87', x - 1, y - 10, 3, 1)
    for (const s of [-1, 1]) d('#ffcc87', x + s * 12 - (s < 0 ? 0 : 1), y - 10, 2, 1)
    d('#8a4a43', x - 11, y - 1, 23, 2)
  },
}
const shutter = {
  word: 'Open',
  sound: 'gust',
  does(it, w) {
    if (w.reduced) return
    w.puff({ x: it.x, y: it.y - 14, count: 16, wide: 14, spread: 70, vy: -6, gravity: 40, life: 1.6, colors: ['#fff3dc', '#cfe2f4'] }) // prettier-ignore
  },
  glow: 0x8fb0d8,
  draw({ d }, x, y, age) {
    d('#263c62', x - 13, y - 25, 27, 27)
    for (let n = 0; n < 9; n++) d('#3a5a86', x - 13 + n * 3, y - 6 - ((n * 5) % 7), 3, 12)
    d('#fff3dc', x - 13, y - 3, 27, 5)
    if (age < 3) {
      // A tram goes by, all its windows lit.
      const u = R(40 - age * 28)
      d(ink, x + u - 9, y - 13, 19, 9)
      d('#9f514b', x + u - 8, y - 12, 17, 7)
      for (const k of [-6, -1, 4]) d('#ffe3a0', x + u + k, y - 11, 3, 3)
    }
    // Two leaves of the shutter.
    const wide = age < 3 ? R(13 * Math.max(0, 1 - Math.min(age, 3 - age) * 4)) : 13
    for (const [left, n] of [
      [x - 13, 0],
      [x + 14 - wide, 1],
    ]) {
      // prettier-ignore
      d('#8a4a43', left, y - 25, wide, 27)
      for (let v = -23; v < 1; v += 4) d('#6d3945', left, y + v, wide, 1)
      if (wide > 9) d('#fff3dc', n ? left + 2 : left + 9, y - 13, 2, 2)
    }
  },
}
const retired = {
  word: 'Knock',
  sound: 'knock',
  does: (it, w) => (it.coughs = w.time + 0.7),
  lives(it, w) {
    if (!it.coughs || w.time < it.coughs) return
    it.coughs = 0
    w.noise('cough', it.x, it.y, { pitch: 1.5 })
  },
  // Slippers, a scarf, a chair. He did his forty years on the hour and says so with a cough.
  draw({ d, disk }, x, y, age) {
    d('#2f6d63', x - 10, y - 15, 6, 15)
    d('#2f6d63', x - 10, y - 6, 18, 6)
    d('#4fa088', x - 10, y - 15, 6, 2)
    const up = age > 0.4 && age < 2 ? 2 : 0
    disk('#8fb0d8', x - 1, y - 8 - up, 5, 6)
    disk('#8fb0d8', x + 2, y - 15 - up, 4)
    d('#c4552f', x - 3, y - 12 - up, 8, 3)
    d('#c4552f', x - 3, y - 10 - up, 2, 6)
    d(ink, x + 3, y - 16 - up, 1, up ? 2 : 1)
    d('#efa855', x + 6, y - 15 - up, 4 + up, 2)
    d('#9f514b', x + 2, y - 2, 5, 2)
    d('#9f514b', x + 8, y - 2, 4, 2)
  },
}
const keyed = {
  // Only a plate with a hole like a butterfly; that is a thing of its own.
  draw({ disk }, x, y) {
    disk('#6d3945', x, y - 11, 11)
    disk('#a8624a', x, y - 11, 9)
  },
}

export const niches = [
  ladder, mouse, second, oilCan, outline, bread, secondHand, letters, spectacles, shutter, retired, keyed,
] // prettier-ignore
