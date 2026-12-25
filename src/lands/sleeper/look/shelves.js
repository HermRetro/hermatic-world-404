import { shoe } from '../../../art/joinery.js'
import { ink } from '../../../art/brush.js'
import { colAt, rowAt } from './places.js'

// Boards by where they are: racks of net and brass, galleries, boughs of an apple tree, iron steps. What
// carries the ones outside is drawn with the thing they belong to.
const same = (s, k, n) => s.is(n, 0, k.ledge) && s.open(n, 0)

function count(s, k, way, most = 14) {
  let n = 0
  while (n < most && same(s, k, way * (n + 1))) n++
  return n
}

function rack(b, s, k, tones) {
  const { x, y } = s
  const l = x - 8
  const [light, face, dark] = tones
  b.d(ink, l, y - 1, 16, 8)
  b.d(dark, l, y, 16, 6)
  b.d(face, l, y, 16, 4)
  b.d(light, l, y, 16, 1)
  b.d(ink, l + 3 + Math.round(s.chance() * 9), y + 2, 1, 4)
  const west = count(s, k, -1)
  // Brackets of brass on the wall behind, one in four squares.
  if ((west % 4 === 1 || (!same(s, k, 1) && west < 2)) && !s.is(0, 1, k.air)) {
    b.d(ink, x - 2, y + 6, 4, 15)
    b.d('#d4825f', x - 1, y + 6, 2, 14)
    for (let n = 0; n < 9; n++) b.d(n % 2 ? '#d4825f' : ink, x + 1 + (n >> 1), y + 15 - n, 2, 1)
  }
  for (const side of [-1, 1])
    if (!same(s, k, side) && s.open(side, 0)) {
      b.d(ink, x + side * 8 - (side > 0 ? 1 : 0), y - 1, 1, 8)
      shoe(b.d, x, y, side, light)
    }
}

function bough(b, s, k) {
  const { x, y } = s
  const l = x - 8
  // The trunk stands at its left end.
  const west = count(s, k, -1)
  for (let u = 0; u < 16; u++) {
    const far = west * 16 + u
    const thick = Math.max(4, 11 - Math.round(far / 9))
    b.d(ink, l + u, y - 1, 1, thick + 2)
    b.d('#5c344a', l + u, y, 1, thick)
    b.d('#a85c50', l + u, y, 1, 3)
    b.d('#ffcc87', l + u, y, 1, 1)
  }
  for (let n = 0; n < 5; n++) {
    const [u, v] = [Math.round(s.chance() * 18) - 9, Math.round(s.chance() * 12) - 2]
    b.disk('#1f4648', x + u, y + 9 + v, 5, 3)
    b.d('#6fa08a', x + u - 3, y + 7 + v, 5, 1)
  }
  if (s.chance() < 0.4) {
    b.disk(ink, x + 2, y + 17, 4)
    b.disk('#c75b55', x + 2, y + 17, 3)
    b.d('#ffcc87', x + 1, y + 15, 2, 1)
  }
}

function iron(b, s, k) {
  const { x, y } = s
  const l = x - 8
  b.d(ink, l, y - 1, 16, 7)
  b.d('#4d5a86', l, y, 16, 4)
  b.d('#a9b4c4', l, y, 16, 1)
  for (let u = 2; u < 16; u += 5) b.d(ink, l + u, y + 2, 2, 2)
  for (const side of [-1, 1]) if (!same(s, k, side) && s.open(side, 0)) shoe(b.d, x, y, side, '#cadbe1')
}

// Two hampers with straps, one on the other: the way up to the racks.
function hampers(b, s, k) {
  if (same(s, k, -1)) return
  const [l, y] = [s.x - 8, s.y]
  for (const { v, h, tones } of [
    { v: 0, h: 23, tones: ['#e0b070', '#a5743c', '#7c5040'] },
    { v: 23, h: 25, tones: ['#d08a70', '#8a5048', '#66344a'] },
  ]) {
    b.d(ink, l, y + v - 1, 32, h + 1)
    b.d(tones[1], l + 1, y + v, 30, h - 1)
    b.d(tones[0], l + 1, y + v, 30, 2)
    for (let n = 0; n < 60; n++) {
      const [u, w] = [(n * 6) % 30, 4 + 4 * Math.floor(n / 5)]
      if (w < h - 2) b.d(tones[2], l + 1 + ((u + (w % 8 ? 3 : 0)) % 30), y + v + w, 3, 2)
    }
    for (const u of [6, 23]) b.d(ink, l + u, y + v, 3, h)
    for (const u of [6, 23]) b.d('#ffcc87', l + u, y + v + 7, 3, 3)
  }
}

export function shelves(b, s, k) {
  if (s.is(0, 0, k.climb)) return mast(b, s, k)
  if (!s.is(0, 0, k.ledge)) return
  const [col, row] = [colAt(s.x), rowAt(s.y + 1)]
  if (col >= 159 && col <= 169 && row < 34) return bough(b, s, k)
  if (row > 34 || col > 380 || col < 9) return iron(b, s, k)
  if (row === 31 && col > 42 && col < 78) return hampers(b, s, k)
  const gallery = row === 28 || row === 27 || row === 26
  rack(
    b,
    s,
    k,
    col > 80 && col < 118
      ? ['#f0f6ee', '#7fb6c6', '#2f7f97']
      : gallery
        ? ['#ffcc87', '#7c4650', '#4b2a3d']
        : ['#ffcc87', '#a85c50', '#5c344a'],
  )
}
shelves.along = 2
shelves.across = 15

// The pole of the letterbox, with rungs to climb by.
function mast(b, s, k) {
  const { x, y } = s
  b.d(ink, x - 4, y, 8, 16)
  b.d('#7c4650', x - 3, y, 6, 16)
  b.d('#d4825f', x - 3, y, 2, 16)
  b.d(ink, x - 9, y + 5, 18, 4)
  b.d('#ffcc87', x - 8, y + 6, 16, 1)
  if (!s.is(0, -1, k.climb)) b.d(ink, x - 5, y - 5, 10, 6)
}
