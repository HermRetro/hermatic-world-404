import { hull } from '../../lands/kit/behind/marks.js'
import { blend } from '../scenery/palettes.js'
import { halo } from '../scenery/light.js'
import { brace, wall, bay, port, tiles, plume } from './masonry.js'
import { lineOf, kiteFlag, post, wheel, tarp } from './craft.js'
const { sin, cos, round, PI, abs, sqrt } = Math

function net(b, c, a, y, z, v, depth) {
  for (let i = 0; i <= 5; i++) lineOf(b, c.steel + 'ad', a, y + i * 5, z, v + i * 5, depth)
  for (let x = a; x <= z; x += 8) {
    const f = (x - a) / (z - a),
      u = y + (v - y) * f + 4 * f * (1 - f) * depth
    b.line(c.steel + 'ad', x, u, x, u + 25)
    b.disk(x % 3 ? c.wood : c.rope, x, u, 3)
  }
}

export function reedHouse(b, c, p, ground) {
  const { d, disk, line, rnd } = b
  wall(b, c, ground, -31, 31, -102, c.pine)
  for (const x of [-90, -35, 37, 97]) {
    brace(b, c, x, -32, x + -x * 0.25, ground(x), c.shade, 4)
    post(b, c, x, -90, ground(x))
  }
  d(c.ink, -99, -99, 209, 79)
  for (let x = -95; x <= 103; x += 5) {
    d(c.wood, x, -97, 4, 71)
    d(c.grain, x, -97, 1, 68)
  }
  d(c.shade, -99, -25, 209, 3)
  bay(b, c, -80, -37, 34, 34, 3, 0, c.steel)
  bay(b, c, 47, -38, 41, 37, 2, 0)
  // Bunches of tied reeds flare out around the drying loft.
  for (let j = 0; j < 52; j++) {
    const a = -40 - round(j * 0.63 + j * j * 0.018),
      z = 70 + round(j * 0.52 + j * j * 0.01)
    d(c.ink, a - 4, -144 + j, z - a + 8, 6)
    d(c.wood, a, -144 + j, z - a, 4)
  }
  for (let x = -119; x <= 122; x += 3) {
    const u = round(x * 0.44 + 14)
    const y = -93 + round(rnd() * 8)
    line(c.shade, u, -139, x, y, 3)
    line(rnd() < 0.3 ? c.rope : c.grain, u, -138, x, y)
  }
  for (let j = 0; j < 2; j++)
    lineOf(b, c.shade, -87 - 10 * j, -112 + 10 * j, 97 + 10 * j, -112 + 10 * j, 6, 3)
  post(b, c, 104, -176, -39)
  net(b, c, 57, -123, 104, -154, 6)
  for (let j = 0; j < 3; j++) disk(c.red, 108, -126 + 8 * j, 4, 3)
}

// A family boatbuilder's canvas shelter. The transom is a shop sign
// beneath the ribs of a much bigger overturned clinker hull.
export function minnow(b, c, p, ground) {
  const { d, line, disk } = b
  wall(b, c, ground, -103, 106, -82, c.pine)
  for (let i = 0; i <= 60; i++) {
    const f = i / 60,
      r = round(68 + 58 * sqrt(2 * f - f * f)),
      x = round(21 - f * 14)
    d(c.ink, x - r - 3, i - 144, r * 2 + 7)
    d(i % 8 === 6 ? c.shade : i % 8 === 0 ? c.grain : c.wood, x - r, i - 144, r * 2 + 1)
    for (let j = -2; j <= 2; j++) {
      const u = x + j * r * 0.34
      d(c.dark, u, i - 144, 6, 3)
      d(c.shade, u + 1, i - 144, 3, 3)
      if (i % 8 === 4) d(c.rope, u + 2, i - 144, 2)
    }
  }
  d(c.ink, -122, -83, 259, 7)
  for (let q of [-1, 1]) {
    for (let x of [33, 96]) post(b, c, x * q, -85, ground(x * q))
    port(b, c, 61 * q, -36, 20, q < 0 ? c.iron : c.rope)
    brace(b, c, q * 97, -59, q * 71, -85, c.wood)
  }
  tarp(b, c, -105, -80, 218, 0, 0, c.pine)
  // A hand-painted minnow, high enough to read over the door.
  disk(c.ink, 0, -106, 36, 17)
  disk(c.grain, 0, -106, 34, 15)
  disk(c.pine, 0, -106, 32, 13)
  hull(b, c.ice, [
    [-25, -106],
    [-11, -113],
    [3, -111],
    [14, -106],
    [23, -113],
    [21, -99],
    [13, -104],
    [-8, -99],
    [-19, -101],
  ])
  disk(c.ink, -14, -107, 2)
  line(c.steel, 1, -106, 6, -102, 2)
  line(c.ice, -23, -64, -38, -47, 2)
}

export function wreck(b, c, p, ground) {
  const { d, line, disk } = b
  const wet = blend(c.iron, c.pine, 0.43)
  // A broken mizzen and loose shroud on the flooded aftercastle.
  brace(b, c, 58, -86, 91, -258, c.wood, 9)
  brace(b, c, 53, -211, 119, -197, c.shade, 5)
  for (let j = 0; j < 4; j++) line(c.iron, 89 + j * 5, -204, 126 + j * 8, -103, 2)
  hull(b, wet, [
    [83, -205],
    [118, -199],
    [123, -135],
    [114, -146],
    [109, -129],
    [101, -152],
    [77, -137],
  ])
  wall(b, c, ground, -112, 94, -125, wet)
  wall(b, c, ground, -91, 40, -209, c.iron)
  bay(b, c, -79, -157, 34, 34, 3, 8, c.steel)
  tiles(b, c, -103, 52, -224, -210, 13, c.iron)
  for (let x = -156; x <= 160; x++) {
    const r = x / 160
    const y = -68 - round(55 * r * r + 14 * r)
    const bot = Math.min(ground(x) + 2, round(107 - 190 * r ** 6))
    d(c.ink, x, y, 1, bot - y)
    for (let i = y + 4; i < bot - 3; i += 10) {
      const h = Math.min(8, bot - i - 2)
      d(i === y + 4 ? c.wood : wet, x, i, 1, h)
      if (i === y + 4) d(c.grain, x, i, 1, 2)
      if (x % 22 === 0) d(c.steel, x, i + 2, 2, 2)
    }
  }
  for (const x of [-99, -56, 48, 93])
    port(b, c, x, -35 - round((x / 49) ** 2), 15, x === -56 ? c.rope : c.pine)
  for (const x of [-149, -122, -79, 72, 121, 146]) {
    const z = -68 - 55 * (x / 160) ** 2 - (14 * x) / 160
    for (let j = 0; j < 4; j++) {
      const u = x + j * 5
      line(c.pine, u, z + 19, u + 8 * sin(x + j), z - 13 - 7 * sin(u), 3)
      disk(c.sage, u + 8 * sin(x + j), z - 13 - 7 * sin(u), 2, 4)
    }
  }
  wheel(b, c, -60, -101, 19)
}

export function bathhouse(b, c, p, ground) {
  const { d, line } = b
  for (const x of [-99, 97]) {
    d(c.ink, x - 11, -146, 23, 148)
    d(c.iron, x - 8, -143, 17, 145)
    d(c.steel, x - 5, -142, 4, 144)
    for (let y = -139; y < -4; y += 31) {
      d(c.ink, x - 12, y, 25, 7)
      d(c.steel, x - 11, y + 1, 23, 3)
    }
  }
  wall(b, c, ground, -118, 118, -61, c.iron, true)
  wall(b, c, ground, -83, 83, -94, c.pine)
  wall(b, c, ground, -57, 57, -128, c.shade)
  for (const s of [-1, 1]) {
    bay(b, c, s === -1 ? -76 : 36, -30, 40, 40, 4, 8, '#ffe3a7')
    port(b, c, 102 * s, -26, 13, c.pine)
  }
  // Fired jade roof tiles, steam vents and a split noren over the entrance.
  for (const [w, y] of [
    [133, -82],
    [86, -117],
  ]) {
    for (let x = -w; x <= w; x++) {
      const f = abs(x / w),
        v = y - round(16 * f ** 6)
      const h = round((1 - f) * 28)
      d(c.ink, x, v - h, 1, h + 9)
      d(c.pine, x, v - h + 2, 1, h + 3)
      d(c.steel, x, v + 1, 1, 2)
      if (x % 8 === 0) {
        line(c.iron, x, v - h + 1, x, v, 2)
        b.disk(c.steel, x, v + 2, 2)
      }
    }
  }
  bay(b, c, -38, -98, 76, 16, 6, 0, c.rope)
  for (let j = -1; j <= 1; j++) {
    d(c.ink, 14 * j - 7, -80, 15, 17)
    d(c.red, 14 * j - 6, -80, 12, 15)
    for (let i = 0; i < 9; i++) d(c.rope, 14 * j + sin(i * 0.8 + j) * 2, -78 + i, 2)
  }
}
export function pumpHouse(b, c, p, ground) {
  const { d, line, disk } = b
  // Cast iron volute on the low side, a tall valve gallery at the back.
  for (const r of [79, 74, 65, 62, 58]) {
    disk(r === 79 || r === 65 || r === 58 ? c.ink : r === 74 ? c.pine : c.steel, -61, -80, r)
  }
  for (let i = 0; i < 18; i++) {
    const a = (i * PI) / 9
    disk(c.iron, -61 + 69 * cos(a), -80 + 69 * sin(a), 4)
    disk(c.steel, -62 + 69 * cos(a), -81 + 69 * sin(a), 2)
  }
  wall(b, c, ground, -26, 96, -139, c.iron, true)
  wall(b, c, ground, 9, 89, -219, c.pine)
  for (const x of [0, 90]) {
    brace(b, c, x, -203, x, ground(x), c.iron, 9)
    for (let j = -193; j < 0; j += 37) d(c.steel, x - 6, j, 13, 3)
  }
  for (let i = 0; i < 3; i++) {
    const x = 106 + i * 13
    d(c.ink, x - 5, -114 + 15 * i, 13, 115 - 15 * i)
    d(c.wood, x - 3, -110 + 15 * i, 9, 110 - 15 * i)
    d(c.grain, x - 2, -111 + 15 * i, 2, 111 - 15 * i)
    d(c.ink, x - 6, -11, 15, 10)
    d(c.wood, x - 5, -9, 13, 3)
    brace(b, c, x, -107 + 15 * i, 82, -107 + 15 * i, c.wood, 7)
  }
  // Cast number on a recessed inspection plate.
  port(b, c, 52, -98, 23, c.iron)
  for (const [u, v, w, h] of [
    [-8, -12, 16, 5],
    [-8, -8, 5, 9],
    [-8, 0, 15, 4],
    [4, -11, 5, 21],
    [-6, 8, 13, 4],
  ])
    d(c.rope, 52 + u, -98 + v, w, h)
  bay(b, c, 40, -24, 21, 40, 1, 0, c.pine, c.iron)
  d(c.ink, -5, -227, 104, 14)
  d(c.steel, -4, -224, 102, 3)
  for (const x of [15, 75]) line(c.grain, x, -206, x, -174, 2)
}
export function lighthouse(b, c, p, ground) {
  const { d, disk, line } = b
  wall(b, c, ground, -100, 5, -61, c.iron, true)
  tiles(b, c, -111, -39, -89, -63, 16, c.red)
  bay(b, c, -91, -20, 28, 29, 2, 5)
  for (let i = 0; i < 218; i++) {
    const f = i / 217,
      x = round(13 * (1 - f)),
      r = round(33 + 34 * f * f),
      y = i - 218
    const face = (i > 29 && i < 65) || (i > 116 && i < 147) ? c.red : blend(c.steel, c.cloth, 0.64)
    d(c.ink, x - r - 2, y, 2 * r + 5)
    d(face, x - r, y, 2 * r + 1)
    d(blend(face, c.ink, 0.33), x - r, y, r * 0.67)
    d(blend(face, c.ink, 0.65), x - r, y, r * 0.25)
    d(c.cloth + '6e', x + r * 0.54, y, 5)
    if (i % 10 === 2) d(c.dark + '49', x - r, y, r * 2)
    if (i % 10 === 3)
      for (let j = -2; j < 3; j++) d(c.dark + '39', x + j * r * 0.37 + (i % 20) - 6, y, 1, 10)
  }
  wall(b, c, ground, -70, 73, -13, c.iron, true)
  for (const x of [-36, 40]) port(b, c, x, -41, 11, c.iron)
  port(b, c, 12, -93, 14, c.grain)
  d(c.ink, -46, -225, 116, 13)
  d(c.red, -44, -223, 112, 7)
  d(c.grain, -43, -220, 111, 2)
  d(c.ink, -28, -278, 82, 54)
  d(c.iron, -25, -273, 76, 47)
  for (let x = -21; x <= 45; x += 12) d(c.steel, x, -266, 9, 37)
  for (let j = 0; j <= 29; j++) {
    const w = round(50 * sqrt(1 - (j / 30) ** 2))
    d(c.ink, 13 - w - 3, -274 - j, 2 * w + 6, 1)
    d(c.red, 13 - w, -274 - j, 2 * w, 1)
    d(c.shade, 13 - w, -274 - j, w * 0.73, 1)
  }
  for (let x = -42; x < 70; x += 11) line(c.ink, x, -239, x, -220, 2)
  d(c.ink, -43, -239, 114, 3)
  disk(c.grain, 13, -305, 5)
  line(c.ink, 13, -317, 13, -307, 2)
}

// Hang the first returning catch under the open end of the clinker roof.
// Leave the window, the painted sign and the door readable at night.
function windfall(b, c, t) {
  const { d, line, disk } = b
  for (let i = 0; i < 3; i++) {
    const hook = 109 + i * 10
    const x = hook + round(2 * sin(t * 1.7 + i))
    const y = -55 - (i % 2) * 7
    line(c.ink, hook, -79, x, y - 2, 2)
    line(c.rope, hook, -79, x, y - 2)
    for (const side of [-1, 1]) line(c.iron, x + side * 3, y - 4, x, y + 2, 2)
    disk(c.ink, x, y + 7, 4, 8)
    disk(c.steel, x, y + 7, 3, 7)
    d(c.ice, x - 2, y + 4, 2, 7)
    d(c.ink, x - 1, y + 10, 2, 2)
  }
}
export function waterfrontLife(b, c, p, t, lit, finds) {
  const { d, disk, ctx } = b
  switch (p.plan) {
    case 'fishtrap':
      kiteFlag(b, c, 104, -174, t)
      if (lit) for (let i = 0; i < 3; i++) halo(ctx, 108, -126 + 8 * i, 19, c.light)
      break
    case 'pond':
      for (let i = 0; i < 4; i++) {
        const u = -102 + ((t * 26 + i * 59) % 205)
        if (abs(u) > 42) disk(c.ice + '95', u, -77 + sin(u * 0.15 + t) * 2, 1)
      }
      if (lit) halo(ctx, 0, -106, 45, c.ice)
      if (finds?.has('silver-run')) windfall(b, c, t)
      break
    case 'keel':
      for (let i = 0; i < 10; i++) {
        const x = i % 2 ? -100 : 107
        const f = (t * 0.12 + i * 0.31) % 1
        const u = x + 6 * sin(t * 1.6 + i + f * 7),
          v = -50 - 139 * f
        const r = 2 + (i % 4)
        disk('#85dbdc51', u, v, r)
        d(c.ice, u - 1, v - r + 1, 2)
      }
      if (lit) for (const u of [-99, -56, 48, 93]) halo(ctx, u, -38, 39, '#69fbd5')
      break
    case 'steam':
      for (const x of [-99, 97]) plume(b, c, x, -144, t + x * 0.03 + 4, -12, true)
      if (lit) plume(b, c, -98, -144, t + 6, 24, true)
      break
    case 'well': {
      const a = lit ? t * 0.66 : 0
      wheel(b, c, -68, -80, 42, a)
      for (let j = 0; j < 8; j++)
        disk(c.wood, -68 + 39 * cos(a + (j * PI) / 4), -80 + 40 * sin(a + (j * PI) / 4), 4)
      const h = lit ? 29 + 8 * sin(a) : 9
      d(c.ice, 43, -27 - h, 15, h)
      d(c.pine, 45, -26 - h, 10, h - 2)
      break
    }
    case 'tower': {
      // The keeper's three lights stay on once the first crew is in.
      if (finds?.has('silver-run'))
        for (const [u, v, r] of [
          [-36, -41, 4],
          [40, -41, 4],
          [12, -93, 7],
        ]) {
          disk(c.light, u, v, r)
          b.line(c.ice, u - r + 1, v, u, v - r + 1, 2)
          halo(ctx, u, v, 22, c.light)
        }
      const x = 13 + sin(t * 0.8) * 26
      if (lit) {
        const side = cos(t * 0.8)
        const length = round(258 * abs(side))
        for (let j = 0; j < length; j++) {
          const f = j / length
          const alpha = round((1 - f) ** 1.4 * 72)
            .toString(16)
            .padStart(2, '0')
          d('#ffde79' + alpha, x + Math.sign(side) * j, -260 - f * 32, 1, 21 + 64 * f)
        }
      }
      d(c.light, x - 4, -265, 9, 34)
      halo(ctx, x, -248, 42, c.light)
      halo(ctx, 12, -93, lit ? 56 : 30, c.grain)
      break
    }
  }
}
