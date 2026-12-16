import { cream, ink, peach, red, rose } from '../../../brush.js'
import { brass, cable, dark, flue, foundation, glow, panes, rim, timber, shape } from './details.js'
import { cask, fish, lifering, sea, shimmer } from './quay.js'

const R = Math.round

export function port(b, f) {
  const { d, rnd, line } = b

  const stone = f.night ? '#373958' : '#814f68'
  const tile = f.night ? '#292f51' : '#68455f'
  const shadow = f.night ? '#1c2543' : '#423853'
  const glow = f.night ? '#ffb173' : '#b66d68'
  // The upper town is built on a saddle between two tide mills.
  for (const [x, y] of [
    [83, 108],
    [352, 121],
    [963, 109],
    [1320, 114],
  ]) {
    shape(b, stone, x, y, [-14, 50, -9, 0, 10, 0, 15, 50])
    shape(b, tile, x, y, [-13, 1, 1, -15, 14, 1])
    d(glow, x - 3, y + 19, 4, 7)
    for (const sign of [-1, 1]) {
      line(tile, x, y + 6, x + sign * 33, y + 6 + sign * 24, 2)
      line(tile, x, y + 6, x + sign * 24, y + 6 - sign * 33, 2)
      line(tile, x + sign * 13 - 3, y + 6 + sign * 9 - 3, x + sign * 32 - 3, y + 6 + sign * 23 - 3, 5)
      line(tile, x + sign * 10 - 3, y + 6 - sign * 13 - 3, x + sign * 23 - 3, y + 6 - sign * 32 - 3, 5)
    }
  }
  for (let x = -20; x < f.W; x += R(13 + rnd() * 12)) {
    const top = R(155 - 21 * Math.cos(x / 60) - rnd() * 15)
    const wall = x % 3 ? stone : tile
    d(wall, x - 12, top, 31, 195 - top)
    shape(b, tile, x, top, [-14, 0, 0, -12, 16, -12, 21, 0])
    d(tile, x + 7, top - 16, 3, 12)
    for (let i = -8; i < 13; i += 6)
      for (let j = 5; j + top < 192; j += 9) d(rnd() < 0.15 ? glow : shadow + '77', x + i, top + j, 2, 4)
  }
  d(shadow, 0, 182, f.W, 12)
  sea(b, f, 192)
  for (const [x, h] of [
    [34, 48],
    [194, 31],
    [236, 61],
    [474, 39],
    [604, 52],
    [648, 74],
    [775, 42],
    [926, 67],
    [1020, 49],
    [1195, 64],
    [1335, 43],
  ]) {
    const top = 204 - h
    d(shadow, x, top, 2, h)
    line(shadow, x, top, x + 26, 204)
    line(shadow, x, top + 7, x - 28, 204)
    shape(b, x % 3 ? '#874f62' : '#bb756b', x, top, [3, 10, 19, h - 9, 3, h - 11])
    shape(b, shadow, x, 204, [-32, -10, 21, -6, 33, -9, 19, 0, -17, 0])
    d(rose, x, top + 2, 11, 3)
    for (let j = 0; j < 17; j++) d('#352c4674', x - 17 + rnd() * 26, 204 + rnd() * 9, 4 + rnd() * 16)
  }
}

/** @type {[number, number, number, number, number, string][]} */
const rowhouses = [
  // Center, width, wall height, roof rise, paint, trade.
  [72, 103, 92, 36, 0, 'inn'],
  [205, 75, 65, 47, 1, 'smoker'],
  [454, 118, 56, 25, 2, 'cooper'],
  [961, 78, 77, 41, 0, 'loft'],
  [1318, 132, 60, 29, 1, 'tailor'],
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

function house(b, f, x, w, h, rise, dye, trade) {
  const { d, line, rnd } = b
  const [shade, wall, edge, roof] = paints[dye]
  const ground = sill(f, x, w),
    left = x - Math.floor(w / 2),
    top = ground - h
  const dx = x + (dye === 1 ? -1 : 1) * Math.floor(w / 4)
  stonework(b, f, left - 2, w + 4, ground + 2, dx)
  d(ink, left - 2, top, w + 4, h + 2)
  d(wall, left, top, w, h - 1)

  const gable = trade === 'smoker' || trade === 'loft'
  for (let j = 0; j < h - 4; j += 5) {
    d(shade, left, top + j, w)
    if (j % 10 === 0) d(edge, left, top + j + 1, w * 0.53)
    d(shade, left + rnd() * (w - 18), top + j + 3, 7 + rnd() * 9)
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
  const peak = gable ? 0 : R(w / 3)
  for (let j = 0; j < rise; j++) {
    const half = peak + R(((w / 2 + 7 - peak) * j) / rise)
    d(ink, x - half - 2, top - rise + j, 2 * half + 5, 6)
    d(j % 5 ? roof : shade, x - half, top - rise + j, half * 2 + 1)
    if (gable) d(shade, x - half * 0.65, top - rise + j, half * 1.3)
    else for (let i = -peak + 6; i < peak; i += 13) d(j % 5 ? edge : ink, x + i, top - rise + j)
    d(peach, x - half - 1, top - rise + j, 2)
    d(edge, x + half - 1, top - rise + j, 2)
  }
  if (gable) {
    for (const side of [-1, 1]) line(ink, x, top - rise + 10, x + side * (w / 2 - 12), top, 2)
    panes(b, x - 7, top - 19, 14, 15, f.night)
  } else {
    d(ink, x - peak - 2, top - rise - 2, peak * 2 + 5, 4)
    d(brass, x - peak - 2, top - rise - 2, peak * 2 + 5)
  }
  d(ink, left - 6, top, w + 12, 5)
  d(edge, left - 5, top, w + 10)
  d(ink, left - 4, ground - 2, w + 8, 5)
  d(rose, left - 4, ground - 2, w + 8)

  if (f.season === 'winter') {
    for (const sign of [-1, 1])
      line('#d3dded', x + sign * peak, top - rise - 2, x + sign * (w / 2 + 6), top - 2, 2)
    d('#d3dded', x - peak, top - rise - 2, peak * 2, 2)
  }
  if (trade === 'inn') {
    // Loft balcony, potted geraniums and the sign of the silver herring.
    rim(b, x, ground - 39, 56, rose)
    for (let i = -52; i <= 52; i += 8) d(ink, x + i, ground - 52, 2, 13)
    d(timber, x - 55, ground - 52, 111, 3)
    d(brass, x - 55, ground - 52, 111)
    for (const u of [31, 74, 109]) {
      d('#8c4851', u - 6, ground - 45, 14, 6)
      d(brass, u - 7, ground - 46, 16, 2)
      for (let j = 0; j < 6; j++) {
        const h = ground - 47 - rnd() * 6
        d('#417064', u - 6 + j * 2, h, 3, ground - 46 - h)
        d(j % 2 ? '#ec674e' : peach, u - 6 + j * 2, h - 2, 3, 2)
      }
    }
    line(ink, 119, top + 23, 146, top + 8, 3)
    d(ink, 117, top + 7, 42, 4)
    d(brass, 117, top + 7, 41)
    for (const a of [136, 150]) d(ink, a, top + 10, 1, 9)
    b.disk(ink, 143, top + 26, 16, 11)
    b.disk('#375161', 143, top + 26, 14, 9)
    fish(b, 142, top + 26, '#9ccaba')
  } else if (trade === 'loft') {
    d(ink, x - 14, top + 7, 29, 29)
    d('#69374d', x - 12, top + 10, 25, 26)
    d(ink, x - 19, top + 7, 67, 4)
    d(brass, x - 19, top + 7, 67)
    b.disk(timber, x + 44, top + 10, 5)
    d(ink, x + 44, top + 11, 1, 33)
    line(ink, x + 44, top + 42, x + 34, top + 51)
    line(ink, x + 44, top + 42, x + 54, top + 51)
    cask(b, x + 44, top + 68)
  } else if (trade === 'cooper') {
    d(dark, 405, top + 8, 57, 45)
    for (const u of [412, 431, 450]) cask(b, u, ground - 2)
    for (const u of [422, 441]) cask(b, u, ground - 21)
    lifering(b, 495, top + 20)
  } else if (trade === 'smoker') {
    d(ink, 152, top + 15, 30, 3)
    for (let i = 0; i < 3; i++) {
      const u = 156 + i * 7
      d(timber, u, top + 17, 1, 11)
      b.disk(i % 2 ? rose : brass, u, top + 33, 3, 9)
      d(ink, u, top + 37)
    }
  } else {
    // Striped bolts of sailcloth hung over the cutter's counter.
    d(dark, 1320, top + 6, 56, 37)
    for (let i = 0; i < 6; i++) {
      const u = 1324 + i * 8
      d(i % 2 ? red : '#5b9194', u, top + 10, 7, 22 + (i % 3) * 3)
      d(peach, u, top + 27 + (i % 3) * 3, 7, 2)
      d(brass, u, top + 10, 7, 2)
    }
    rim(b, 1348, top + 42, 29)
  }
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
    b.post(u, y + 12, 90)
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
      if (j % 2 === 0) fish(b, u + 4, y - 22, side === 1 ? rose : '#558790')
      if (lit) {
        d(timber, u, y - 46, 1, 7)
        disk(peach, u, y - 38, 3, 4)
        d(cream, u - 1, y - 40, 2, 4)
      }
    }
  }
}
export function village(b, f) {
  for (const housePlan of rowhouses) house(b, f, ...housePlan)
  // Hang the festival pennants behind the gallery, clear of the bell.
  if (f.restored) {
    cable(b, 971, 114, 1105, 94, 12, true)
    cable(b, 1134, 94, 1281, 145, 16, true)
  }
  fishMarket(b, f)
  const { d, line, post } = b
  // A sailmaker's washing line between the inn and the smokehouse.
  cable(b, 110, 114, 198, 132, 12)
  for (let i = 0; i < 5; i++) {
    const a = 13 + i * 13,
      u = 110 + a
    const y = R(114 + (18 * a) / 88 + ((48 * a) / 88) * (1 - a / 88))
    d(i % 2 ? '#d27968' : '#e9b88b', u, y, 10, 13 + i * 2)
    d(timber, u, y - 2, 2, 5)
    d(brass, u + 2, y + 10 + i * 2, 7)
  }
  cable(b, 242, 168, 397, 189, 16, true)
  cable(b, 1001, 142, 1038, 166, 9)
  cable(b, 1201, 166, 1257, 167, 19, true)
  cask(b, 260, f.ground(260))
  cask(b, 1225, f.ground(1225))
  lifering(b, 1262, 210)
  // The three pumps sit on the open side of the quay, above an old
  // slipway. The measuring rail and its braces follow the rising bank.
  for (let x = 506; x <= 918; x += 23) {
    const y = f.ground(x)
    post(x, y, 23)
    if (x < 906) line(timber, x, y - 18, x + 23, f.ground(x + 23) - 3, 2)
  }
  for (let x = 506; x < 920; x++) {
    const y = f.ground(x)
    d(ink, x, y - 20, 1, 4)
    d(brass, x, y - 20)
  }
  for (const x of [617, 759]) {
    const h = R(f.ground(x)) - 47
    post(x, f.ground(x), f.ground(x) - h + 5)
    post(x + 57, f.ground(x + 57), f.ground(x + 57) - h + 5)
    for (let i = 0; i < 54; i += 7) {
      const v = h + 6 * Math.sin(i / 18)
      for (let j = 0; j < 3; j++) {
        line('#9a7e77', x + i, v + j * 6, x + i + 7, v + j * 6 + 6)
        line('#726677', x + i, v + j * 6 + 6, x + i + 7, v + j * 6)
      }
    }
    cable(b, x, h, x + 57, h, 6)
    for (let j = 0; j < 5; j++)
      b.disk(j % 2 ? peach : red, x + j * 11 + 5, h + 3 + 5 * Math.sin(j / 1.75), 2)
  }
  // A block and tackle lifts the next cask onto the stone landing.
  post(365, 251, 101)
  line(ink, 365, 177, 345, 157, 4)
  d(ink, 329, 154, 52, 6)
  d(rose, 330, 154, 50, 2)
  b.disk(timber, 337, 157, 5)
  d(ink, 337, 159, 1, 40)
  for (const s of [-1, 1]) line(timber, 337, 198, 337 + s * 8, 208)
  cask(b, 337, 224)
}
export function harborLights(b, f) {
  const { t, ox, W } = f
  for (const [x, w, h, rise, dye] of rowhouses) {
    const dx = x - ox + Math.round(w * 0.28)
    if (dx < -64 || dx > W + 10 || dye === 2) continue
    flue(b, dx, sill(f, x, w) - h - rise - 4, t, f.night, x)
  }
  shimmer(b, f, 271, 325, 207)
  shimmer(b, f, 510, 910, 197)
  if (f.restored && 1120 - ox >= -25 && 1120 - ox < W + 25) {
    const y = f.ground(1120) - 140
    for (let i = 0; i < 5; i++) {
      const a = t * 0.85 + i * Math.PI * 0.4
      b.d(cream, 1120 - ox + Math.sin(a) * 21, y + Math.cos(a) * 6, 2, 2)
    }
  }
}
