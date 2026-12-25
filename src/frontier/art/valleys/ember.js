import { ink, rose, red, peach, cream } from '../../../art/brush.js'
import { anchor } from '../../travel.js'
import { pattern } from '../actors/pattern.js'
import { bark, casement, roof, foliage, footing, halo } from './detail.js'

const S = Math.sin,
  R = Math.round

export function grove({ d, disk, pine, rnd, ctx, line }, { W, H, night }) {
  const hills = night
    ? ['#393858', '#2c2b4b', '#21233e', '#191931']
    : ['#905067', '#6a3a54', '#472c49', '#2d213e']
  // Leave long shafts of sky in the clearings between the conifers.
  for (const [i, c] of hills.entries()) {
    for (let x = -10; x < W; x += 5) {
      const y = R(158 + 17 * i + S(x / 73 + i) * 11 + S(x / 31) * 6)
      d(c, x, y, 5, H - y)
      if ((i === 0 && x % 10 === 0) || (i === 2 && x % 45 === 0)) pine(x, y + 8, rnd() * 53 + 18, c)
      else disk(c, x, y, 7, 6 + rnd() * 7)
    }
    if (i === 0) continue
    for (let x = -10; x < W; x += R(23 + rnd() * 76)) {
      const w = 2 + i * 2,
        h = R(25 + i * 14 + rnd() * 58)
      if (i === 3 && x % 330 > 160) continue
      const lean = R((rnd() - 0.5) * 36)
      line(c, x, h, x + lean, 235, w)
      for (const side of [-1, 1]) {
        line(c, x + lean / 3, h + 53, x + side * 26, h + 20, w / 2)
        for (let j = 0; j < 4; j++)
          disk(c, x + side * rnd() * 43, h + rnd() * 31, rnd() * 17 + 9, 12 + rnd() * 13)
      }
    }
  }
  const alpha = ctx.globalAlpha
  for (const x of [93, 124, 342, 501, 719, 760, 968, 1160, 1350])
    for (let y = 33; y < 230; y += 2) {
      ctx.globalAlpha = alpha * (night ? 0.05 : 0.125) * S((Math.PI * (y - 33)) / 197)
      d(peach, x - y * 0.52, y, 10 + y * 0.16, 2)
      d(peach, x - y * 0.52 - 9, y, 5, 2)
    }
  ctx.globalAlpha = alpha
}

const bucket = pattern(-8, -17, [
  '......KKK.......',
  '.....KVYVK......',
  '....KV...VK.....',
  '...KV.....VK....',
  '..KV.......VK...',
  '.KYYYYYYYYYYYK..',
  '.KBoGCCGYGoBBK..',
  '.KRRRRRRRRRRRK..',
  '..KLBLRLLRBBK...',
  '..KLBLRLLRBBK...',
  '..KssgggggVVK...',
  '..KLBLRLLRBBK...',
  '..KLBLRLLRBBK...',
  '..KLBLRLLRBBK...',
  '...KssggggVK....',
  '...KBBBBBBBK....',
  '....KKKKKKK.....',
])

function maple(b, x, y, h, side, wood, leaves) {
  const { disk, d, hanging } = b
  const z = R(y) - h
  function limb(knots) {
    bark(
      b,
      knots.map(([a, p, r]) => [x + a * side, z + R(p * h), r]),
      wood,
    )
  }
  limb([
    [-70, 0.15, 2],
    [-53, 0.31, 5],
    [-18, 0.39, 7],
    [1, 0.55, 10],
  ])
  limb([
    [52, 0.03, 2],
    [39, 0.21, 6],
    [6, 0.35, 9],
    [-6, 0.54, 11],
  ])
  limb([
    [-26, 0.02, 7],
    [3, 0.25, 16],
    [-6, 0.53, 14],
    [5, 0.77, 16],
    [0, 0.94, 22],
    [-7, 1.04, 43],
  ])
  limb([
    [8, 0.79, 5],
    [11, 0.91, 8],
    [42, 1, 6],
    [62, 1.05, 1],
  ])
  const knot = R(z + h * 0.59)
  disk(wood[2], x - 9, knot, 5, 9)
  disk(ink, x - 9, knot, 4, 7)
  d(wood[1], x - 9, knot - 3, 1, 6)
  hanging(x - 49 * side, z + R(h * 0.32), 19)
  for (const [u, v, r] of [
    [-57, 0.19, 38],
    [53, 0.11, 36],
    [26, 0.01, 39],
    [-27, 0.05, 48],
    [-7, 0.18, 31],
  ]) {
    foliage(b, x + u * side, z + h * v, r, leaves)
  }
}

function oak(b, ground, wood, leaves) {
  const { line, d, hanging } = b
  // Follow the load-bearing fork all the way out to the rope's actual pivot.
  const { anchorX: x, anchorY: y } = anchor
  for (const [c, w] of [
    [ink, 21],
    [wood[1], 16],
    [wood[2], 6],
    [wood[3], 2],
  ]) {
    line(c, 542, 118, 614, 69, w)
    line(c, 614, 69, 659, 72, w)
    line(c, 659, 72, x - 4, y - 8, w * 0.74)
    line(c, 612, 69, 668, 31, w * 0.6)
    line(c, x - 11, y - 11, x + 32, y - 37, w * 0.39)
  }
  for (let i = -9; i <= 1; i += 3) d(i === -3 ? cream : rose, x + i, y - 9, 2, 15)
  hanging(645, 87, 29)
  for (const [u, v, r] of [
    [690, 34, 37],
    [750, 52, 31],
    [640, 25, 51],
    [588, 45, 39],
  ])
    foliage(b, u, v, r, leaves)
  maple(b, 551, ground(551), 201, 1, wood, leaves)
}

const bend = (j) => R(722 + 26 * S(j / 16))
function brook(b, ground, night) {
  const { d, disk, rnd, rock } = b
  const water = night
    ? ['#25233f', '#34365b', '#4b4561', '#70495e']
    : ['#24203e', '#344262', '#5b5b76', '#a56369']
  // The shaded channel opens toward the low bank beneath the swing.
  for (let j = 0; j < 79; j++) {
    const width = R(6 + 1.68 * j + 3 * S(j / 3))
    const center = bend(j)
    const y = 188 + j
    d(water[0], center - width, y, width * 2)
    for (let i = 0; i < 2 + j / 10; i++) {
      const x = center + (rnd() * 2 - 1) * Math.max(0, width - 13)
      d(water[(i % 3) + 1], x, y, 2 + rnd() * 12)
    }
    for (const sign of [-1, 1]) {
      const x = center + width * sign
      d('#231e36', x - 6, y, 12)
      if (j % 4 === 0) disk('#5a3446', x, y, 6, 2)
    }
  }
  for (const x of [575, 594, 606, 628, 658, 711, 755, 778, 801, 810, 823, 842]) {
    const y = ground(x) - rnd() * 8
    disk(ink, x, y + 5, 22, 7)
    rock(x, y + 3, rnd() * 11 + 7, rnd() * 8 + 6, [ink, '#302440', '#644252', '#a64d46'])
  }
}

const kettle = pattern(-10, -17, [
  '........KKKKK.......',
  '.......KVYYYVK......',
  '......KVK...KVK.....',
  '......KVK.G.KVK.....',
  '......KYYYYYYYK.....',
  '.KK..KGGGRRRRRRK....',
  '.KYG.KKKKKKKKKKK....',
  '..KYGKCCYYGGooLK....',
  '...KGGYGGGoorrLLK...',
  '....KGGYYGGGorLLK...',
  '....KKYYGGGoorLLK...',
  '.....KYYYYGGooLLK...',
  '.....KKLLLLLLLBKK...',
  '......KKKKKKKKKK....',
])

function cabin(b, y, restored, snow) {
  const { d, disk, line, hanging } = b
  d(ink, 1043, y - 52, 146, 66)
  for (let i = 0; i < 12; i++) {
    const v = y - 50 + i * 5
    d('#754052', 1044, v, 144, 4)
    d('#553047', 1110, v, 78, 4)
    d('#a65b54', 1044, v, 64)
    for (const x of [1044, 1108, 1186]) {
      disk(ink, x, v + 1, 3)
      disk('#aa6159', x - 1, v + 1, 2)
      d(peach, x - 2, v)
    }
  }
  d(ink, 1147, y - 101, 16, 38)
  for (let i = 0; i < 6; i++) {
    d('#874555', 1149, y - 100 + i * 6, 9, 5)
    d(rose, 1149, y - 100 + i * 6, 3, 4)
  }
  d(ink, 1144, y - 104, 22, 6)
  d(snow ? cream : rose, 1145, y - 104, 20, 2)
  roof(b, 1069, y - 88, 34, 36, 93, snow)
  casement(b, 1069, y - 62, restored)
  for (const x of [1131, 1164]) {
    casement(b, x, y - 30, restored)
    d(ink, x - 11, y - 39, 4, 18)
    d(ink, x + 8, y - 39, 4, 18)
  }
  d(ink, 1057, y - 34, 25, 36)
  for (let i = 0; i < 5; i++) d('#543044', 1059 + i * 4, y - 32, 3, 33)
  d(rose, 1054, y - 35, 31, 2)
  d(peach, 1076, y - 16, 2, 2)
  if (restored) {
    line(peach, 1130, y - 79, 1143, y - 66)
    line(rose, 1135, y - 79, 1148, y - 66, 2)
  } else {
    d(ink, 1126, y - 78, 16, 5)
    d(ink, 1130, y - 73, 18, 5)
    d(ink, 1137, y - 68, 10, 5)
    line(red, 1125, y - 78, 1138, y - 64, 2)
    line(rose, 1133, y - 78, 1148, y - 63)
    line(red, 1053, y - 25, 1082, y - 12, 4)
    line(rose, 1053, y - 25, 1082, y - 12)
    hanging(1053, y - 50, 28)
    hanging(1175, y - 50, 17)
  }
}

function porch(b, y, restored) {
  const { d, line } = b
  for (const x of [1101, 1184]) {
    d(ink, x - 2, y - 47, 5, 48)
    d(rose, x - 1, y - 46, 1, 46)
  }
  d(ink, 1096, y - 50, 97, 6)
  d(rose, 1096, y - 50, 96)
  for (const x of [1102, 1123, 1143, 1164]) {
    line(ink, x, y - 45, x + 9, y - 41, 2)
    line(ink, x + 9, y - 41, x + 20, y - 45, 2)
    if (restored) {
      d(peach, x + 8, y - 41, 4, 5)
      d(cream, x + 9, y - 40, 2, 3)
      halo(b, x + 9, y - 39, 11)
    }
  }
  d(ink, 1115, y - 15, 53, 5)
  d(peach, 1116, y - 15, 51)
  for (const x of [1118, 1162]) d(ink, x, y - 12, 4, 14)
  if (restored) {
    kettle(b, 1129, y - 12)
    for (const x of [1139, 1148, 1157]) {
      d(cream, x, y - 20, 5, 5)
      d(peach, x + 4, y - 19, 3, 3)
    }
  } else bucket(b, 1133, y - 15)
}

export function woodland(b, { ground, night, restored, season }) {
  const snow = season === 'winter'
  const leaves = night
    ? ['#291933', '#4b203c', '#7b3446', '#b96654']
    : ['#421e36', '#832438', season === 'spring' ? '#c74a53' : '#bc4135', snow ? '#e2c9d4' : '#f58c47']
  const wood = night
    ? [ink, '#251f38', '#46304b', '#81435a']
    : ['#1c182e', '#352137', '#6a3545', '#bd5a44']
  brook(b, ground, night)
  for (const [x, h] of [
    [98, 153],
    [129, 175],
    [170, 96],
    [293, 195],
    [463, 143],
    [833, 136],
    [895, 161],
    [1044, 192],
    [1193, 132],
    [1312, 188],
    [1342, 129],
  ]) {
    b.pine(x, ground(x) + 3, h, night ? '#1b1c34' : '#29203b', night ? '#3f3050' : '#66354b')
  }
  for (const [x, h, side] of [
    [25, 211, 1],
    [213, 151, -1],
    [397, 217, 1],
    [849, 145, -1],
    [958, 213, 1],
    [1245, 156, 1],
    [1419, 202, -1],
  ]) {
    maple(b, x, ground(x), h, side, wood, leaves)
  }
  oak(b, ground, wood, leaves)
  const shrubs = [ink, '#331d37', leaves[1], leaves[2]]
  for (const x of [
    8, 68, 137, 166, 217, 361, 409, 476, 541, 594, 844, 878, 919, 974, 1034, 1236, 1261, 1322, 1390,
    1427,
  ])
    foliage(b, x, ground(x) + 1, 14 + R(b.rnd() * 16), shrubs)
  const y = ground(1120)
  cabin(b, y, restored, snow)
  porch(b, y, restored)
  footing(b, ground, 1043, 1188, y - 1)
}

export function hearth({ ctx, d, disk }, { t, ox, W, restored, ground, season }) {
  const alpha = ctx.globalAlpha
  if (restored && ox < 1210 && ox + W > 1110) {
    for (let i = 0; i < 8; i++) {
      const age = (i / 8 + t * 0.21) % 1
      ctx.globalAlpha = alpha * 0.4 * (1 - age)
      disk(
        '#dec1b7',
        1155 - ox + 32 * age * age + S(age * 11 + t) * 5,
        ground(1120) - 106 - age * 64,
        2 + age * 6,
        2 + age * 4,
      )
      d(cream, 1123 - ox + S(i + t * 2) * 2, ground(1120) - 24 - age * 14, 2, 2)
    }
    ctx.globalAlpha = alpha
  }
  for (let i = 0; i < 19; i++) {
    const j = 25 + ((i * 11) % 48)
    const x = bend(j) + j * S(i * 7) - ox
    if (x >= -14 && x < W + 6) d('#daac9d87', x + 6 * S(i + t), 188 + j, 4 + 4 * S(t + i * 3))
  }
  for (let j = 0; j < 60; j++) {
    const u = ((j * 113) % 1440) - ox
    if (u < -32 || u > W + 14) continue
    const age = (j * 0.618 + t * (0.093 + 0.025 * S(j))) % 1
    const x = u + 22 * age + 10 * S(t + j * 3),
      y = 42 + age * 163 + S(j) * 18
    const c = season === 'winter' ? cream : j % 3 ? rose : '#ffb35f'
    d(c, x, y, 2 + S(j + t * 4))
    d(c, x + S(t * 3 + j) * 2, y + 1)
  }
}
