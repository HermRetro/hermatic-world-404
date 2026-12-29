import { hull } from '../../lands/kit/behind/marks.js'
import { flame, flowers, lineOf, post } from './craft.js'
const { sin, cos, abs, round, max } = Math

// The public growing beds and the planters inside a workshop share the
// same missing centre. Planting fills it with the local species.
export function growingBed(b, c, feet, t, live, region) {
  const { d, disk, line } = b
  const cap = region === 'burrows' || region === 'root'
  const reed = region === 'marsh' || region === 'rainwell'
  for (const q of [-1, 0, 1]) {
    const x = q * 21,
      y = feet(x)
    const full = live || q !== 0
    if (cap) {
      const moss = region === 'root'
      disk(c.dark, x, y, 12, 7)
      disk(c.pine, x, y - 2, 11, 5)
      for (const i of [-1, 1, 0]) {
        const u = x + i * 7
        const v = y - (full ? (moss ? 24 : 16) - abs(i) * 7 + 2 * q : 6)
        line(c.rope, u, y - 4, u + q, v, 3)
        disk(c.ink, u + q, v, i ? 6 : 9, i ? 4 : 6)
        disk(moss ? c.sage : c.red, u + q, v - 1, i ? 5 : 8, i ? 3 : 5)
        d(moss ? c.ice : c.cloth, u + q - 2, v - 4, 3, 2)
      }
      if (moss && full) {
        const phase = (t * 0.34 + 0.24 * q + 1) % 1
        d(c.sage, x + sin(t + q) * 6, y - 26 - phase * 15, 2)
      }
    } else if (reed) {
      const spring = region === 'rainwell'
      disk(c.iron, x, y - 4, 12, 6)
      d(c.steel, x - 11, y - 10, 22, 3)
      for (let i = -1; i <= 1; i++) {
        const v = y - (full ? 31 - abs(i) * 9 + 3 * q : 14)
        const u = x + round(sin(t + i) * 2) + i * 7
        line(c.pine, x + i * 3, y - 9, u, v, 2)
        line(c.sage, x + i * 2, y - 10, u + 3, v + 6)
        if (!full) continue
        if (spring) {
          for (const a of [-1, 1]) disk(c.ice, u + a * 2, v, 3, 2)
          disk(c.cloth, u, v - 2, 2, 3)
        } else {
          disk(c.wood, u, v - 2, 2, 6)
          d(c.rope, u - 1, v - 7, 2, 3)
        }
      }
    } else if (region === 'amber' || region === 'canopy' || region === 'ember') {
      d(c.dark, x - 8, y - 8, 17, 9)
      d(c.wood, x - 6, y - 6, 13, 6)
      d(c.grain, x - 10, y - 10, 21, 3)
      const v = y - (full ? 36 - abs(q) * 7 : 15)
      const u = x + round(3 * sin(t + q))
      line(c.pine, x, y - 10, u, v, 3)
      for (const a of [-1, 1]) disk(c.sage, x + a * 4, y - 14 + a * 3, 5, 2)
      if (!full) continue
      if (region === 'amber') {
        for (let j = 0; j < 8; j++)
          disk(c.grain, u + 6 * sin((j * Math.PI) / 4), v + 6 * cos((j * Math.PI) / 4), 3)
        disk(c.shade, u, v, 5)
        d(c.rope, u - 2, v - 3, 3)
      } else if (region === 'canopy') {
        for (let j = 0; j < 5; j++) {
          disk(j % 2 ? c.pine : c.sage, u + sin(j * 2) * 6, v + 4 * j, 5, 3)
          d(c.cloth, u + sin(j * 2) * 7, v + 4 * j, 2)
        }
      } else {
        disk(c.red, u, v, 5, 7)
        disk(c.grain, u, v - 2, 3, 4)
        d(c.light, u - 1, v - 3, 2)
      }
    } else flowers(b, c, x, y, t + x, full)
  }
}

// Low-tide shells for the shore, glowcaps in the root vaults and
// sacks of grain for the market that feeds the burrows.
export function produce(b, c, region) {
  const { d, line, disk } = b
  if (region === 'shore') {
    for (let i = -2; i <= 2; i++) {
      const x = i * 17
      disk(c.dark, x, -23, 8, 3)
      for (let j = -3; j <= 3; j++)
        line(j % 2 ? c.rope : c.cloth, x, -23, x + j * 2, -35 + abs(j) * 2, 2)
    }
    lineOf(b, c.rope, -50, -58, 49, -58, 6)
    for (let i = -3; i <= 3; i++) {
      const u = i * 13
      disk(i % 2 ? c.ice : c.wood, u, -50 - i * i * 0.38, 2, 3)
    }
  } else if (region === 'root') {
    for (let j = -4; j <= 4; j++) {
      const x = j * 10,
        y = -32 + 4 * sin(j * 2)
      d(c.cloth, x - 1, y, 3, -22 - y)
      disk(c.dark, x, y, 7, 5)
      disk(j % 2 ? c.sage : c.pine, x, y - 1, 6, 4)
      d(c.ice, x - 3, y - 3, 3)
    }
  } else if (region === 'burrows') {
    for (let x = -36; x <= 36; x += 18) {
      d(c.shade, x - 7, -33, 15, 11)
      d(c.wood, x - 6, -33, 11, 9)
      disk(x % 36 ? c.grain : c.cloth, x, -33, 8, 4)
      for (let i = -1; i <= 1; i++) d(c.wood, x + 3 * i, -34 + sin(i + x), 2)
      d(c.dark, x - 8, -31, 16, 2)
    }
  } else {
    for (let i = 0; i < 9; i++) {
      const x = i * 10 - 41,
        y = -26 - 4 * (i % 2)
      disk(i % 3 ? c.red : c.sage, x, y, 6, 5)
      line(c.pine, x, y - 4, x + 3, y - 7, 2)
      d(c.cloth, x - 3, y - 3, 2)
    }
  }
}

// Pocket-size views painted from this particular stretch of road.
export function canvasArt(b, c, region, t, finished) {
  const { d, disk, line } = b
  if (region === 'observatory') {
    d(c.iron, -19, -49, 38, 31)
    disk(c.rope, 1, -33, 9)
    line(c.grain, -14, -26, 15, -40, 2)
    for (const [x, y] of [
      [-12, -40],
      [13, -25],
      [4, -46],
    ])
      d(c.ice, x, y, 2, 2)
  } else if (region === 'frames' || region === 'thumbnail') {
    d(c.ink, -19, -49, 38, 31)
    for (let j = 0; j < 3; j++) {
      const x = -16 + j * 11
      d(c.cloth, x, -44, 10, 20)
      disk(c.red, x + 4, -30 - j * 3, 3)
      d(c.iron, x, -27, 10, 3)
      for (const y of [-48, -22]) d(c.rope, x + 3, y, 4, 2)
    }
  } else if (region === 'still') {
    d(c.pine, -19, -34, 38, 16)
    disk(c.grain, 7, -38, 4)
    for (let j = 0; j < 6; j++) d(c.rope, 3 + sin(j) * 3, -32 + j * 2, 6 - j)
    for (const q of [-1, 1])
      hull(b, c.iron, [
        [-18, -34],
        [-10, -34 + q * 12],
        [4, -34],
      ])
  } else if (region === 'basin') {
    d(c.iron, -19, -49, 38, 31)
    for (let i = -18; i < 19; i++) {
      const y = -27 - round(7 * cos(i * 0.25))
      d(c.ink, i, y, 1, -18 - y)
      d(c.steel, i, y - 1)
    }
    for (const i of [-12, -7, 7]) d(c.ice, i, -40 + (i % 4), 2, 3)
  } else if (region === 'unfinished' || region === 'blank' || region === 'seam') {
    for (let j = -43; j <= -22; j += 6) d(c.grain, -18, j, 36)
    const end = finished ? 16 : round(sin(t * 0.9) * 15)
    for (let i = -17; i <= end; i++) d(c.iron, i, -30 - 10 * cos(i * 0.18), 2, 2)
    if (finished) disk(c.red, -12, -42, 4)
  } else {
    disk(c.red, 10, -40, 5)
    hull(b, c.iron, [
      [-18, -20],
      [-5, -39],
      [3, -25],
      [12, -34],
      [17, -19],
    ])
  }
}

export function seat(b, c, feet, region) {
  const { d, line, disk } = b
  const steel = ['rail', 'sleeper', 'deadair', 'overflow'].includes(region)
  const wild = ['root', 'marsh', 'canopy', 'amber', 'ember'].includes(region)
  const shore = ['sunset-lake', 'shore', 'coast', 'rainwell'].includes(region)
  for (const x of [-25, 25]) {
    if (steel) {
      d(c.ink, x - 3, -32, 7, max(7, feet(x) + 33))
      d(c.steel, x - 2, -29, 2, max(6, feet(x) + 30))
      d(c.iron, x - 5, feet(x) - 4, 11, 5)
    } else post(b, c, x, wild ? -14 : -26, feet(x))
  }
  if (wild) {
    d(c.ink, -32, -18, 63, 12)
    d(c.wood, -32, -17, 63, 8)
    disk(c.dark, -30, -12, 5, 6)
    disk(c.grain, -30, -12, 4, 5)
    disk(c.shade, -30, -12, 2, 3)
    line(c.shade, 6, -10, 23, -15)
    if (region !== 'ember') for (let i = -2; i <= 1; i++) disk(c.sage, 8 * i, -17, 5, 2)
    return
  }
  for (const y of steel ? [-29, -13] : shore ? [-24, -13] : [-27, -21, -13]) {
    d(c.ink, -32, y, 65, 7)
    d(steel ? c.iron : shore ? c.pine : c.wood, -31, y + 1, 63, 4)
    d(steel ? c.steel : shore ? c.ice : c.grain, -31, y + 1, 63)
    for (const x of [-25, 25]) d(c.dark, x, y + 3, 2, 2)
  }
  if (steel) for (let x = -25; x <= 25; x += 10) d(c.steel, x, -23, 2, 10)
  if (shore) for (const x of [-25, 25]) for (let i = 0; i < 3; i++) d(c.rope, x - 3, -26 + 2 * i, 7)
}

// The hearth stays on the side away from both the camper and the guy line.
export const hearth = -56
export function shelter(b, c, feet, t, region) {
  const { d, line, disk } = b
  const snow = ['moonlit-heights', 'frost'].includes(region)
  const shore = ['sunset-lake', 'drowned', 'harbour'].includes(region)
  const aloft = ['edge', 'cloud', 'observatory'].includes(region)
  const crystal = ['crystal-caverns', 'glass', 'basin'].includes(region)
  if (snow || aloft) {
    // Mountain bivouacs carry a snow lip, while high camps are made
    // from the coloured gores of a retired balloon.
    for (let i = -41; i <= 41; i++) {
      const v = round(47 * Math.sqrt(1 - (i / 42) ** 2))
      const stripe = round(Math.asin(i / 42) * 3)
      const fill = snow ? (i < 0 ? c.steel : c.iron) : stripe % 2 ? c.red : c.wood
      const z = feet(i)
      d(c.ink, i, -v, 1, v + z + 2)
      d(fill, i, 3 - v, 1, max(1, z + v - 4))
      if (snow) d(c.ice, i, -v, 1, 4 + round(1.5 * sin(i * 0.23)))
      if (abs(i) < 15) d(c.dark, i, -round(31 * Math.sqrt(1 - (i / 15) ** 2)), 1, 35 + z)
    }
    for (const q of [-1, 1]) {
      line(c.rope, 0, -44, q * 21, -32, 2)
      line(c.rope, q * 21, -32, q * 27, feet(q * 27), 2)
    }
    if (aloft) {
      post(b, c, 0, -56, -42)
      for (let x = 0; x < 27; x++) d(c.cloth, x, -56 + (sin(x * 0.18 + t * 3) * x) / 8, 1, 8 - x / 4)
    }
  } else if (shore) {
    // A hauled-up dinghy shelters the bedding.
    for (const q of [-1, 1]) post(b, c, q * 29, -39, feet(q * 29))
    for (let j = 0; j < 19; j++) {
      const r = round(22 + 22 * Math.sqrt(j / 19))
      d(c.ink, -r - 2, j - 49, 2 * r + 5, 4)
      d(j % 5 ? c.pine : c.steel, -r, j - 49, 2 * r + 1)
    }
    line(c.wood, 23, -32, 40, feet(40), 3)
    const base = feet(-15)
    disk(c.dark, -15, base - 8, 11, 8)
    disk(c.grain, -15, base - 8, 9, 6)
    d(c.shade, -18, base - 10, 8, 4)
    for (let u = -5; u < 20; u++) {
      d(c.iron, u, feet(u) - 14, 1, 14)
      d(c.steel, u, feet(u) - 14, 1, 3)
    }
  } else {
    const cloth = crystal ? c.iron : region === 'whispering-pines' ? c.pine : c.shade
    for (const q of [-1, 1]) {
      const x = q * 38
      hull(b, q < 0 ? cloth : crystal ? c.steel : c.wood, [
        [0, -51],
        [x, feet(x)],
        [0, 1],
      ])
      line(c.grain, 0, -52, x, feet(x), 2)
      line(c.dark, 0, -50, q * 19, feet(q * 19), 2)
    }
    hull(b, c.dark, [
      [0, -42],
      [-13, 4],
      [17, 4],
    ])
    if (region === 'deadair') {
      line(c.steel, 0, -51, 0, -83, 2)
      for (let i = 0; i < 3; i++) d(c.iron, -4 - i * 4, -80 + i * 6, 9 + i * 8, 2)
      disk(sin(t * 2) > 0 ? c.red : c.wood, 0, -83, 2)
    } else if (crystal) {
      for (const q of [-1, 1]) line(c.ice, q * 13, -34, q * 17, -22, 2)
    } else {
      lineOf(b, c.rope, 0, -51, 52, feet(52), 4)
      d(c.wood, 50, feet(52) - 6, 3, 7)
    }
  }
  const y = feet(hearth)
  if (region === 'drowned' || crystal) {
    // The wet and mineral camps use a caged glowstone.
    d(c.ink, hearth - 8, y - 22, 17, 23)
    disk(c.steel, hearth, y - 13, 6, 8)
    disk(c.ice, hearth, y - 13 + sin(t * 3), 3, 5)
    d(c.iron, hearth - 9, y - 23, 19, 3)
    d(c.grain, hearth - 7, y - 22, 15)
    d(c.iron, hearth - 9, y - 5, 19, 5)
  } else {
    disk(c.dark, hearth, y - 2, 12, 4)
    for (let k = -1; k <= 1; k++) disk(c.iron, hearth + 7 * k, y - 2, 4, 3)
    flame(b, c, hearth, y - 3, t)
  }
}
