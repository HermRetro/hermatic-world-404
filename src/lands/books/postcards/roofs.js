import { cream, peach } from '../../../art/brush.js'
import { speck } from '../../kit/paint/raster.js'
import { ash } from '../../kit/parts/folk/ash.js'
import { hob } from '../../kit/parts/folk/beekeeper.js'
import { pattern } from '../../kit/parts/folk/figure.js'
import { gauge, vane } from '../../kit/parts/folk/vane-and-gauge.js'
import { chimney, night, roof, tiles } from './house.js'
import { indoors, person } from './people.js'

// The upper row: a bough and bees, a hat among the chimneys, two weather towers and the line between them.
const R = Math.round
const S = Math.sin

const beams = '#5a3d5e'
const post = '#7b4f66'

/** A weather tower with its shutters open. What leans out of it has to be painted by `who`. */
function tower(p, x, low, who, lit) {
  const { d, line } = p
  for (const side of [-1, 1]) {
    line(night, x + side * 11, 48, x + side * 15, low, 3)
    line(post, x + side * 11, 48, x + side * 15, low, 2)
  }
  for (let y = 54; y < low - 8; y += 18) {
    const w = 12 + R((y - 48) / 22)
    line(beams, x - w, y, x + w, y + 16)
    line(beams, x + w, y, x - w, y + 16)
    d(post, x - w, y, 2 * w, 1)
  }
  d(night, x - 17, 12, 35, 37)
  d('#f39a4e', x - 15, 13, 31, 34)
  d('#ffc870', x - 15, 13, 27, 26)
  d('#ffe7a6', x - 13, 15, 14, 14)
  lit.push([x + 13, 15])
  who()
  // The boards below the opening, and the roof, which has a hat of its own.
  d(night, x - 19, 44, 39, 6)
  d('#8b5a68', x - 18, 45, 37, 3)
  d('#e08a66', x - 18, 45, 37, 1)
  for (let u = -12; u < 18; u += 6) d(night, x + u, 46, 1, 2)
  for (let v = 0; v < 9; v++) {
    const half = 4 + R(v * 2)
    d(night, x - half - 1, 4 + v, 2 * half + 3, 2)
    d(v % 3 === 2 ? '#41325a' : '#5b4470', x - half, 4 + v, 2 * half + 1, 1)
    if (v % 3 === 0) d('#a4617a', x - half, 4 + v, half, 1)
  }
  d(night, x, 0, 1, 4)
}

/** Ada holds up one wet finger. */
const tests = (n, at) => ({
  near: [8, -6, 9, -15],
  far: [-12, 6, -8, 10],
  gaze: 1,
  front(b, skin) {
    const [x, y] = at(9, -15)
    b.d(night, x - 1, y - 7, 4, 7)
    b.d(skin.F, x, y - 6, 2, 6)
    b.d(cream, x, y - 6)
  },
})
/** Bram reads what has gathered in his glass. */
const reads = (n, at) => ({
  near: [5, 4, 9, 2],
  gaze: 0,
  front(b) {
    const [x, y] = at(9, -2)
    b.d(night, x, y - 14, 7, 18)
    b.d('#30546a', x + 1, y - 13, 5, 16)
    b.d('#4a9392', x + 1, y - 4, 5, 7)
    b.d('#99e3ca', x + 1, y - 4, 5, 1)
    b.d(cream, x + 1, y - 13, 1, 9)
    for (let i = 0; i < 4; i++) b.d(peach, x + 4, y - 12 + i * 3, 2)
  },
})

export function towers(p, lit) {
  const { d } = p
  tower(
    p,
    238,
    100,
    () => {
      person(p, vane, { x: 234, y: 70, tone: indoors, low: 46 }, { job: tests })
      // Three cups on her beret, for a second opinion.
      d(night, 227, 20, 16, 1)
      for (const [x, tone] of /** @type {[number, string][]} */ ([
        [225, '#e17c50'],
        [233, '#98544e'],
        [241, '#e17c50'],
      ])) {
        d(night, x - 1, 18, 5, 5)
        d(tone, x, 19, 3, 3)
      }
    },
    lit,
  )
  tower(
    p,
    338,
    128,
    () => person(p, gauge, { x: 341, y: 55, way: -1, tone: indoors, low: 46 }, { job: reads }),
    lit,
  )
  // One line, hers as far as the middle and his from there.
  const dip = (x) => 14 + R(20 * (1 - ((x - 288) / 31) ** 2))
  for (let x = 257; x <= 319; x++) d(cream, x, dip(x), 1, x < 264 || x > 312 ? 2 : 1)
  for (const from of [274, 290])
    for (let u = 0; u < 12; u++) {
      const x = from + u
      const y = dip(x) + 1
      const tall = 10 + R(Math.sin(u * 0.6 + from))
      d(night, x, y, 1, tall + 1)
      if (u === 0 || u === 11) continue
      const dot = Math.abs(u - 5.5) < 2
      d(u % 4 === 3 ? '#cf6d34' : '#ef8a3c', x, y, 1, tall)
      if (dot) d(cream, x, y + 3, 1, 4)
    }
}

/** The house behind the gap. One of its chimneys is looking out for the bees. */
export function backHouse(p) {
  const { d } = p
  person(p, hob, { x: 176, y: 77, way: -1, low: 62, rim: -1, warm: '#ffb45c' }, { gaze: 0 })
  chimney(p, 195, 50, 6, 14)
  chimney(p, 204, 54, 5, 12)
  roof(p, [164, 210, 62], [160, 218, 77], tiles.slate)
  // Smoke from the hat.
  for (let i = 0; i < 24; i++) {
    const wide = 2 + i * 0.11
    const x = 175 + 2.6 * S(i * 0.26) + i * 0.3
    d(i < 7 ? '#c98f86' : i < 15 ? '#a5758c' : '#7a5a84', x - wide / 2, 25 - i, wide, 1)
  }
}

/** The bough that comes in from the left, and what falls from it. */
export function bough(p) {
  const { d, disk } = p
  const way = (x) => 9 + R(15 * (x / 118) ** 1.5 + 3 * S(x * 0.075) - 2 * S(x * 0.19))
  const clump = (x, y, r, n) => {
    disk('#1f2440', x, y + 1, r + 1, r * 0.65 + 1)
    // Leaves stand off all round.
    for (let i = 0; i < r * 5; i++) {
      const a = (i / r / 5) * Math.PI * 2
      const far = 0.85 + speck(i, n, 64) * 0.55
      d('#1f2440', x + R(Math.cos(a) * r * far), y + 1 + R(Math.sin(a) * r * 0.65 * far), 3, 2)
    }
    disk('#2c3a4c', x - 1, y, r, r * 0.6)
    for (let i = 0; i < r * 2.4; i++) {
      const u = x - r + R(speck(i, n, 61) * 2 * r)
      const v = y - R(r * 0.6) + R(speck(i, n, 62) * r * 1.3)
      const tone = speck(i, n, 63)
      d(tone > 0.86 ? '#e8b04a' : tone > 0.55 ? '#4a5c56' : '#2c3a4c', u, v, 2, 1)
      if (tone > 0.7) d('#c9835a', u + 1, v + 1)
    }
  }
  for (const [x, dy, r] of [
    [2, -7, 13],
    [24, -7, 10],
    [71, -8, 8],
  ])
    clump(x, way(x) + dy, r, x)
  for (let x = 0; x < 119; x++) {
    const thick = Math.max(1, R(8 - x * 0.062))
    d('#1d1733', x, way(x) - 1, 1, thick + 2)
    d('#3d2a44', x, way(x), 1, thick)
    // The sun is on its far side.
    if (x > 30 && x % 5) d('#d9734f', x, way(x) + thick - 1, 1, 1)
  }
  // Twigs, each with the few leaves it has kept.
  for (const [x, long, side] of [
    [15, 9, 1],
    [31, 6, -1],
    [78, 8, 1],
    [94, 6, -1],
    [107, 6, 1],
    [118, 5, 1],
  ]) {
    const y = way(x) + 2
    for (let i = 0; i < long; i++) d('#1d1733', x + R(i * 0.5) * side, y + i, 1, 1)
    for (const [i, tone] of ['#4a5c56', '#c9835a', '#4a5c56'].entries())
      d(tone, x + R(long * 0.5) * side + (i - 1) * 3, y + long - 2 + (i % 2) * 2, 3, 2)
  }
  clump(44, way(44) - 7, 9, 5)
  clump(97, way(97) - 4, 7, 6)
}

/** Ash has his tea at the window under the roof, and one leaf wants to be in it. */
export function attic(p, lit) {
  const { d } = p
  const [x, y] = [51, 41]
  for (let v = 0; v < 11; v++) {
    const half = 3 + R(v * 1.7)
    d(night, x - half - 1, y - 11 + v, 2 * half + 3, 2)
    d(v % 4 === 3 ? '#823a40' : '#b9523c', x - half, y - 11 + v, 2 * half + 1, 1)
    d('#ffbd7a', x - half, y - 11 + v, 2, 1)
    d('#ffbd7a', x + half - 1, y - 11 + v, 2, 1)
  }
  d(night, x - 17, y, 35, 29)
  d('#f39a4e', x - 15, y, 31, 27)
  d('#ffc870', x - 15, y, 27, 20)
  d('#ffe7a6', x - 13, y + 2, 12, 10)
  lit.push([x + 13, y + 6])
  const cup = (n, at) => ({
    near: [6, 4, 10, -1],
    far: [-10, 7, 1, 6],
    gaze: 0,
    front(b) {
      const [u, v] = at(10, -2)
      b.d(night, u - 1, v - 4, 9, 7)
      b.d(cream, u, v - 3, 6, 5)
      b.d('#c5b6b1', u, v + 1, 6, 1)
      b.d('#a45658', u, v - 3, 6, 1)
    },
  })
  const { behind, ...parts } = ash.parts
  person(p, { parts }, { x: x - 3, y: 79, tone: indoors, low: 67 }, { job: cup, wears: 'hat' })
  d(night, x - 19, 67, 39, 4)
  d('#e98550', x - 18, 68, 37, 1)
  d('#823a40', x - 18, 69, 37, 1)
}

const fallen = pattern(
  0,
  0,
  ['....KKKK..', '..KKCYYYK.', '.KCYYYGYK.', 'KKCYYGYYK.', '.KYGGYYK..', 'KrKYYKK...', 'rK.KK.....'],
  { Y: '#ffd23f', G: '#d9922c' },
)
/** One yellow leaf on its way down. */
export const leaf = (p, x, y) => fallen(p, x, y)

const bee = pattern(0, 0, ['.CC..', 'KYKYK', 'KYKYK'], { K: '#2a1430', Y: '#ffd23f' })
/** From the tip of the bough across the sun to somebody they know. */
export function bees(p) {
  for (let i = 0; i < 8; i++) {
    const u = i / 7
    bee(p, R(119 + 43 * u), R(28 + 14 * u + 7 * S(i * 1.3)))
  }
}
