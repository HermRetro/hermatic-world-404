import { cream, ink, peach, red, rose } from '../../../brush.js'
import { brass, cable, dark, flue, foundation, glow, panes, rim, timber } from './details.js'
import { sea, shimmer } from './inlet.js'

const R = Math.round

export function port(b, f) {
  const { d, rnd, line } = b
  for (let row = 0; row < 2; row++) {
    const wall = row ? (f.night ? '#252d52' : '#584866') : f.night ? '#404870' : '#925c73'
    const roof = row ? (f.night ? '#19223e' : '#443b5a') : f.night ? '#363a63' : '#7d5068'
    for (let x = -17; x < f.W; x += 15 + Math.floor(rnd() * 21)) {
      const w = 12 + Math.floor(rnd() * 11)
      const top = 152 + row * 29 + Math.sin(x * 0.022) * 14 + Math.sin(x * 0.043) * 9 - rnd() * 20
      d(wall, x - w, top, w * 2, 96)
      for (let j = 0; j < w; j++) d(roof, x - j, top - w + j, 2 * j + 1)
      d(roof, x + 4, top - w, 3, w)
      for (let j = 0; j < 4; j++)
        for (let i = -w + 3; i < w - 3; i += 6)
          d(rnd() < (f.night ? 0.32 : 0.06) ? '#e2a780' : roof, i + x, top + 4 + j * 8, 2, 4)
    }
  }
  sea(b, f, 192)
  for (const x of [27, 58, 190, 289, 300, 450, 472, 511, 664, 795, 804, 974, 1172, 1264, 1368]) {
    const h = 24 + rnd() * 61
    d(dark, x, 205 - h, 2, h)
    line(dark, x, 205 - h, x + 21, 206)
    line(dark, x, 209 - h, x - 23, 204)
    d(dark, x - 16, 222 - h, 33, 2)
    d(red, x + 2, 208 - h, 9, 4)
    d(peach, x + 2, 208 - h, 7)
    for (let j = 0; j < 6; j++) d('#352c4659', x - rnd() * 4, 209 + j * 3, 3 + rnd() * 7)
  }
  d(dark, 0, 204, f.W, 3)
  for (let x = 0; x < f.W; x += 13) d(dark, x, 204, 3, 7 + rnd() * 5)
}

const rowhouses = [
  // Axis, width, wall height, roof pitch, paint.
  [47, 83, 69, 34, 0],
  [132, 72, 51, 26, 1],
  [212, 85, 88, 39, 2],
  [468, 99, 57, 29, 1],
  [554, 75, 87, 42, 0],
  [643, 93, 71, 27, 2],
  [880, 101, 68, 32, 2],
  [975, 71, 46, 37, 1],
  [1260, 86, 50, 32, 0],
  [1356, 98, 82, 34, 1],
  [1432, 53, 55, 29, 2],
]
const paints = [
  ['#6c334f', '#9f4754', '#d5775d', '#432f4a'],
  ['#2e415d', '#3f626e', '#709797', '#b55a57'],
  ['#754650', '#a75b51', '#d69064', '#30495b'],
]

// Facades sit above the high side of the quay. The same datum anchors
// the live chimney plume to the roof when the camera scrolls.
function sill(f, x, w) {
  const half = Math.floor(w / 2) + 2
  return R(Math.min(f.ground(x - half), f.ground(x), f.ground(x + half))) - 6
}

function stonework({ d }, f, left, w, y, door) {
  // Stepped courses of salt-stained stone, buried by the foreground bank.
  const right = left + w
  let base = y
  for (let u = left; u < right; u++) base = Math.max(base, R(f.ground(u)))
  d(ink, left, y, w, base - y + 1)
  for (let j = 0; y + j * 6 < base; j++) {
    const top = y + j * 6
    for (let i = left + 1; i < right - 2;) {
      const width = Math.min(right - i - 1, 10 + ((i * 3 + j * 7) % 9))
      d((i + j) % 3 ? '#51445b' : '#423b57', i, top, width - 1, 5)
      d('#856777', i, top, width - 2)
      d('#695469', i, top, 1, 4)
      i += width
    }
  }
  for (let j = 0; y + j * 4 < base; j++) {
    const half = 12 + j
    const top = y + j * 4
    d(ink, door - half, top, half * 2 + 1, 4)
    d('#715166', door - half + 1, top, half * 2 - 1, 3)
    d('#cf876a', door - half + 1, top, half * 2 - 2)
    d(peach, door - half + 2, top, 5)
  }
}

function house(b, f, x, w, h, rise, dye) {
  const { d, line, rnd } = b
  const [shade, wall, edge, roof] = paints[dye]
  const ground = sill(f, x, w),
    left = x - Math.floor(w / 2),
    top = ground - h
  const dx = x + (dye === 1 ? -1 : 1) * Math.floor(w / 4)
  stonework(b, f, left - 2, w + 4, ground + 2, dx)
  d(ink, left - 2, top, w + 4, h + 2)
  d(wall, left, top, w, h - 1)
  for (let i = 0; i < w; i += 6) {
    d(shade, left + i, top, 1, h)
    d(edge, left + i + 1, top, 1, h)
    for (let j = 0; j < 5; j++)
      d(shade, left + i + 2 + rnd() * 3, top + 3 + rnd() * (h - 9), 1, 2 + rnd() * 4)
  }
  for (let i = 0; i < 3; i++) {
    const bx = left + (i * (w - 4)) / 2
    d(timber, bx, top, 4, h)
    d(rose, bx, top, 1, h)
  }
  // Boarded side door with an iron latch and two narrow shutters.
  d(ink, dx - 11, ground - 37, 23, 38)
  d(timber, dx - 9, ground - 35, 19, 34)
  for (let j = -8; j < 9; j += 4) d(shade, dx + j, ground - 33, 3, 32)
  d(brass, dx + 5, ground - 16, 2, 2)
  panes(b, 2 * x - dx - 8, ground - 31, 16, 16, f.night || dye === 2)
  if (h > 62) {
    for (const side of [-1, 1])
      panes(b, x + (side * w) / 4 - 7, ground - 60, 14, 15, f.night || dye === 0)
    d(ink, left - 3, ground - 40, w + 6, 4)
    d(edge, left - 3, ground - 40, w + 6)
  }
  const chimney = x + Math.round(w * 0.28)
  d(ink, chimney - 5, top - rise, 11, rise)
  d(timber, chimney - 3, top - rise, 7, rise)
  d(rose, chimney - 3, top - rise, 2, rise)
  d(ink, chimney - 7, top - rise - 3, 15, 5)
  d(peach, chimney - 6, top - rise - 2, 13)
  for (let j = 0; j < rise; j++) {
    const half = Math.round(((w / 2 + 7) * j) / rise)
    d(ink, x - half - 2, top - rise + j, 2 * half + 5, 6)
    d(j % 5 ? roof : shade, x - half, top - rise + j, half * 2 + 1)
    d(shade, x - half * 0.65, top - rise + j, half * 1.3)
    d(peach, x - half - 1, top - rise + j, 2)
    d(edge, x + half - 1, top - rise + j, 2)
  }
  for (const side of [-1, 1]) line(ink, x, top - rise + 10, x + side * (w / 2 - 12), top, 2)
  panes(b, x - 5, top - 12, 10, 10, f.night)
  d(ink, left - 6, top, w + 12, 5)
  d(edge, left - 5, top, w + 10)
  d(ink, left - 4, ground - 2, w + 8, 5)
  d(rose, left - 4, ground - 2, w + 8)
  if (f.season === 'winter')
    for (const side of [-1, 1]) line('#ced7e9', x, top - rise - 1, x + side * (w / 2 + 6), top - 1, 2)
}

function fishMarket(b, f) {
  const { d, line, disk } = b
  const x = 1120,
    y = f.ground(x),
    lit = f.restored
  // A square timber guildhall with a copper bell cupola and a fish weather vane.
  for (let i = -3; i <= 3; i++) {
    b.post(x + i * 23, y + 20, 97)
    if (i < 3) line(timber, x + i * 23, y - 55, x + i * 23 + 23, y - 75, 4)
  }
  d(ink, x - 76, y - 105, 153, 45)
  d('#854353', x - 73, y - 102, 147, 38)
  for (let i = -2; i <= 2; i++) panes(b, x + 29 * i - 7, y - 95, 14, 22, lit)
  for (let i = 0; i < 23; i++) {
    const half = 48 + i * 1.7
    d(ink, x - half, y - 126 + i, half * 2, 6)
    d(i % 4 ? '#336370' : '#254253', x - half + 1, y - 126 + i, half * 2 - 2)
    d('#76a999', x - half + 1, y - 126 + i, 3)
  }
  rim(b, x, y - 104, 86)
  for (const a of [-16, -10, 9, 15]) b.post(x + a, y - 124, 29)
  d(ink, x - 20, y - 158, 41, 7)
  disk('#35717a', x, y - 157, 17, 13)
  for (let j = 0; j < 6; j++) d('#67aa9c', x - 11 + j, y - 165 - j * 0.6, 2, 9)
  rim(b, x, y - 155, 21)
  d(timber, x - 1, y - 186, 3, 17)
  line(brass, x - 15, y - 181, x + 16, y - 181, 2)
  disk(peach, x + 1, y - 181, 9, 4)
  for (let i = 0; i < 5; i++) d(peach, x - 10 + i, y - 185 + i, 1, 10 - 2 * i)
  d(timber, x + 6, y - 182, 2, 2)
  d(timber, x - 1, y - 152, 3, 7)
  if (lit) {
    for (let j = 0; j < 14; j++) {
      const w = R(4 + (j / 14) ** 3 * 6)
      d(ink, x - w - 1, y - 147 + j, 2 * w + 3)
      d(brass, x - w, y - 147 + j, w * 2)
      d(cream, x - w + 1, y - 147 + j, 2)
    }
    disk(peach, x, y - 132, 3)
    glow(b, x, y - 140, 30)
  }
  for (let j = 0; j < 18; j++) {
    const w = 75 + j * 0.5
    d(ink, x - w, y - 66 + j, w * 2 + 1, 4)
    for (let i = -6; i <= 6; i++) d(i % 2 ? '#bd5353' : '#f4b879', x + i * 12 - 6, y - 66 + j, 12)
  }
  for (let i = -6; i <= 6; i++) disk(i % 2 ? '#91384b' : '#c48665', x + i * 12, y - 48, 6, 4)
  for (const side of [-1, 1]) {
    const bx = x + side * 47
    foundation(b, f.ground, bx, 21, y - 1)
    d(ink, bx - 21, y - 19, 43, 20)
    d(timber, bx - 19, y - 18, 39, 16)
    d(brass, bx - 21, y - 19, 43, 2)
    for (let j = 0; j < 4; j++) {
      const u = bx - 14 + j * 9
      d(rose, u - 1, y - 15, 2, 11)
      if (lit) {
        disk('#558790', u, y - 22, 5, 3)
        d('#aee4d4', u - 2, y - 24, 5)
        d(ink, u + 3, y - 22)
      }
    }
  }
}
export function village(b, f) {
  const eaves = new Map([[1120, f.ground(1120) - 66]])
  for (const [x, w, h, rise, dye] of rowhouses) {
    house(b, f, x, w, h, rise, dye)
    eaves.set(x, sill(f, x, w) - h + 2)
  }
  fishMarket(b, f)
  for (const [start, end] of [
    [212, 468],
    [643, 880],
    [975, 1120],
    [1120, 1260],
  ]) {
    cable(b, start, eaves.get(start), end, eaves.get(end), 21, true)
  }
  // Nets hung from the landing dry over the water.
  for (const x of [292, 763]) {
    const h = f.ground(x) - 43
    b.post(x, h + 56, 65)
    const end = f.ground(x + 73) + 3
    b.post(x + 73, end, end - h + 9)
    for (let i = 0; i <= 68; i += 6) {
      const y = h + 6 * Math.sin(i / 22)
      for (let j = 0; j < 4; j++) {
        b.line('#a6857b', x + i, y + j * 6, x + i + 6, y + j * 6 + 6)
        b.line('#7b7076', x + i, y + j * 6 + 6, x + i + 6, y + j * 6)
      }
    }
    cable(b, x, h, x + 73, h, 6)
    for (let j = 0; j < 6; j++)
      b.disk(j % 2 ? peach : red, x + j * 12 + 7, h + 3 + 5 * Math.sin(j / 1.75), 2)
  }
}

export function harborLights(b, f) {
  const { t, ox, W } = f
  for (const [x, w, h, rise, dye] of rowhouses) {
    const dx = x - ox + Math.round(w * 0.28)
    if (dx < -64 || dx > W + 10 || dye === 2) continue
    flue(b, dx, sill(f, x, w) - h - rise - 4, t, f.night, x)
  }
  shimmer(b, f, 262, 409, 207)
  shimmer(b, f, 700, 815, 207)
  if (f.restored && 1120 - ox >= -25 && 1120 - ox < W + 25) {
    const y = f.ground(1120) - 140
    for (let i = 0; i < 5; i++) {
      const a = t * 0.85 + i * Math.PI * 0.4
      b.d(cream, 1120 - ox + Math.sin(a) * 21, y + Math.cos(a) * 6, 2, 2)
    }
  }
}
