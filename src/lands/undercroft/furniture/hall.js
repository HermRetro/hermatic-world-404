import { speck } from '../../kit/paint/raster.js'
import { brass, dim, ink, iron, piece, slab, today, wood } from './piece.js'

// What sticks out of the walls of the hall. Each ledge is a piece of some house, held by the rest of it.

const stone = ['#2a2544', '#423b5f', '#5d5680', '#857a9f', '#fbe6d2']
const tiles = ['#41234b', '#694459', '#8a4a5b', '#b8645f']

/** The top of a piece, where she stands: a slab of stone, as pale as every edge that carries her. */
function top({ d }, y, w, from = 0) {
  d(ink, from, y - 1, w, 11)
  d(stone[2], from + 1, y, w - 2, 9)
  d(stone[3], from + 1, y + 2, w - 2, 2)
  d(stone[4], from + 1, y, w - 2, 2)
  d(stone[1], from + 1, y + 7, w - 2, 2)
}

function pane({ d }, x, y, w, h, lit = false) {
  d(ink, x - 1, y - 1, w + 2, h + 2)
  d(lit ? '#ed965b' : '#1c1934', x, y, w, h)
  if (lit) d('#ffe29c', x + 1, y + 1, w - 2, h >> 1)
  else for (let i = 0; i < Math.min(w, h) - 3; i++) d('#34345c', x + 1 + i, y + h - 3 - i, 2)
  d(ink, x + (w >> 1), y, 1, h)
  d(ink, x, y + Math.round(h * 0.4), w, 1)
}

// Where the street broke off: pipes that belong to nobody any more.
function streetEnd({ d, disk }) {
  for (const { x, y, long, tone } of [
    { x: 16, y: 3, long: 22, tone: iron },
    { x: 0, y: 22, long: 19, tone: brass },
  ]) {
    d(ink, x, y - 1, long + 2, 9)
    d(tone[1], x, y, long, 7)
    d(tone[2], x, y + 1, long, 3)
    d(tone[3], x, y + 1, long, 1)
    disk(ink, x + long, y + 3, 6)
    disk(tone[2], x + long, y + 3, 5)
    disk('#0f0d22', x + long + 1, y + 3, 3)
  }
}

function struts({ line }, w, from, to, slant = 6) {
  for (const edge of [4, w - 5]) {
    const foot = edge + (edge < w / 2 ? slant : -slant)
    line(ink, foot, to, edge, from, 4)
    line(iron[3], foot, to, edge, from, 1)
  }
}

function balcony(b, w) {
  const { d } = b
  // Behind the railing the door to a room that is not there any more. Its lamp is on.
  slab(b, 18, 8, 28, 40, dim)
  pane(b, 21, 11, 22, 36, true)
  const y = 48
  for (let u = 3; u < w - 2; u += 6) {
    d(ink, u - 1, y - 21, 3, 22)
    d(iron[1], u, y - 20, 1, 20)
  }
  d(ink, 0, y - 23, w, 4)
  d(iron[2], 1, y - 22, w - 2, 2)
  top(b, y, w)
  struts(b, w, y + 10, y + 26)
  // Geraniums, watered by somebody.
  d(ink, 16, y + 7, 34, 9)
  d(tiles[2], 17, y + 8, 32, 7)
  d(tiles[3], 17, y + 8, 32, 1)
  for (let n = 0; n < 17; n++) {
    const u = 16 + n * 2
    d('#41607a', u, y + 5 - Math.round(speck(n, 1, 5) * 4), 2, 4)
    d('#3b5664', u, y + 12, 1, Math.round(speck(n, 2, 5) * 9))
    if (n % 3 === 0) d('#ff8a7a', u, y + 3 - Math.round(speck(n, 1, 5) * 4), 2, 2)
  }
}

function bay(b, w) {
  const { d } = b
  struts(b, w, 49, 72)
  top(b, 0, w)
  for (let v = 10; v < 50; v++) {
    d(ink, 2, v, w - 4, 1)
    d(v < 14 || v > 44 ? stone[2] : stone[1], 3, v, w - 6, 1)
  }
  pane(b, 7, 15, 12, 28, true)
  pane(b, 24, 15, 16, 28, true)
  pane(b, 45, 15, 12, 28)
  // The curtain that somebody has just let go of.
  for (let v = 0; v < 28; v++) d('#694459', 24, 15 + v, 6 - (v >> 3), 1)
  d(stone[3], 3, 45, w - 6, 1)
  for (let v = 0; v < 20; v++) {
    const half = Math.round((w / 2 - 4) * (1 - (v / 20) ** 1.6))
    d(ink, w / 2 - half - 1, 50 + v, 2 * half + 2, 1)
    d(v % 7 === 0 ? stone[3] : stone[1], w / 2 - half, 50 + v, 2 * half, 1)
  }
}

// A gable with its point down: this one fell on its roof.
function gable(b, w, h) {
  const { d } = b
  struts(b, w, 10, h - 8, 16)
  for (let v = 10; v < h; v++) {
    const half = Math.round(w / 2 - ((v - 10) / (h - 10)) * (w / 2 - 2))
    d(ink, w / 2 - half - 2, v, 2 * half + 4, 1)
    const row = Math.floor(v / 7)
    d(tiles[1], w / 2 - half, v, 2 * half, 1)
    if (v % 7 === 0) d(tiles[0], w / 2 - half, v, 2 * half, 1)
    else
      for (let u = (row % 2) * 5; u < w; u += 10) if (Math.abs(u - w / 2) < half) d(tiles[0], u, v, 1, 1)
    d(tiles[3], w / 2 - half - 1, v, 2, 1)
  }
  top(b, 0, w)
  b.disk(ink, w / 2, 24, 9)
  b.disk('#ed965b', w / 2, 24, 7)
  b.disk('#ffe29c', w / 2 - 1, 25, 4)
  d(ink, w / 2, 16, 1, 16)
  d(ink, w / 2 - 8, 24, 16, 1)
}

function wardrobe(b, w, h) {
  const { d, line } = b
  // Two beams of the house it stood in still hold it.
  for (const u of [12, w - 14]) {
    d(ink, u - 1, h - 16, 6, 16)
    line(ink, u + 2, h - 1, w / 2 + (u < w / 2 ? -30 : 28), h - 16, 4)
    line(wood[2], u + 2, h - 2, w / 2 + (u < w / 2 ? -29 : 29), h - 16, 2)
  }
  slab(b, 3, 6, w - 6, h - 22, wood)
  for (const u of [7, w / 2 + 2]) {
    slab(b, u, 12, w / 2 - 9, h - 34, ['', wood[1], wood[1], wood[2]])
    d(wood[4], u === 7 ? w / 2 - 6 : w / 2 + 4, 26, 2, 5)
  }
  d(ink, w / 2, 8, 1, h - 26)
  // A sleeve looks out.
  d('#5f7478', w / 2 - 1, h - 27, 4, 14)
  d('#7f9a98', w / 2 - 1, h - 27, 1, 14)
  d(ink, 0, -1, w, 1)
  d(ink, 0, 0, w, 7)
  d(wood[3], 1, 0, w - 2, 5)
  d('#ffdcae', 1, 0, w - 2, 2)
}

function doorstep(b, w) {
  const { d } = b
  const y = 58
  struts(b, w, y + 10, y + 28)
  slab(b, 15, 4, 34, y - 4, [...stone.slice(0, 2), stone[1], stone[2]])
  slab(b, 20, 10, 24, y - 10, dim)
  for (const v of [15, 35]) slab(b, 24, v, 16, 15, ['', dim[1], dim[1], dim[3]])
  d(brass[3], 40, 34, 2, 3)
  d(brass[4], 30, 24, 4, 1)
  top(b, y, w)
  for (const [n, half] of [28, 20, 11].entries())
    slab(b, w / 2 - half, y + 11 + n * 6, 2 * half, 5, stone)
}

function awning(b, w) {
  const { d } = b
  struts(b, w, 18, 43)
  d(ink, 0, 0, w, 7)
  d(wood[2], 1, 0, w - 2, 5)
  d('#ffdcae', 1, 0, w - 2, 2)
  for (let v = 0; v < 17; v++) {
    const out = Math.round(v * 0.5)
    for (let u = -out; u < w - 18 + out; u++) {
      const stripe = Math.floor((((u + out) / (w - 18 + 2 * out)) * 6) % 2)
      if (v > 13 && Math.abs((((u + out) * 6) / (w - 18 + 2 * out)) % 1) - 0.5 > 0.3) continue
      d(stripe ? '#a9a0bd' : tiles[2], 9 + u, 6 + v, 1, 1)
    }
  }
  slab(b, 10, 24, w - 20, 22, dim)
  pane(b, 13, 27, w - 26, 16)
}

const bricks = ['#2b1d3a', '#4a2f48', '#694459', '#8a5a62']
// A chimney with nothing under it, on two bent stays.
function chimney({ d, line }, w, h) {
  const tall = 64
  for (const [u, U] of [
    [16, 34],
    [w - 17, w - 5],
  ]) {
    line(ink, u, tall - 2, U, h - 1, 5)
    line(iron[3], u + 1, tall - 2, U, h - 2, 1)
  }
  for (let u = 0; u < w; u++) {
    const crown = u < 4 || u > w - 5
    const end = crown ? 13 : tall + Math.round(5 * speck(Math.floor((u + 2) / 10), 3, 9))
    for (let v = 0; v < end; v++) {
      const row = v >> 2
      const joint = v % 4 === 3 || (u + (row % 2) * 5) % 10 === 0
      const which = 1 + Math.floor(speck(Math.floor((u + (row % 2) * 5) / 10), row, 2) * 2.4)
      d(bricks[joint || v === 13 ? 0 : which], u, v)
    }
  }
  d(stone[3], 0, 0, w, 5)
  d(stone[4], 0, 0, w, 2)
  d(ink, 0, 5, w, 1)
  d(ink, 4, 13, w - 8, 2)
}

export const hall = [
  piece(42, 45, 44, 64, streetEnd, today),
  piece(56, 59, 41, 80, chimney, { ...today, out: 4 }),
  piece(72, 75, 43, 80, balcony, today),
  piece(67, 70, 49, 76, bay, { ...today, dy: -4 }),
  piece(62, 65, 51, 64, gable, today),
  piece(56, 59, 54, 64, wardrobe, today),
  piece(49, 52, 54, 90, doorstep, today),
  piece(45, 47, 52, 48, awning, today),
]
