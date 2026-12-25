import { cream, ink, peach, rose } from '../../../art/brush.js'
import { brass, dark, foundation, glow, rim, timber, shape } from './details.js'
import { fish, headlands, outcrop, sea, shimmer } from './quay.js'

const R = Math.round

export function port(b, f) {
  headlands(b, f, 192, [
    [37, 90, 211, 0],
    [259, 40, 97, 0],
    [530, 37, 108, 0],
    [987, 76, 225, 0],
    [1358, 50, 199, 0],
    [98, 34, 170, 1],
    [445, 18, 74, 1],
    [769, 26, 100, 1],
    [1142, 41, 222, 1],
  ])
  sea(b, f, 192)
}

function fishMarket(b, f) {
  const { d, line, disk } = b
  const x = 1120,
    y = f.ground(x),
    lit = f.restored
  // The guild built the hall out of a ship. Its stern gallery still has
  // the captain's round windows and a carved fish at either end.
  d(dark, 1033, y - 72, 175, 65)
  for (const u of [1033, 1093, 1147, 1207]) {
    b.post(u, f.ground(u) + 3, f.ground(u) + 3 - (y - 78))
    for (const sign of [-1, 1]) line(timber, u, y - 33, u + sign * 16, y - 64, 4)
  }
  shape(b, ink, x, y, [-103, -122, -68, -109, 68, -109, 103, -122, 79, -64, -79, -64])
  for (let j = 0; j < 10; j++) {
    const w = R(79 + j * 1.45)
    d(j % 3 ? '#873c4d' : '#a64f50', x - w, y - 67 - j * 4, 2 * w, 3)
    d(timber, x - w, y - 68 - j * 4, 2 * w)
  }
  for (let i = -2; i <= 2; i++) {
    const u = x + i * 32
    disk(ink, u, y - 86, 14)
    disk(brass, u, y - 86, 12)
    disk(dark, u, y - 86, 10)
    disk(lit ? peach : '#457181', u, y - 86, 9)
    d(timber, u, y - 96, 2, 20)
    d(timber, u - 10, y - 86, 20, 2)
    if (lit) glow(b, u, y - 86, 21)
  }
  for (const sign of [-1, 1]) {
    line(brass, x + sign * 79, y - 68, x + sign * 102, y - 121, 2)
    fish(b, x + sign * 94, y - 112, peach)
  }
  for (let j = 0; j < 22; j++) {
    const w = R(44 + j * 1.85)
    const h = y - 127 + j
    d(ink, x - w - 2, h, 2 * w + 5, 4)
    d(j % 4 ? '#386970' : '#1d394d', x - w, h, 2 * w)
    d('#6bb3a1', x - w, h, 4)
    for (const u of [-38, -27, 27, 38]) d('#649493', x + u * (1 + j / 34), h, 2)
  }
  rim(b, x, y - 106, 89)
  rim(b, x, y - 128, 46)
  for (const a of [-16, -11, 11, 16]) b.post(x + a, y - 124, 29)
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
    for (let i = -6; i <= 6; i++) {
      d(i % 2 ? '#bd5353' : '#f4b879', x + i * 12 - 6, y - 66 + j, 12)
      d(i % 2 ? rose : peach, x + i * 12 - 5, y - 66 + j, 2)
    }
  }
  for (let i = -6; i <= 6; i++) disk(i % 2 ? '#91384b' : '#c48665', x + i * 12, y - 48, 6, 4)
  for (const side of [-1, 1]) {
    const bx = x + side * 58
    foundation(b, f.ground, bx, 21, y - 1)
    d(ink, bx - 21, y - 19, 43, 20)
    d(timber, bx - 19, y - 18, 39, 16)
    d(brass, bx - 21, y - 19, 43, 2)
    for (let j = 0; j < 4; j++) {
      const u = bx - 14 + j * 9
      d(rose, u - 1, y - 15, 2, 11)
      if (lit) {
        d(timber, u, y - 46, 1, 7)
        disk(peach, u, y - 38, 3, 4)
        d(cream, u - 1, y - 40, 2, 4)
      }
    }
  }
}
export function village(b, f) {
  // The old market stands alone on the level shelf above the salt marsh.
  for (const [x, h] of [
    [6, 104],
    [51, 63],
    [170, 88],
    [201, 115],
    [234, 57],
    [509, 64],
    [539, 94],
    [895, 52],
    [1238, 69],
    [1380, 99],
    [1431, 116],
  ]) {
    b.pine(x, f.ground(x), h, '#1b2942', '#44606a')
  }
  for (const [x, w, h] of [
    [16, 48, 35],
    [193, 92, 38],
    [278, 37, 15],
    [526, 54, 31],
    [652, 47, 18],
    [888, 48, 26],
    [1244, 48, 24],
    [1393, 77, 36],
  ]) {
    outcrop(b, f, x, w, h)
  }
  fishMarket(b, f)
}

export function harborLights(b, f) {
  const { t, ox, W } = f
  // Glints appear only in the gaps between the grassy ledges.
  shimmer(b, f, 320, 458, 196)
  shimmer(b, f, 705, 825, 196)
  shimmer(b, f, 941, 1002, 196)
  if (f.restored && 1120 - ox >= -25 && 1120 - ox < W + 25) {
    const y = f.ground(1120) - 140
    for (let i = 0; i < 5; i++) {
      const a = t * 0.85 + i * Math.PI * 0.4
      b.d(cream, 1120 - ox + Math.sin(a) * 21, y + Math.cos(a) * 6, 2, 2)
    }
  }
}
