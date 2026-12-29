import { hull } from '../../lands/kit/behind/marks.js'
import { halo } from '../scenery/light.js'
import { lineOf, wheel } from '../life/craft.js'
import { blend } from '../scenery/palettes.js'
const { sin, cos, round, abs, PI } = Math

function ring(b, c, x, y, r, n, angle) {
  const { disk, line } = b
  disk(c.ink, x, y, r + 6)
  disk(c.wood, x, y, r + 2)
  disk(c.dark, x, y, r - 4)
  for (let i = 0; i < n; i++) {
    const a = angle + (i * 2 * PI) / n
    line(c.shade, x, y, x + sin(a) * r, y - cos(a) * r, 3)
    disk(i % 2 ? c.ice : c.rope, x + sin(a) * (r - 12), y - cos(a) * (r - 12), 4)
  }
  disk(c.grain, x, y, r * 0.32)
  disk(c.cloth, x, y, r * 0.22)
  halo(b.ctx, x, y, round(r * 0.73), c.grain)
}

function grove(b, c, g, s, t, floor) {
  const { d, disk, line } = b
  const ember = s.id === 'ember'
  const x = ember ? 1314 : 832,
    y = floor(x)
  const top = ember ? -409 : -461
  const leaf = blend(c.pine, ember ? c.red : c.iron, 0.43)
  const wood = blend(c.dark, c.wood, ember ? 0.21 : 0.32)
  const bud = g.finds.has(s.journey.keys[0])
  // The burnt trunk forks toward a single living crown. The lookout
  // grows from the far bank of the ravine, clear of the moving seed.
  for (let v = top; v < y; v++) {
    const u = (v - top) / (y - top)
    const r = round(12 + 17 * u + 28 * u ** 11)
    const bend = round(10 * sin(u * 9) + 7 * sin(u * 15))
    const a = x + bend
    d(c.ink, a - r - 3, v, 2 * r + 7)
    d(wood, a - r, v, 2 * r)
    for (let i = -3; i <= 3; i++)
      d(i === -3 ? c.shade : c.dark, a + (r * i) / 4 + 2 * sin(v * 0.05 + i * 5), v, 2 + abs(i))
  }
  for (let i = 0; i < 6; i++) {
    const k = i % 2 ? -1 : 1,
      a = x + k * (49 + sin(i * 8) * 19),
      v = top + i * 51
    line(c.ink, x, v + 62, a, v, 10)
    line(wood, x, v + 62, a, v, 6)
    line(c.shade, a, v, a + k * 16, v - 23, 4)
    if (!ember || bud)
      for (let n = 0; n < 9; n++) {
        const h = a + sin(n * 7.7) * 38,
          u = v - 9 + cos(n * 15) * 14
        disk(leaf, h, u, 26, 14)
        disk(ember ? c.sage : c.pine, h - 3, u - 6, 21, 11)
      }
  }
  if (!ember) {
    const v = -305
    d(c.ink, 350, v - 81, 119, 81)
    d(c.shade, 354, v - 76, 111, 76)
    for (let i = 0; i < 5; i++) {
      d(c.dark, 361 + i * 20, v - 66, 17, 33)
      d(c.rope, 364 + i * 20, v - 63, 11, 25)
    }
    hull(b, c.ink, [
      [322, v - 75],
      [407, v - 115],
      [492, v - 75],
    ])
    hull(b, c.wood, [
      [336, v - 78],
      [407, v - 110],
      [479, v - 78],
    ])
    line(c.ink, 405, v - 109, 405, v - 154, 3)
    for (let i = 0; i < 40; i++) d(c.red, 408 + i, v - 153 + 4 * sin(i * 0.12 + t * 3), 1, 16 - i * 0.36)
    halo(b.ctx, 404, v - 48, 44, c.grain)
  }
  for (let i = 0; i < 21; i++) {
    const f = (i * 0.49 + t * 0.26) % 1
    const a = x - 228 + sin(i * 21 + f * 2) * 82
    const v = ember ? floor(a) - f * 349 : top + f * 374
    if (ember) disk(i % 3 ? c.red : c.rope, a, v, 1.6)
    else line(c.sage, a, v, a + 5, v + 4 * sin(t * 4 + i))
  }
}

// A tethered weather station. The envelope strains in the wind while
// both guy lines stay fixed to the bank of cloud the player stands on.
function balloon(b, c, t) {
  const { d, disk, line } = b
  const x = 1554 + round(8 * sin(t * 0.74)),
    y = -475 + round(3 * sin(t * 1.13))
  for (const k of [-1, 1]) {
    line(c.ink, x + k * 17, y + 35, 1554 + k * 66, -347 + k * 6, 3)
    line(c.rope, x + k * 17, y + 35, 1554 + k * 66, -347 + k * 6)
    line(c.dark, x + k * 23, y + 28, x + k * 7, y + 66, 2)
  }
  for (let i = -44; i <= 49; i++) {
    const r = Math.max(7, round(43 * Math.sqrt(1 - (i / 50) ** 2) * (1 - i * 0.005)))
    const stripe = i >= -6 && i < 8
    d(c.ink, x - r - 2, y + i, 2 * r + 5)
    d(stripe ? c.rope : c.shade, x - r, y + i, 2 * r + 1)
    d(stripe ? c.grain : c.iron, x - r + 2, y + i, 1.72 * r)
    d(stripe ? c.cloth : c.steel, x - r * 0.89, y + i, 1.04 * r)
    if (i < -7 && i > -34) d(c.ice, x - r * 0.75, y + i, 4)
    for (const k of [-0.52, 0.35]) d(stripe ? c.rope : c.iron, x + k * r, y + i)
  }
  disk(c.ink, x, y - 44, 22, 5)
  disk(c.iron, x, y - 45, 20, 3)
  d(c.ink, x - 10, y + 49, 21, 5)
  d(c.ink, x - 9, y + 64, 19, 14)
  d(c.wood, x - 7, y + 66, 15, 10)
  d(c.grain, x - 4, y + 68, 9, 5)
  halo(b.ctx, x, y + 70, round(20 + 7 * sin(4 * t)), c.grain)
}

function wreck(b, c, floor, t) {
  const { line, d, disk } = b
  // The bow broke off against the cliff. Its splintered ribs follow
  // the angle of the fallen deck, with the last plank just above the sand.
  const planks = blend(c.dark, c.wood, 0.31)
  for (const [a, z, top, end] of [
    [824, 1014, -106, -106],
    [1048, 1180, -65, 19],
    [1340, 1560, 100, 100],
  ]) {
    const length = z - a
    const deck = (x) => round(top + ((end - top) * (x - a)) / length)
    if (top !== 100) {
      for (let x = a; x <= z; x++) {
        const f = (x - a) / length,
          v = deck(x)
        const depth = round(Math.min(floor(x) - v - 40, 47 * (1 - (2 * f - 1) ** 4) + 8))
        d(c.ink, x, v + 2, 1, depth)
        d(planks, x, v + 6, 1, depth - 7)
        for (let i = 18; i < depth - 5; i += 13) d(c.dark, x, v + i, 1, 2)
      }
      for (let x = a + 40; x < z - 22; x += 39) {
        const v = deck(x)
        disk(c.wood, x, v + 24, 8)
        disk(c.ink, x, v + 24, 6)
        disk(c.iron, x - 2, v + 22, 2)
      }
    }
    for (let x = a + 19; x < z; x += 39) {
      const v = deck(x)
      const base = x + (top === 100 ? 0 : 11)
      line(c.ink, x, v + 6, base, floor(base), 6)
      line(c.shade, x, v + 7, base, floor(base), 3)
    }
  }
  for (const [x, y] of [
    [1180, 24],
    [1340, 105],
  ]) {
    const end = x < 1200 ? 1213 : 1306
    line(c.ink, x, y, end, 65, 6)
    line(c.iron, x, y, end, 65, 3)
    for (let i = 0; i <= 5; i++) {
      const u = x + ((end - x) * i) / 5,
        v = y + ((65 - y) * i) / 5
      disk(c.ink, u, v, 5)
      disk(c.steel, u, v, 3)
      disk(c.dark, u, v, 2)
    }
  }
  line(c.ink, 1000, -106, 979, -194, 10)
  line(c.wood, 999, -106, 978, -193, 5)
  lineOf(b, c.shade, 979, -184, 832, -106, 12, 2)
  lineOf(b, c.shade, 979, -184, 1113, -25, 12, 2)
  for (let i = 0; i < 55; i++)
    d(c.red, 977 - i, -182 + sin(t * 2.6 - i * 0.12) * i * 0.09, 1, 15 - i * 0.24)
}

export function landmarks(b, c, g, s, t, left, width) {
  const j = s.journey
  const floor = (x) => round(s.floor.surface(j.left + x) - j.base)
  const { line, d, disk } = b
  const lit = g.finds.has(j.device?.key ?? j.keys[0])
  const near = (x, r) => x + r > left && x - r < left + width
  const air = (u, v, length) => {
    for (let i = 0; i < 24; i++) {
      const p = (0.12 * t + i * 0.391) % 1
      const x = u + p * length,
        y = v + sin(i * 7) * 62 + 13 * sin(p * 6 + i)
      d(c.ice + '76', x, y, 6 + 7 * sin(p * PI))
    }
  }
  switch (s.id) {
    case 'whispering-pines':
    case 'ember':
      if (near(s.id === 'ember' ? 1236 : 694, 520)) grove(b, c, g, s, t, floor)
      break
    case 'deadair':
      if (lit && near(1554, 85)) balloon(b, c, t)
      for (const [x, v] of [
        [538, -155],
        [1156, -303],
      ]) {
        const h = floor(x)
        for (const side of [-1, 1]) line(c.dark, x, v, x + side * 44, h + 13, 5)
        for (let i = 0; i < 8; i++) {
          const y = v + ((h - v) * i) / 8
          line(c.iron, x - i * 5, y, x + (i + 1) * 5, y + (h - v) / 8, 3)
          line(c.iron, x + i * 5, y, x - (i + 1) * 5, y + (h - v) / 8, 3)
        }
        line(c.ink, x, v, x, v - 60, 3)
        for (let k = -2; k < 3; k++) d(c.steel, x - 25, v - 26 + k * 9, 52, 2)
        disk(c.red, x + 1, v - 61, 4)
        halo(b.ctx, x, v - 60, round(16 + 5 * sin(4 * t)), c.red)
      }
      if (lit)
        for (let i = 0; i < 5; i++) {
          const u = (0.28 * t + i * 0.2) % 1
          for (let k = -8; k <= 8; k++)
            disk(c.ice + '80', 1156 + cos(k * 0.09) * 381 * u, -363 + sin(k * 0.09) * 310 * u, 1)
        }
      break
    case 'sleeper':
      // A night coach seen from the bunk end, with its shade drawn.
      for (const u of [367, 517, 686, 855]) {
        const v = floor(u)
        d(c.ink, u - 4, -365, 9, v + 365)
        d(c.shade, u - 2, -364, 4, v + 364)
        disk(c.rope, u, -365, 6)
      }
      line(c.dark, 367, -353, 855, -353, 4)
      for (let i = 0; i < 3; i++) {
        const x = 1222 + 67 * i
        d(c.dark, x, -77, 61, 91)
        d(c.wood, x + 4, -70, 52, 78)
        d(c.ink, x + 8, -64, 44, 38)
        d(c.rope, x + 10, -61, 40, 33)
        d(c.red, x + 10, -61, 40, 11 + i * 5)
        d(c.ink, x + 30, -64, 2, 38)
      }

      for (let k = 0; k < 3; k++) {
        const x = 367 + k * 163
        lineOf(b, c.iron, x, -333, x + 163, -333, 14, 2)
        for (let n = 0; n < 4; n++) {
          const a = x + 12 + n * 39
          d(c.iron, a, -365, 1, 47)
          d(c.grain, a - 4, -320, 9, 12)
          halo(b.ctx, a, -313, 15, c.grain)
        }
      }
      for (let i = 0; i < 5; i++) {
        const x = 345 + sin(i * 9) * 220,
          y = -357 + sin(t * 0.6 + i) * 12
        disk(c.ice + '4f', x, y, 13, 8)
        disk(c.ice + '4f', x + 12, y, 10, 6)
      }
      break
    case 'cloud':
      air(213, -101, 533)
      air(443, -355, 453)
      for (let i = 0; i < 7; i++) {
        const a = 812 + sin(t * 0.41 + i * 0.42) * 196,
          v = -494 + cos(i + t * 0.7) * 16
        for (const k of [-1, 1]) line(c.cloth, a, v, a + k * 6, v - 3 * sin(t * 6 + i), 2)
      }
      break
    case 'moonlit-heights':
      for (let i = 0; i < 8; i++) {
        const x = 330 + 47 * i,
          v = floor(x)
        for (let k = 0; k < 6; k++) {
          const high = v - 90 + 21 * sin(i) - k * 9
          d(i % 2 ? c.iron : c.dark, x + 7 * k, high, 8, v - high)
          d(c.steel, x + 7 * k, high, 7, 2)
        }
      }
      air(534, -372, 576)
      break
    case 'observatory':
      for (const k of [-1, 1]) line(c.dark, 924, -135, 924 + k * 102, floor(924 + k * 102), 10)
      for (let i = 0; i < 6; i++) {
        const x = 1170 + i * 73,
          y = -301 + 49 * sin(i * 16)
        if (i > 0 && lit) line(c.ice + '72', x - 73, -301 + 49 * sin((i - 1) * 16), x, y)
        d(c.cloth, x - 3, y, 7)
        d(c.cloth, x, y - 3, 1, 7)
        halo(b.ctx, x, y, round(10 + 3 * sin(t + i)), c.ice)
      }
      break
    case 'edge':
      for (let i = 0; i < 56; i++) {
        const p = (i * 0.51 + t * 0.06) % 1
        const x = 981 + sin(i * 41) * 178 + (i % 3) * 11,
          y = -322 + p * 389
        d(i % 2 ? c.iron + '71' : c.steel + '81', x, y, 3 + (i % 17), 2 + (i % 6))
      }
      break
    case 'samehill':
      for (const sign of [-1, 1]) {
        const x = 960 + sign * 427
        const awake = g.finds.has(j.twins[sign < 0 ? 0 : 1])
        d(c.ink, x - 8, -186, 16, 89)
        ring(b, c, x, -181, 33, 12, sign * t * 0.16)
        line(c.cloth, x, -181, x + sign * (awake ? -14 : 14), -197, 2)
        if (awake) line(c.rope + '87', x, -181, 960, -251)
      }
      if (g.finds.has('folded-hill')) ring(b, c, 960, -251, 45, 24, t * 0.15)
      break
    case 'sunset-lake':
      lineOf(b, c.iron, 1038, -211, 1270, -180, 42, 2)
      for (let i = 0; i < 8; i++) {
        const a = 1038 + i * 31,
          v = -211 + i * 4 + ((168 * i * 31) / 232) * (1 - (i * 31) / 232)
        line(c.shade, a, v, a, v + 14, 2)
        disk(c.grain, a, v + 17, 5, 7)
        halo(b.ctx, a, v + 17, 17, c.grain)
      }
      break
    case 'twilight-ruins':
      // Broken lancets and spandrels tie the playable stone and glass
      // together without a column through the centre of the window.
      for (const x of [682, 739, 957]) {
        const high = x === 682 ? -95 : -243
        d(c.ink, x - 15, high, 31, floor(x) - high)
        d(c.dark, x - 10, high, 21, floor(x) - high)
        for (let y = high; y < floor(x) - 19; y += 23) d(c.iron, x - 12, y, 25, 2)
      }
      for (let x = 739; x <= 957; x++) {
        const u = (x - 848) / 109
        const y = -335 + round(81 * u * u)
        d(c.ink, x, y, 1, -120 - y)
        d(c.iron, x, y + 2, 1, 5)
        if (x % 19 > 2) d(c.dark, x, y + 9, 1, 46)
      }
      ring(b, c, 842, -223, 74, 16, 0)
      for (let i = 0; i < 8; i++) {
        const x = 1048 + i * 27,
          v = -61 + sin(t * 0.81 + i) * 8
        if (lit) line(c.rope + '65', x, v, x + 41, v - 201, 3)
      }
      break
    case 'burrows':
      for (let i = 0; i < 10; i++) {
        const x = 369 + i * 30,
          h = -122 + sin(i * 11) * 8
        d(c.wood, x - 2, -209, 5, h + 208)
        disk(c.dark, x, h - 14, 16, 21)
        disk(c.grain, x, h - 12, 4)
        disk(c.shade, x, h - 32, 16, 7)
      }
      break
    case 'undercroft':
      for (let i = 0; i < 10; i++) {
        const u = 1087 + 52 * i,
          h = floor(u)
        d(c.dark, u - 5, h - 134, 11, 135)
        d(c.iron, u - 20, h - 125, 41, 9)
        const y = h - 151 + 5 * sin(t * 4 + i)
        disk(c.grain, u, y, 3, 8)
        halo(b.ctx, u, y, 21, c.grain)
      }
      break
    case 'clockwork':
      for (const x of [1377, 1542, 1626]) {
        const v = floor(x)
        const h = x === 1626 ? -228 : x === 1542 ? -187 : -168
        d(c.dark, x - 8, h, 17, v - h)
        const y = h + 59
        wheel(b, c, x, y, 40, (x === 1542 ? -1 : 1) * t * 0.3)
      }
      break
    case 'still':
      for (const x of [523, 1329]) {
        const v = floor(x)
        d(c.ink, x - 8, -371, 17, v + 371)
        d(c.iron, x - 5, -371, 10, v + 371)
        disk(c.grain, x, -372, 8)
      }
      lineOf(b, c.iron, 523, -372, 1329, -372, 13, 3)
      if (lit) {
        d(c.wood, 610, -369, 9, 22)
        d(c.wood, 816, -364, 9, 18)
        const x = 589,
          y = -358
        d(c.ink, x, y, 261, 161)
        d(c.ice, x + 4, y + 4, 253, 153)
        d(c.iron, x + 11, y + 12, 239, 128)
        disk(c.cloth, x + 208, y + 44, 24)
        for (let i = 0; i < 7; i++) b.pine(x + 34 * i + 25, y + 140, 40 + sin(i * 27) * 25, c.dark)
        const u = x + 97 + sin(t * 0.42) * 50
        disk(c.ink, u, y + 102, 12)
        disk(c.ink, u - 8, y + 84, 4, 14)
        disk(c.ink, u + 5, y + 84, 5, 14)
        disk(c.ink, u, y + 122, 16, 19)
        disk(c.ice, u + 13, y + 129, 5)
      }
      break
    case 'overflow':
      for (const k of [-1, 1]) {
        const x = 847 + k * 71
        d(c.dark, x - 11, -97, 22, floor(x) + 97)
        for (let i = 0; i < 5; i++) d(c.iron, x - 15, -101 + i * 55, 31, 7)
      }
      break
    case 'underside':
      for (let i = 0; i < 16; i++) {
        const x = 739 + sin(i * 33) * 248,
          y = floor(x)
        d(c.ice + '9b', x, y - ((i * 38 + 31 * t) % 130), 2, 5)
      }
      break
    case 'seam':
      d(c.ink, 728, -310, 15, floor(729) + 310)
      line(c.dark, 735, -302, 1473, -227, 7)
      for (const x of [801, 857, 918, 968, 1001, 1041]) {
        const z = x + 4 * sin(t * 3 + x)
        line(c.red, x, -256, z, -223, 3)
        disk(c.grain, z, -219, 4)
      }
      for (let i = 0; i < 9; i++) {
        const x = 1299 + i * 37
        d(c.wood, x, -128, 7, round(floor(x) + 128))
        wheel(b, c, x, -118, 14, t * (i % 2 ? -1 : 1))
      }
      break
    case 'rainwell':
      for (let i = 0; i < 47; i++) {
        const x = 393 + ((i * 71) % 629)
        const y = -445 + ((t * 49 + i * 89) % 520)
        d(c.ice + '50', x, y, 1, 11)
      }
      break
    case 'shore':
      for (let i = 0; i < 11; i++) {
        const u = 378 + i * 74
        lineOf(b, c.steel + '55', u, 40, u + 76, 40, 3 * sin(t * 3 + i), 2)
      }
      break
    case 'coast': {
      wreck(b, c, floor, t)
      const v = -316
      for (let i = 0; i < 7; i++) d(i % 2 ? c.wood : c.steel, 208 - 3 * i, v + 39 * i, 41 + 6 * i, 38)
      d(c.ink, 203, v - 76, 56, 74)
      d(c.grain, 209, v - 66, 44, 44)
      const a = sin(t * 0.76)
      hull(b, c.cloth + '27', [
        [231, v - 61],
        [231, v - 29],
        [231 + 459 * a, v + 69],
        [231 + 459 * a, v - 134],
      ])
      hull(b, c.dark, [
        [187, v - 74],
        [231, v - 112],
        [274, v - 74],
      ])
      halo(b.ctx, 231, v - 42, 61, c.grain)
      break
    }
    case 'basin':
      for (let i = 0; i < 26; i++) {
        const u = (t * 0.17 + i * 0.043) % 1
        const x = 1578 - 453 * u + sin(i * 31) * 270,
          y = -470 + u * 423
        line(c.rope + '55', x, y, x + 9, y - 9)
        d(c.ice, x, y, 2)
      }
      break
  }
}
