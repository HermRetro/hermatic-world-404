import { cream, ink, peach } from '../../../../art/brush.js'
import { sewn } from './clothes.js'
import { dyes, hairs, head, pattern, skins } from './figure.js'
import { folk } from './folk.js'

// Those one does not meet in a street: a sketch, an outline, a snowman, somebody very tall and asleep.

// Round shoulders, an apron with one string and a face the sheet did not decide on. `wears` is how far the
// drawing has got: nothing, 'nose', 'ink' or 'full'.
const paper = { K: '#8d8296', A: '#f3e7cf', a: '#fff8e6', D: '#cbbdb4', X: '#f8efdb', x: '#ddd0c2' }
const sheet = sewn('coat', ['#f3e7cf', '#fff8e6', '#ddd0c2', '#f8efdb', '#cbbdb4'], {
  ...paper,
  B: '#cbbdb4',
  G: '#8d8296',
  Y: '#ddd0c2',
})
const inked = sewn('apron', ['#4a9392', '#99e3ca', dyes.t, cream, dyes.s])
const blank = [
  '...KKKKKKKKKKK...',
  '..KFFFFFFFFFFFK..',
  '.KFFFFFFFFFFFFFK.',
  'KFFFFFFFFFFFFFFFK',
  'KFFFFFFFFFFFFFFFK',
  'KFFFFFFFFFFFFFFfK',
  'KFFFFFFFFFFFFFFfK',
  'KFFFFFFFFFFFFFffK',
  '.KFFFFFFFFFFFFfK.',
  '..KfFFFFFFFFffK..',
  '...KKKKKKKKKKK...',
]
const outline = head({
  rows: blank,
  colors: { K: '#8d8296', F: '#f8efdb', f: '#ddd0c2' },
  top: -29,
  eyes: { x: [1, 6], y: 4 },
  worn(b, p) {
    if (p.wears) b.d('#8d8296', 4, 6, 2, 2)
  },
})
const decided = head({ skin: skins.tan, hair: hairs.copper, top: -29 })
const inkedIn = (p) => p.wears === 'ink' || p.wears === 'full'
export const maybe = folk({
  tall: 38,
  voice: -2,
  parts: {
    body: (b, dx, dy, upTo) => sheet(b, dx, dy, upTo),
    face: (b, p) => (p.wears === 'full' ? decided : outline)(b, p),
    sleeve: ['#f3e7cf', '#cbbdb4'],
    skin: { F: '#fff8e6', f: '#ddd0c2', h: '#8d8296' },
    chin: -18,
    legs: { cloth: ['#ddd0c2', '#cbbdb4'], boot: ['#cbbdb4', '#8d8296'] },
    work: 'drinks',
    over(b, p) {
      if (inkedIn(p)) inked(b)
      // The one string.
      b.line('#8d8296', -8, -13, -14, -9)
      b.line('#8d8296', -14, -9, -13, -5)
    },
  },
})

// One white line on dark. He lifts a hat he does not have; `wears: 'hat'` once somebody has given him one.
const line = '#e9f4ff'
function lined(b, points) {
  for (let i = 0; i + 1 < points.length; i++) b.line(line, ...points[i], ...points[i + 1], 1)
}
const walks = [
  [-6, 7],
  [-1, 2],
  [6, -5],
  [1, -1],
]
function rests(b, p) {
  lined(b, [
    [-16, -4],
    [2, -5 - (p.n % 2)],
    [10, -1],
    [18, -2],
    [20, -5],
  ])
  lined(b, [
    [-18, -8],
    [-22, -8],
    [-25, -4],
    [-22, -1],
    [-18, -1],
    [-16, -4],
    [-18, -8],
  ])
  lined(b, [
    [-12, -5],
    [-4, -9],
    [0, -5],
  ])
}
export const stranger = folk({
  size: [84, 72],
  tall: 42,
  voice: 6,
  steps: 8,
  pace: 4,
  draw(b, p) {
    if (p.act === 'lie') return rests(b, p)
    const [back, front] = p.act === 'walk' ? walks[p.step ?? 0] : [-4, 4]
    const bow = p.gaze < 0 ? 2 : 0
    lined(b, [
      [back - 2, -1],
      [back, -1],
      [0, -15],
      [front, -1],
      [front + 3, -1],
    ])
    lined(b, [
      [0, -15],
      [bow, -29],
    ])
    const x = 1 + bow
    lined(b, [
      [x - 4, -31],
      [x - 5, -35],
      [x - 3, -39],
      [x + 2, -40],
      [x + 5, -37],
      [x + 5, -33],
      [x + 2, -30],
      [x - 4, -31],
    ])
    if (!p.blink) b.d(line, x + (p.turn ? -3 : 2), -36 + (p.gaze < 0 ? 1 : 0), 1, 2)
    if (p.mouth) b.d(line, x + 2, -33, 2)
    const greets = p.act === 'ask' || p.act === 'wave' || (p.act === 'work' && p.n > 1 && p.n < 6)
    const hand = greets ? [x + 6, -46] : p.act === 'walk' ? [front + 2, -18] : [6, -17]
    lined(b, [[bow, -27], greets ? [x + 9, -34] : [5, -22], hand])
    lined(b, [
      [bow, -27],
      [-5, -22],
      [-5, -16],
    ])
    if (!p.wears && !greets) return
    // Without a hat there is only the way it would be lifted.
    if (!p.wears)
      return lined(b, [
        [x + 3, -48],
        [x + 9, -48],
      ])
    const [u, v] = greets ? [x + 1, -46] : [x, -40]
    lined(b, [
      [u - 8, v],
      [u + 8, v],
    ])
    lined(b, [
      [u - 5, v],
      [u - 4, v - 7],
      [u + 4, v - 7],
      [u + 5, v],
    ])
  },
})

// Always seen from behind: a wide hat, a long coat, and no colour that he brought himself.
const back = sewn('robe', ['#4d4d57', '#a9a9ad', '#26262e', '#3b3b45', '#26262e'], { C: '#4d4d57' })
const wide = pattern(
  -15,
  -9,
  [
    '..........KKKKKKKKK...........',
    '........KKWWWwwwDDDKK.........',
    '........KWWwwwwwwDDDK.........',
    '........KwwwwwwwwDDDK.........',
    '........KKKKKKKKKKKKK.........',
    '...KKKKKKwwwwwwwwDDDKKKKKK....',
    '.KKWWWWWwwwwwwwwwwwwwwDDDDKKK.',
    'KWWwwwwwwwwwwwwwwwwwwwwDDDDDDK',
    '.KKKKKKKKKKKKKKKKKKKKKKKKKKKK.',
  ],
  { W: '#d5d5d8', w: '#8a8a92', D: '#4d4d57' },
)
export const visitor = folk({
  tall: 44,
  voice: -6,
  parts: {
    body: back,
    face: head({
      bare: true,
      colors: { F: '#5f5f69', f: '#3b3b45', r: '#5f5f69' },
      top: -31,
      eyes: false,
      hat: (b) => wide(b, 0, 2),
    }),
    sleeve: ['#4d4d57', '#26262e'],
    skin: { F: '#8a8a92', f: '#5f5f69', h: '#26262e' },
    work: 'reads',
    long: true,
    lap: ['#4d4d57', '#26262e'],
  },
})

// So tall that his knees come up to the parcel. He walks in his sleep, with his arms out.
const night = ['#d5dced', '#ffffff', '#8b98bb', '#8b98bb', '#5a5f86']
const gown = (b, dx, dy, upTo) => {
  for (let y = 0; y < 30; y++) {
    if (-39 + y >= upTo) return
    const half = 6 + (y >> 3)
    b.d(ink, -half - 1 + dx, -39 + y + dy, 2 * half + 3)
    if (!y || y === 29) continue
    b.d(night[0], -half + dx, -39 + y + dy, 2 * half + 1)
    b.d(night[2], half - 2 + dx, -39 + y + dy, 3)
    b.d(y % 5 === 2 ? '#a285be' : night[1], -half + dx, -39 + y + dy, y % 5 === 2 ? 2 * half - 1 : 2)
  }
}
export const amble = folk({
  tall: 62,
  voice: -7,
  steps: 4,
  pace: 1,
  parts: {
    body: gown,
    face: head({
      skin: skins.pale,
      hair: hairs.silver,
      top: -49,
      x: 1,
      hat(b) {
        b.d(ink, -7, -3, 15, 5)
        b.d('#8b98bb', -6, -2, 13, 3)
        b.d('#d5dced', -6, -2, 9)
        b.line(ink, -5, -2, -13, 6, 5)
        b.line('#8b98bb', -5, -2, -13, 6, 3)
        b.disk(ink, -13, 9, 3)
        b.disk(cream, -13, 9, 2)
      },
    }),
    sleeve: [night[0], night[2]],
    skin: skins.pale,
    reach: 1.2,
    hip: -20,
    work: () => ({ near: [7, 0, 14, -1], far: [1, 2, 9, 0], gaze: 0 }),
    legs: { y: -11, wide: 3, cloth: [skins.pale.F, skins.pale.f], boot: ['#8a5a86', '#543751'], toe: 3 },
    lap: [night[0], night[2]],
    shoulders: [
      [-5, -35],
      [4, -35],
    ],
  },
})

// Three balls of snow, a carrot, and patience. He gets a scarf from nobody unless she brings it.
const snow = (b, dx, dy, upTo) => {
  const ball = (x, y, r, h) => {
    for (let v = -h; v <= h; v++) {
      if (y + v >= upTo) continue
      const half = Math.round(r * Math.sqrt(1 - (v / (h + 0.4)) ** 2))
      b.d(ink, x - half - 1 + dx, y + v + dy, 2 * half + 3)
      if (Math.abs(v) === h) continue
      b.d('#eef4ff', x - half + dx, y + v + dy, 2 * half + 1)
      b.d('#a9bbe0', x + (half >> 1) + dx, y + v + dy, half - (half >> 1) + 1)
      if (v < 0) b.d('#ffffff', x - half + dx, y + v + dy, half)
    }
  }
  ball(0, -9, 13, 9)
  ball(0, -21, 9, 6)
  for (const y of [-23, -19, -11]) if (y < upTo) b.d(ink, 1 + dx, y + dy, 2, 2)
}
export const hodge = folk({
  tall: 41,
  voice: -4,
  parts: {
    body: snow,
    face: head({
      rows: blank,
      colors: { F: '#eef4ff', f: '#a9bbe0' },
      top: -36,
      eyes: { x: [0, 6], y: 3 },
      worn(b) {
        b.d(ink, 3, 5, 9, 4)
        b.d('#e17c50', 4, 6, 7, 2)
        b.d(peach, 4, 6, 4)
      },
      hat(b, p) {
        if (p.wears) {
          b.d(ink, -7, 10, 15, 4)
          b.d('#cf554a', -6, 11, 13, 2)
          b.d(ink, -8, 12, 5, 12)
          b.d('#cf554a', -7, 13, 3, 10)
          b.d(cream, -7, 16, 3)
          b.d(cream, -7, 20, 3)
        }
        // A small pail, handle and all.
        b.d(ink, -5, -7, 11, 8)
        b.d('#656985', -4, -6, 9, 6)
        b.d('#b9c0cf', -4, -6, 3, 6)
        b.line(ink, 5, -5, 9, -1)
      },
    }),
    legs: { boot: ['#eef4ff', '#a9bbe0'] },
    // Twigs, with a mitten on the end.
    sleeve: ['#98544e', '#603449'],
    skin: { F: '#d9655a', f: '#863d49', h: '#603449' },
    long: true,
    work: 'reads',
    lap: ['#eef4ff', '#a9bbe0'],
    shoulders: [
      [-7, -22],
      [7, -22],
    ],
  },
})
