import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { done } from '../../kit/parts/finds/done.js'
import { links } from '../parts/hoist.js'
import { seated } from '../parts/seat.js'
import { size } from '../../kit/tiles.js'
import { lone, twice } from './pair.js'

// The small places somebody has made for himself: two chairs in a room behind the wood, a shelf of shells in the
// cave over the swing, a cabin and a chair in the sand.
const plum = ['#24152f', '#41234b', '#5f3258', '#8f4d63']
const wood = ['#5c344a', '#a85c50', '#ed965b', '#ffcc87']
const shades = ['#a0e3c8', '#fff3bb', '#ffb29a']

export const chair = {
  wide: 18,
  tall: 26,
  paint(p) {
    for (const x of [2, 13]) {
      p(ink, x - 1, 0, 4, 12)
      p(wood[1], x, 0, 2, 12)
    }
    p(ink, 1, 10, 17, 5)
    p(wood[1], 2, 11, 15, 3)
    p(wood[3], 2, 14, 15, 1)
    p(ink, 1, 14, 4, 12)
    p(wood[2], 2, 14, 2, 11)
    // A cushion, a little worn on the side that is sat on.
    p('#4a9392', 5, 14, 11, 2)
    p('#a0e3c8', 6, 16, 9, 1)
  },
}

const steel = ['#171a34', '#565079', '#ed965b']
const apart = 11
const between = {
  layer: -4,
  start: (it, w) => (it.parted = w.kept(it) ? 1 : 0),
  // Whoever sits on the upper chair as well sees that it has been two lamps, back to back, one for each.
  step(it, w, dt) {
    if (it.parted === 1 || !seated(w.hero, 'chair-above')) return
    it.parted = w.reduced ? 1 : Math.min(1, it.parted + dt * 0.7)
    if (it.parted === 1) done(w, it)
  },
  paint(it, b) {
    const [x, top, y] = [Math.round(it.x), Math.round(it.y - it.h), Math.round(it.y - it.h / 2)]
    links(b, x, top, Math.round(it.y), steel)
    if (it.parted) {
      const far = Math.round(apart * it.parted)
      for (const s of [-1, 1]) {
        b.d(ink, x - 5, y + s * far - 6, 11, 13)
        b.d(wood[1], x - 4, y + s * (far + 4) - 1, 9, 3)
        b.d('#ffcc87', x - 3, y + s * (far - 1) - 3, 7, 7)
        b.d('#fff3bb', x - 1, y + s * (far - 1) - 2, 3, 4)
        emit(b.ctx, x, y + s * far, 76, 0xffcc87, 0.9)
      }
      return
    }
    // Both its ends are the upper one.
    b.d(ink, x - 6, y - 9, 13, 19)
    b.d(wood[1], x - 5, y - 9, 11, 3)
    b.d(wood[1], x - 5, y + 7, 11, 3)
    b.d('#ed965b', x - 4, y - 6, 9, 13)
    b.d('#ffcc87', x - 3, y - 4, 7, 9)
    b.d('#fff3bb', x - 1, y - 2, 3, 5)
    emit(b.ctx, x, y, 84, 0xffcc87, 0.9)
  },
}
/** A lamp in the middle of a chain that is made fast above and below. */
const middleLamp = ({ land, col, floor, face, ...more }) => ({
  kind: between,
  x: land.at[0] + (col + 0.5) * size,
  y: land.at[1] + floor * size,
  w: 14,
  h: (floor - face - 1) * size,
  ...more,
})

/** The quiet room. Nothing else goes in here. */
export const twoChairs = (land) => [
  twice({ id: 'chairs', land, col: 69, floor: 5, face: 0, ...chair }),
  middleLamp({ id: 'chairs-lamp', land, col: 67, floor: 5, face: 0 }),
]

function shell(p, x, y, r, tone) {
  for (let n = 0; n < r; n++) {
    const half = Math.round(Math.sqrt(r * r - n * n))
    p(plum[0], x - half - 1, y + n, 2 * half + 3, 1)
    p(shades[tone], x - half, y + n, 2 * half + 1, 1)
  }
  for (let u = -r + 2; u < r; u += 3) p(plum[3], x + u, y, 1, Math.max(1, r - Math.abs(u) - 1))
}
/** Shells of every size on two boards. */
export const shells = {
  wide: 72,
  tall: 44,
  paint(p) {
    for (const [y, from, long] of [
      [12, 0, 72],
      [31, 14, 50],
    ]) {
      p(ink, from, y - 1, long, 5)
      p(wood[1], from, y, long, 3)
      p(wood[2], from, y + 3, long, 1)
      for (const x of [from + 5, from + long - 9]) p(wood[0], x, y - 6, 3, 6)
    }
    shell(p, 11, 16, 9, 2)
    shell(p, 27, 16, 5, 1)
    shell(p, 41, 16, 7, 0)
    shell(p, 56, 16, 4, 2)
    shell(p, 65, 16, 3, 1)
    shell(p, 24, 35, 5, 0)
    shell(p, 37, 35, 8, 1)
    shell(p, 53, 35, 4, 2)
  },
}

/** Striped, narrow and shut. */
export const cabin = {
  wide: 46,
  tall: 66,
  paint(p) {
    p(ink, 3, 0, 40, 50)
    for (let x = 4; x < 42; x += 6) {
      p('#dfe8c4', x, 0, 3, 48)
      p('#b34a5f', x + 3, 0, 3, 48)
    }
    p('#8f4d63', 36, 0, 6, 48)
    p(wood[0], 1, 0, 44, 3)
    p(wood[2], 1, 3, 44, 1)
    for (let j = 0; j < 16; j++) {
      p(ink, 1 + j * 1.35, 48 + j, 44 - j * 2.7, 1)
      p(j % 4 < 2 ? '#24506a' : '#4a9392', 2 + j * 1.35, 48 + j, 42 - j * 2.7, 1)
    }
    p('#a0e3c8', 0, 47, 46, 1)
    p(ink, 13, 3, 20, 37)
    p('#4a9392', 14, 4, 18, 35)
    p('#8cc7b0', 14, 4, 2, 35)
    // A heart cut in the door, for the air.
    p(ink, 20, 30, 6, 3)
    p(ink, 21, 28, 4, 2)
    p(ink, 22, 27, 2, 1)
    p(wood[3], 28, 19, 2, 3)
  },
}

/** Cloth on two crossed frames. */
export const deckchair = {
  wide: 38,
  tall: 32,
  paint(p) {
    const bar = (tone, x, y, X, Y, w = 2) => {
      const long = Math.max(Math.abs(X - x), Math.abs(Y - y))
      for (let n = 0; n <= long; n++)
        p(tone, Math.round(x + ((X - x) * n) / long), Math.round(y + ((Y - y) * n) / long), w, 2)
    }
    bar(ink, 3, 29, 33, 0, 4)
    bar(wood[2], 4, 29, 34, 1)
    bar(ink, 7, 0, 29, 15, 4)
    bar(wood[1], 8, 0, 30, 15)
    // The cloth hangs from one bar to the other and has kept the shape of somebody.
    for (let n = 0; n <= 40; n++) {
      const k = n / 40
      const x = Math.round(3 * (1 - k) ** 2 + 2 * 14 * k * (1 - k) + 31 * k * k)
      const y = Math.round(29 * (1 - k) ** 2 + 2 * 3 * k * (1 - k) + 15 * k * k)
      p(Math.floor(n / 6) % 2 ? '#e0706a' : '#fff3bb', x, y, 2, 3)
      p('#8f4d63', x, y - 1, 2, 1)
    }
  },
}

export const cave = (land) => lone({ id: 'shells', land, col: 11, row: 24, ...shells })
export const sands = (land) => [
  lone({ id: 'cabin', land, col: 155.5, row: 47, ...cabin }),
  lone({ id: 'deckchair', land, col: 152, row: 47, ...deckchair }),
]
