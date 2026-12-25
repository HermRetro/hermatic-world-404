import { across, block, corner, down } from '../lattice.js'
import { coarse } from '../rooms/index.js'
import { rockDot } from './pictures.js'
import { drift, speck } from '../../kit/paint/raster.js'

// What the inside of the hill is made of. The same answers paint it in lamplight and give the dots their
// colours, so whoever remembers an odd dot finds the thing in it.

const layers = {
  '#': ['#1d2a2c', '#1a2530', '#22302f', '#182130', '#262f36'],
  '&': ['#1c1f38', '#23263f', '#191c34', '#2a2742', '#1e2139'],
  '@': ['#12203c', '#162a47', '#10203a', '#193250', '#142643'],
  '=': ['#1a3a58', '#173a5c', '#1c4465'],
  '%': ['#33203a', '#2b1d36', '#39243c'],
}
layers['+'] = layers['%']

/** The layer of rock at a place, as a colour. The layers lie aslant, as the hill was once poured out. */
export function bandAt(x, y, sign) {
  const list = layers[sign]
  const v = y + x * 0.12 + 46 * drift(x * 0.006, y * 0.004, 31)
  const n = Math.floor(v / 27)
  return list[((n % list.length) + list.length) % list.length]
}

const things = [
  { name: 'bottles', average: '#2b6c86', where: '@&#' },
  { name: 'wall', average: '#7a4048', where: '&#%' },
  { name: 'roots', average: '#5b4348', where: '#&' },
  { name: 'boot', average: '#6b4a3a', where: '#&' },
  { name: 'frame', average: '#8f7a55', where: '&@' },
  { name: 'moon', average: '#7f8791', where: '#&@' },
  { name: 'spring', average: '#4f5a72', where: '&@' },
]
const share = 0.035
const letters = { b: 'bottles', w: 'wall', r: 'roots', o: 'boot', f: 'frame', m: 'moon', s: 'spring' }
const byLetter = (letter) => things.find(({ name }) => name === letters[letter])

/** What lies in a block of rock, or null: a dot of a picture, or something by itself. `deep` is how many blocks it is to the open. */
export function kindOf(col, row, deep) {
  if (deep < 1 || col < 1 || row < 1 || col >= across - 1 || row >= down - 1) return null
  const letter = rockDot(col, row)
  if (letter) return byLetter(letter)
  if (speck(col, row, 41) > share) return null
  // Never two beside each other.
  for (const [c, r] of [
    [-1, 0],
    [0, -1],
    [-1, -1],
    [1, -1],
  ])
    if (speck(col + c, row + r, 41) <= share) return null
  const sign = coarse[row * 2][col * 2]
  const fitting = things.filter(({ where }) => where.includes(sign))
  return fitting[Math.floor(speck(col, row, 42) * fitting.length)] ?? null
}

const drawings = {
  bottles({ d }, x, y) {
    for (const [u, v, long, tone, light] of /** @type {[number, number, number, string, string][]} */ ([
      [4, 14, 13, '#1d5570', '#5fa3ad'],
      [11, 9, 18, '#2a6d86', '#8fd0cf'],
      [19, 13, 14, '#24476d', '#5a83ab'],
    ])) {
      d('#0e1530', x + u - 1, y + v - 5, 8, long + 6)
      d(tone, x + u, y + v, 6, long)
      d(tone, x + u + 2, y + v - 4, 2, 4)
      d(light, x + u + 1, y + v + 2, 1, long - 6)
      d(light, x + u + 2, y + v - 4, 2, 1)
    }
  },
  wall({ d }, x, y) {
    for (let r = 0; r < 4; r++)
      for (let c = 0; c < 3; c++) {
        if ((r === 0 && c === 2) || (r === 3 && c === 0)) continue
        const u = x + 2 + c * 10 - (r % 2) * 4
        d('#140f22', u - 1, y + 4 + r * 6, 10, 6)
        d(r % 2 ? '#5d3042' : '#6b3440', u, y + 5 + r * 6, 8, 4)
        d('#9f514b', u, y + 5 + r * 6, 5, 1)
      }
  },
  roots(b, x, y) {
    for (const [u, long] of [
      [8, 24],
      [16, 28],
      [23, 20],
    ])
      for (let j = 0; j < long; j++) {
        const a = x + u + Math.round(Math.sin(j * 0.3 + u) * 2.4)
        b.d('#140f22', a - 1, y + 2 + j, 4 - Math.floor(j / 12), 1)
        b.d(j < 14 ? '#7a5148' : '#5b4348', a, y + 2 + j, j < 12 ? 2 : 1, 1)
      }
    b.d('#a97a5b', x + 8, y + 3, 14, 1)
  },
  boot({ d }, x, y) {
    d('#140f22', x + 8, y + 7, 11, 19)
    d('#140f22', x + 8, y + 17, 18, 9)
    d('#6b4a3a', x + 9, y + 8, 9, 14)
    d('#6b4a3a', x + 9, y + 18, 16, 5)
    d('#a07355', x + 9, y + 8, 9, 2)
    d('#a07355', x + 18, y + 18, 5, 1)
    d('#3b2a30', x + 9, y + 23, 16, 2)
    for (let j = 0; j < 3; j++) d('#c9a27a', x + 15, y + 12 + j * 3, 3, 1)
  },
  frame({ d }, x, y) {
    d('#140f22', x + 3, y + 5, 26, 22)
    d('#8f6a48', x + 4, y + 6, 24, 20)
    d('#c79a63', x + 4, y + 6, 24, 1)
    d('#c79a63', x + 4, y + 6, 1, 20)
    d('#1f3f5c', x + 8, y + 10, 16, 6)
    d('#84614f', x + 8, y + 16, 16, 6)
    d('#a9a25a', x + 12, y + 14, 8, 4)
    d('#a9a25a', x + 8, y + 18, 16, 2)
    d('#fff3bb', x + 21, y + 11, 2, 2)
  },
  moon({ d }, x, y) {
    d('#140f22', x + 6, y + 6, 20, 20)
    d('#5b6370', x + 7, y + 9, 18, 14)
    d('#5b6370', x + 9, y + 7, 14, 18)
    d('#8d96a0', x + 9, y + 8, 9, 11)
    d('#c2c9c4', x + 10, y + 9, 4, 3)
    d('#474e5e', x + 17, y + 14, 4, 4)
    d('#474e5e', x + 12, y + 19, 3, 2)
  },
  spring({ d }, x, y) {
    for (let j = 0; j < 6; j++) {
      d('#140f22', x + 6 + (j % 2), y + 4 + j * 4, 20, 4)
      d('#4f5a72', x + 7 + (j % 2), y + 5 + j * 4, 18, 2)
      d('#8da0c0', x + 9 + (j % 2) * 6, y + 5 + j * 4, 6, 1)
    }
  },
}

/** Paints what lies in the rock, once for each block that has something. */
export function buried(b, s, k, { page }) {
  if (page !== 'now' || !(s.flags & k.solid)) return
  const [u, v] = [s.x - 8 - corner[0], s.y - corner[1]]
  if (u % block || v % block) return
  for (let r = -1; r < 3; r++) for (let c = -1; c < 3; c++) if (s.open(c, r)) return
  const [col, row] = [u / block, v / block]
  const kind = kindOf(col, row, 1)
  if (kind) drawings[kind.name](b, s.x - 8, s.y)
}
buried.along = 2
buried.across = 2
