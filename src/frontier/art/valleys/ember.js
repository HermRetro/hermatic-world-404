import { ink, rose, red, peach, cream } from '../../../brush.js'
import { bark, casement, roof } from './detail.js'

const S = Math.sin,
  R = Math.round

export function grove({ d, disk, pine, rnd, ctx }, { W, H, night }) {
  const hills = night
    ? ['#393858', '#2c2b4b', '#21233e', '#191931']
    : ['#965469', '#743f59', '#502f49', '#32233c']
  for (let i = 0; i < 4; i++) {
    const c = hills[i]
    for (let x = 0; x < W; x += 4) {
      const y = R(158 + i * 21 + 15 * S(x * 0.016 + i) + 5 * S(x * 0.039))
      d(c, x, y, 4, H - y)
      if (i === 0 && rnd() < 0.34) pine(x, y + 8, rnd() * 48 + 14, c)
      if (i > 0) disk(c, x, y, 4 + rnd() * 7, 5 + rnd() * 7)
    }
    if (i === 0) continue
    for (let x = 0; x < W; x += R(26 + rnd() * 80)) {
      const y = R(39 + i * 19 + rnd() * 84),
        w = 2 + i * 2
      d(c, x, y, w, 225 - y + i * 15)
      for (let j = 0; j < 6; j++)
        disk(c, x + R(rnd() * 58) - 24, y + R(rnd() * 21), 14 + rnd() * 20, 14 + rnd() * 18)
    }
  }
  const alpha = ctx.globalAlpha
  for (const x of [77, 113, 288, 502, 726, 788, 954, 1160, 1350])
    for (let y = 53; y < 218; y += 2) {
      ctx.globalAlpha = alpha * (night ? 0.05 : 0.105) * S((Math.PI * (y - 53)) / 166)
      d(peach, x - y * 0.52, y, 10 + y * 0.16, 2)
      d(peach, x - y * 0.52 - 9, y, 5, 2)
    }
  ctx.globalAlpha = alpha
}

function leaves({ d, disk, rnd }, x, y, w, colors) {
  const [shade, base, rim, sun] = colors
  const h = R(w * 0.55)
  disk(shade, x, y, w, h)
  for (let j = 0; j < 13; j++) {
    const a = (j * Math.PI) / 6.5,
      u = R(x + w * 0.8 * Math.cos(a)),
      v = R(y + h * 0.78 * S(a))
    const r = R(w * (0.16 + rnd() * 0.21))
    disk(shade, u, v, r, r * 0.72)
    disk(base, u - 2, v - 3, r * 0.93, r * 0.59)
    if (j > 6 || j === 0) disk(rim, u - 3, v - r * 0.36, r * 0.91, r * 0.36)
    for (let k = 0; k < 10; k++) {
      const dx = R((rnd() - 0.5) * r * 2),
        dy = R((rnd() - 0.5) * r * 1.53)
      d(dy > 0 ? base : rnd() < 0.66 ? rim : sun, u + dx, v + dy, 1 + rnd() * 3, 1 + rnd())
    }
  }
  disk(base, x, y - h * 0.3, w * 0.78, h * 0.65)
  for (let i = 0; i < w; i++) {
    const u = x + w * (rnd() - 0.5) * 1.46,
      v = y - h * rnd() * 0.74
    d(i % 5 ? rim : sun, u, v, 1 + rnd() * 4, 1 + rnd())
    if (i % 3) d(rim, u - 2, v + 2, 3)
  }
}

function maple(b, x, y, h, side, colors, night) {
  const { d, disk, hanging } = b
  const wood = night
    ? [ink, '#26213b', '#513048', '#81435a']
    : ['#20192f', '#3e2438', '#773d46', '#ce6c4f']
  const z = y - h
  const limb = (knots) =>
    bark(
      b,
      knots.map(([u, v, r]) => [x + u * side, z + R(h * v), r]),
      wood,
    )
  limb([
    [-65, 0.17, 2],
    [-46, 0.33, 6],
    [-23, 0.38, 8],
    [-4, 0.55, 10],
  ])
  limb([
    [52, 0.03, 2],
    [41, 0.22, 5],
    [12, 0.37, 9],
    [4, 0.6, 11],
  ])
  limb([
    [-22, 0, 7],
    [1, 0.24, 15],
    [7, 0.5, 17],
    [-6, 0.72, 15],
    [0, 0.91, 21],
    [10, 1.06, 42],
  ])
  limb([
    [4, 0.77, 4],
    [6, 0.91, 8],
    [-32, 1.02, 10],
    [-55, 1.08, 1],
  ])
  const knot = R(y - h * (0.27 + b.rnd() * 0.19))
  disk(wood[2], x - 3, knot, 6, 10)
  disk(wood[0], x - 2, knot, 5, 8)
  d(wood[1], x - 4, knot - 3, 1, 6)
  hanging(x - 43 * side, z + R(h * 0.31), 24)
  leaves(b, x - 61 * side, z + R(h * 0.18), 38 + R(b.rnd() * 18), colors)
  leaves(b, x + 54 * side, z + R(h * 0.09), 38 + R(b.rnd() * 23), colors)
  leaves(b, x - 6 * side, z - 5, 68, colors)
}

function cabin(b, y, restored, snow) {
  const { d, disk, line, hanging } = b
  d(ink, 1055, y - 52, 134, 66)
  for (let i = 0; i < 12; i++) {
    const v = y - 50 + i * 5
    d('#754052', 1056, v, 132, 4)
    d('#553047', 1110, v, 78, 4)
    d('#a65b54', 1056, v, 52)
    for (const x of [1056, 1108, 1186]) {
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
  roof(b, 1082, y - 88, 35, 36, 78, snow)
  casement(b, 1082, y - 62, restored)
  for (const x of [1131, 1164]) {
    casement(b, x, y - 30, restored)
    d(ink, x - 11, y - 39, 4, 18)
    d(ink, x + 8, y - 39, 4, 18)
  }
  d(ink, 1070, y - 34, 25, 36)
  for (let i = 0; i < 5; i++) d('#543044', 1072 + i * 4, y - 32, 3, 33)
  d(rose, 1067, y - 35, 31, 2)
  d(peach, 1089, y - 16, 2, 2)
  if (restored) {
    line(peach, 1130, y - 79, 1143, y - 66)
    line(rose, 1135, y - 79, 1148, y - 66, 2)
  } else {
    d(ink, 1126, y - 78, 16, 5)
    d(ink, 1130, y - 73, 18, 5)
    d(ink, 1137, y - 68, 10, 5)
    line(red, 1125, y - 78, 1138, y - 64, 2)
    line(rose, 1133, y - 78, 1148, y - 63)
    line(red, 1066, y - 25, 1095, y - 12, 4)
    line(rose, 1066, y - 25, 1095, y - 12)
    hanging(1053, y - 50, 28)
    hanging(1175, y - 50, 17)
  }
}

export function woodland(b, { ground, night, restored, season }) {
  const snow = season === 'winter'
  const colors = night
    ? ['#301e38', '#50233f', '#773345', '#bd6353']
    : ['#51213a', '#943243', season === 'spring' ? '#d65b60' : '#d85a37', snow ? '#d8cdd9' : '#ffab57']
  for (const [x, h, side] of [
    [32, 196, 1],
    [232, 136, -1],
    [395, 219, 1],
    [539, 160, -1],
    [870, 163, 1],
    [962, 210, -1],
    [1252, 148, 1],
    [1412, 201, -1],
  ])
    maple(b, x, ground(x), h, side, colors, night)
  cabin(b, ground(1120), restored, snow)
  const shrubs = [ink, '#352037', colors[1], colors[2]]
  for (const x of [
    8, 62, 143, 227, 273, 300, 362, 430, 492, 550, 619, 654, 793, 831, 905, 989, 1020, 1206, 1244, 1313,
    1364, 1428,
  ])
    leaves(b, x, ground(x) + 2, 18 + R(b.rnd() * 22), shrubs)
}

export function hearth({ ctx, d, disk }, { t, ox, W, restored, ground, season }) {
  const alpha = ctx.globalAlpha
  if (restored && ox < 1210 && ox + W > 1140) {
    for (let i = 0; i < 9; i++) {
      const age = (i / 9 + t * 0.21) % 1
      ctx.globalAlpha = alpha * 0.35 * (1 - age)
      disk(
        '#dec1b7',
        1155 - ox + 32 * age * age + S(age * 11 + t) * 5,
        ground(1120) - 107 - age * 64,
        2 + age * 6,
        2 + age * 4,
      )
    }
    ctx.globalAlpha = alpha
  }
  for (let j = 0; j < 76; j++) {
    const age = (j * 0.618 + t * (0.093 + 0.025 * S(j))) % 1
    const x = ((j * 113) % 1440) - ox + 22 * age + 10 * S(t + j * 3)
    if (x < -4 || x > W + 4) continue
    const y = 42 + age * 163 + S(j) * 18
    const c = season === 'winter' ? cream : j % 3 ? rose : '#ffb35f'
    d(c, x, y, 2 + S(j + t * 4))
    d(c, x + S(t * 3 + j) * 2, y + 1)
  }
}
