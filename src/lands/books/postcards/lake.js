import { cream, peach } from '../../../art/brush.js'
import { speck } from '../../kit/paint/raster.js'
import { cal } from '../../kit/parts/folk/cal.js'
import { diver } from '../../kit/parts/folk/diver.js'
import { pattern } from '../../kit/parts/folk/figure.js'
import { ferryman } from '../../kit/parts/folk/ferryman.js'
import { wyn } from '../../kit/parts/folk/wyn.js'
import { night } from './house.js'
import { drowned, dusky, person } from './people.js'
import { sun } from './sky.js'

// The lake, which has everything once more: the windows as streaks and the sun as a red road.
const R = Math.round
const S = Math.sin
export const wet = 210
const tones = ['#7d5a86', '#665689', '#505184', '#3f4a7c', '#334272', '#2b3966']

const brink = (x) => wet + R(1.6 * S(x * 0.06) + 0.8 * S(x * 0.23))

export function water({ d }) {
  for (let x = 0; x < 384; x++) {
    const y = brink(x)
    d('#54365a', x, y - 2, 1, 3)
    for (const [i, tone] of tones.entries()) d(tone, x, y + 1 + (i ? i * 13 - 5 : 0), 1, 90)
    d(speck(x >> 2, 1, 91) > 0.25 ? '#f3d3c0' : '#c98a92', x, y, 1, 1)
  }
  for (let i = 1; i < tones.length; i++)
    for (let x = i % 2; x < 384; x += 2)
      d(tones[i - 1], x, brink(x) + 1 + i * 13 - 5, 1, 1 + R(speck(x >> 3, i, 92) * 3))
  // Windows, let down into the water on long strings.
  for (const [x, w, long] of [
    [66, 14, 26],
    [96, 6, 14],
    [178, 5, 15],
    [191, 5, 19],
    [204, 5, 13],
    [238, 12, 21],
    [270, 14, 26],
    [306, 5, 30],
    [338, 13, 20],
  ])
    for (let v = 0; v < long; v++) {
      if (speck(v, x, 93) < 0.3 + v / long / 2.4) continue
      const y = 215 + v
      const half = (w / 2) * (0.5 + 0.7 * speck(v, x, 94))
      d(v < long / 2 ? '#ffb45c' : '#d9827a', x - half + 1.5 * S(v * 1.1), y, 2 * half, 1)
    }
  // The road of the sun.
  for (let y = brink(sun.x) + 1; y < 288; y++) {
    const far = y - wet
    const half = 9 + far * 0.13 + 4 * speck(y, 1, 95)
    const x = sun.x + R(2.4 * S(y * 1.7))
    if (y % 3 !== 2) d(far < 22 ? '#ff7a4c' : '#e5573f', x - half, y, 2 * half, 1)
    if (y % 3 === 0) d('#ffbd7a', x - half * 0.45, y, half * 0.9, 1)
    if (y % 4 === 1) d('#b9525c', x - half - 6 - (y % 5), y, 5, 1)
    if (y % 4 === 3) d('#b9525c', x + half + 1 + (y % 5), y, 5, 1)
  }
  for (let i = 0; i < 110; i++) {
    const x = R(speck(i, 1, 96) * 384)
    const y = 216 + R(speck(i, 2, 96) * 70)
    if (Math.abs(x - sun.x) < 26) continue
    d(speck(i, 3, 96) > 0.6 ? '#a98aa8' : '#6f78ac', x, y, 3 + R(speck(i, 4, 96) * 7), 1)
  }
}

const ring = ({ d }, x, y, half, tone = '#c9b6cc') => {
  d(tone, x - half + 2, y - 1, 2 * half - 4, 1)
  d(tone, x - half, y, 3, 1)
  d(tone, x + half - 3, y, 3, 1)
  d(tone, x - half + 4, y + 1, 2 * half - 9, 1)
}

/** Ren has taken his bench a little further in than the others. */
export function sitter(p) {
  const { d, disk, line } = p
  const [x, foot] = [45, 285]
  const top = 264
  // Everything below the chin is seen through the water.
  d('#26305c', 22, 276, 50, 7)
  d('#4a5688', 23, 276, 48, 3)
  d('#7d86b4', 23, 276, 48, 1)
  for (const u of [28, 60]) d('#26305c', u, 283, 6, 5)
  const pose = { seat: 9, gaze: 0 }
  person(p, diver, { x, y: foot, tone: drowned, high: top }, pose)
  person(p, diver, { x, y: foot, tone: dusky, low: top, rim: 1 }, pose)
  for (let v = top + 3; v < 288; v += 4)
    d('#5d6fa4', x - 15 + R(3 * S(v)), v, 12 + R(speck(v, 1, 97) * 14), 1)
  ring(p, x, top, 19)
  ring(p, x, top + 4, 27, '#8f93bc')
  // The pot stands well, and it is thirsty.
  const [u, v] = [x + 1, foot - 42]
  d(night, u - 7, v - 9, 14, 10)
  d('#c0603f', u - 6, v - 8, 12, 3)
  d('#e98550', u - 6, v - 8, 12, 1)
  d('#a5524f', u - 4, v - 5, 9, 5)
  line(night, u, v - 9, u - 1, v - 15, 2)
  for (const [a, c, r] of [
    [-6, -12, 3],
    [5, -11, 3],
    [1, -14, 3],
  ]) {
    disk(night, u + a, v + c, r + 1, r)
    disk('#4f8a5c', u + a, v + c, r, r - 1)
    d('#8fbf6a', u + a - 2, v + c - 1, 2, 1)
  }
  for (const [a, c] of [
    [-5, -18],
    [3, -20],
  ]) {
    disk(night, u + a, v + c, 4, 3)
    disk('#e5483f', u + a, v + c, 3, 2)
    d('#ff9a86', u + a - 1, v + c - 1, 2, 1)
  }
  d('#e5483f', u + 13, top + 3, 2, 1)
  // Somebody has come to see who is new.
  fish(p, 74, 268)
}

const fish = pattern(0, 0, [
  '...ooo....',
  '.oGGGGo..o',
  'oGKGGGGooo',
  'GGGGGGGooo',
  '.YYYYYo..o',
  '...YY.....',
])

/** Osa has let go of a boat smaller than his own. */
export function ferry(p) {
  const { d, line } = p
  const y = 257
  const gives = () => ({ near: [6, 5, 14, 7], far: [-4, 8, 6, 9], gaze: -1 })
  person(p, ferryman, { x: 113, y: y + 2, rim: 1 }, { seat: 8, job: gives })
  for (let u = 0; u < 58; u++) {
    const end = Math.max(0, 9 - u, u - 48)
    const from = y - 6 - R(end * 0.55)
    d(night, 80 + u, from - 1, 1, y + 3 - from - (end >> 1))
    d(u % 13 === 0 ? '#5d3345' : '#8b4a4c', 80 + u, from, 1, y + 1 - from - (end >> 1))
    d('#e98a5c', 80 + u, from, 1, 1)
  }
  for (let v = 0; v < 9; v += 2) d('#3a2f5c', 86 + v, y + 3 + v, 46 - 2 * v, 1)
  ring(p, 109, y + 2, 32)
  // The lantern he goes by.
  line(night, 86, y - 8, 86, y - 26, 2)
  line(night, 86, y - 26, 91, y - 26, 1)
  d(night, 88, y - 25, 7, 10)
  d('#ffc870', 89, y - 23, 5, 6)
  d(cream, 90, y - 22, 2, 4)
}

const folded = pattern(
  -10,
  -11,
  [
    '..........K..........',
    '.........KwK.........',
    '........KwwsK........',
    'K......KwwwssK......K',
    'KwK...KwwwwsssK...KsK',
    'KwwK.KwwwwwssssK.KssK',
    'KwwwKwwwwwwsssssKsssK',
    'KwwwwwwwwwwwwwwwwwssK',
    '.KwrrwwwwwwwwwwwwssK.',
    '..KwrrwwwwwwwwwwssK..',
    '...KwwwwwwwwwwwssK...',
    '....KKKKKKKKKKKKK....',
  ],
  { w: '#ffffff', s: '#dcc0c4' },
)
export function paperBoat(p) {
  const { d } = p
  const [x, y] = [157, 262]
  folded(p, x, y)
  for (let v = 2; v < 9; v += 2) d('#ffe7d0', x - 7 + v, y + v, 14 - 2 * v, 1)
  // Where it has come from.
  d(cream, x - 18, y, 6, 1)
  d(cream, x - 25, y + 2, 9, 1)
}

const deck = 267
/** The jetty from its first post to the end where the two of them sit. */
export function jetty(p) {
  const { d } = p
  // Planks from the foot of the steps.
  for (let y = 192; y < deck; y++) {
    const half = R(9 + (y - 192) * 0.07)
    d(night, 370 - half - 1, y, 2 * half + 3, 1)
    d(y % 5 === 0 ? '#5d3345' : '#9a5a56', 370 - half, y, 2 * half + 1, 1)
    if (y % 5 === 1) d('#e98a5c', 370 - half, y, 2 * half + 1, 1)
  }
  for (const x of [212, 262, 312, 372]) {
    const top = x === 212 ? 226 : deck - 2
    d(night, x - 1, top, 8, 290 - top)
    d('#8b4a4c', x, top + 1, 6, 290 - top)
    d('#d97e66', x, top + 1, 1, 290 - top)
    d('#5d3345', x + 4, top + 1, 2, 290 - top)
    if (x === 212) d('#ffbd7a', x, top + 1, 6, 1)
    // What stands in the water stands in it twice.
    for (let v = deck + 14; v < 288; v += 3) d('#3f4a7c', x - 3, v, 12, 1)
    ring(p, x + 3, deck + 14, 9)
  }
  d(night, 212, deck - 1, 180, 7)
  d('#a5605a', 212, deck, 180, 4)
  d('#f0a06a', 212, deck, 180, 1)
  for (let x = 221; x < 384; x += 12) d('#5d3345', x, deck, 1, 4)
}

/** The other sock, and who has moved into it. */
export function mouse({ d, disk, line }) {
  // String, twice round the post.
  d(cream, 211, 232, 8, 1)
  d(cream, 211, 234, 8, 1)
  line(cream, 218, 233, 222, 236)
  const [x, y] = [221, 238]
  d(night, x - 1, y - 1, 11, 19)
  d(night, x - 1, y + 12, 16, 9)
  for (let v = 0; v < 17; v++) d(v % 4 < 2 ? '#e17c50' : cream, x, y + v, 9, 1)
  d('#e17c50', x, y + 13, 14, 7)
  d(cream, x + 10, y + 13, 4, 7)
  d('#ff9d6e', x, y, 9, 2)
  // Two ears, a nose, and a good view.
  disk(night, x + 1, y - 9, 3)
  disk(night, x + 8, y - 9, 3)
  disk('#b89a9a', x + 1, y - 9, 2)
  disk('#b89a9a', x + 8, y - 9, 2)
  d('#f39b9b', x + 1, y - 9, 1, 2)
  d('#f39b9b', x + 8, y - 9, 1, 2)
  disk(night, x + 4, y - 4, 6, 5)
  disk('#c9adab', x + 4, y - 4, 5, 4)
  d('#11172f', x + 2, y - 5, 1, 2)
  d('#11172f', x + 7, y - 5, 1, 2)
  d('#f39b9b', x + 4, y - 3, 2, 1)
  d('#c9adab', x + 1, y - 1, 2, 3)
  d('#c9adab', x + 6, y - 1, 2, 3)
}

/** The Arrow, very pale, and for once standing still. */
export function arrow({ d }) {
  const [x, y] = [241, 236]
  const rows = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 9, 9, 10, 10, 11, 11, 12]
  const edge = (v, w) => d(night, x - 1, y + v, w + 2, 3)
  for (const [v, w] of rows.slice(0, 16).entries()) edge(v - 1, w)
  for (let v = 0; v < 9; v++) d(night, x + 4 + (v >> 1), y + 15 + v, 7, 2)
  for (const [v, w] of rows.slice(0, 16).entries()) {
    const cut = v < 13 ? 0 : v - 12
    d('#dcd8ea', x, y + v, cut ? 0 : w)
    if (cut) {
      d('#dcd8ea', x, y + v, 5 - cut)
      d('#dcd8ea', x + 5, y + v, 5)
    }
    d('#ffffff', x, y + v, Math.min(2, w))
  }
  for (let v = 0; v < 7; v++) d(v % 6 === 5 ? '#b9b2d0' : '#dcd8ea', x + 6 + (v >> 1), y + 16 + v, 4, 1)
}

/** One seat, two people, four feet. */
export function couple(p) {
  const { d } = p
  const y = 256
  for (const x of [323, 361]) {
    d(night, x - 1, y + 2, 6, 11)
    d('#7b4350', x, y + 2, 4, 10)
  }
  d(night, 318, y - 1, 52, 6)
  d('#a5524f', 319, y, 50, 4)
  d('#ef9a62', 319, y, 50, 1)
  const holds = (n, at) => ({ near: [6, 5, 7, 9], far: [-6, 8, 3, 10], gaze: 0 })
  const bare = { boot: ['#efa06b', '#b96050'] }
  person(
    p,
    cal,
    { x: 333, y: 276, parts: { legs: { ...cal.parts.legs, ...bare } }, rim: -1 },
    { seat: 20, wears: 'cap', job: holds },
  )
  person(
    p,
    wyn,
    {
      x: 357,
      y: 276,
      way: -1,
      parts: { legs: { ...wyn.parts.legs, boot: ['#c77a56', '#904754'] } },
      rim: -1,
    },
    { seat: 20, job: holds },
  )
  // The plate on the seat.
  d(night, 342, y, 7, 7)
  d('#ffd08a', 343, y + 1, 5, 5)
  d(night, 345, y + 2, 1, 3)
  // Cold, for a moment.
  for (const [x, tone] of /** @type {[number, string][]} */ ([
    [336, '#d99a86'],
    [343, '#e8ab90'],
    [349, '#a9707a'],
    [356, '#b97f7c'],
  ])) {
    d(night, x - 2, 274, 7, 7)
    d(tone, x - 1, 275, 5, 5)
    d('#ffd9b8', x - 1, 275, 4, 1)
    for (const u of [0, 2]) d('#7a5474', x + u, 278, 1, 2)
  }
  ring(p, 339, 274, 10)
  ring(p, 353, 274, 10)
  // Two pairs of boots that are staying dry.
  for (const [x, tone] of /** @type {[number, string][]} */ ([
    [300, '#603449'],
    [306, '#603449'],
    [291, '#c5b6b1'],
    [285, '#c5b6b1'],
  ])) {
    d(night, x - 1, deck - 9, 5, 9)
    d(tone, x, deck - 8, 3, 7)
    d(night, x + 2, deck - 4, 4, 4)
    d(tone, x + 2, deck - 3, 3, 2)
  }
  d(peach, 291, deck - 8, 3, 1)
}
