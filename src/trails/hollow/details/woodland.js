import { ink, peach, cream } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { mushroom } from './reef.js'
import { star } from '../../../interiors/details.js'

const S = Math.sin

function bank(b, floor, snow) {
  const { d, rnd, hanging } = b
  const { left, right, y } = floor
  const bottom = y === 0
  if (bottom) d(ink, left, y, right - left + 1, 450)
  for (let x = left; x <= right; x++) {
    const depth = 19 + 4 * S(x * 0.16) + 9 * S(x * 0.041)
    d(ink, x, y, 1, depth + 6)
    d(snow ? '#374062' : '#552f40', x, y, 1, depth)
    d(snow ? '#6993b9' : '#8a4d42', x, y, 1, depth * 0.54)
    d(snow ? '#a4d4ee' : '#448266', x, y, 1, 6 + rnd() * 5)
    d(snow ? '#e2f6ff' : '#a2d676', x, y, 1, 3 + rnd() * 2)
    if (!snow && rnd() < 0.13) {
      for (let j = -1; j < 2; j++) b.line('#77a361', x, y - 1, x + j * 4, y - 4 - rnd() * 7)
      if (rnd() < 0.4) d(peach, x - 1, y - 8, 3, 2)
    }
    if (snow && x % 7 === 0) {
      const n = 4 + rnd() * 16
      for (let j = 0; j < n; j++)
        d(j < n * 0.5 ? '#7baecc' : '#b9e3ff', x, y + 6 + j, 1 + 3 * (1 - j / n))
    }
    if (!snow && x % 31 === 0) hanging(x, y + 10, 15 + rnd() * 29)
  }
}

function crown({ disk, d, rnd }, x, y) {
  for (let i = 0; i < 12; i++) {
    const a = x + rnd() * 88 - 44,
      z = y - 26 * rnd()
    disk('#12273a', a, z, 28, 19)
    disk('#20504d', a, z - 5, 26, 16)
    disk('#33775b', a, z - 10, 22, 10)
    for (let j = 0; j < 7; j++)
      d(j % 2 ? '#86ad60' : '#539259', a - 18 + 36 * rnd(), z - 11 - rnd() * 8, 5, 2)
  }
}
const pods = [
  [98, -104],
  [198, -61],
  [315, -87],
  [357, -54],
  [236, -214],
  [415, -247],
  [476, -209],
]
export function glade(b, { floors: [low, high] }) {
  const { d, disk, line, rnd, pine, hanging } = b
  d('#142338', -180, -400, 1040, 850)
  for (let x = -160; x < 840; x += 28) {
    pine(x, 10, 145 + rnd() * 236, '#1d3b43', '#316155')
    d('#142738', x - 4, -400, 8, 420)
  }
  for (const x of [-32, 147, 283, 474, 604]) {
    const large = x === 283
    const w = large ? 49 : 18
    for (let j = 0; j < 400; j++) {
      const bend = 13 * S(j * 0.025 + x)
      const a = x + bend
      const r = w + Math.max(0, 54 - j) * 0.68 + 4 * S(j * 0.07)
      d('#211c33', a - r, -j, 2 * r + 1)
      for (let i = -3; i <= 3; i++) {
        const u = a + i * r * 0.25 + 4 * S(i + j * 0.076)
        d(i % 2 ? '#48273c' : '#603241', u, -j, r * 0.18)
        if (S(i * 5 + j * 0.1) > -0.4) d('#985042', u, -j, 2)
      }
    }
    for (const s of [-1, 1]) {
      const fork = large ? -141 : -170 + Math.round(S(x + s) * 24)
      for (const y of [-277 + Math.round(S(x) * 27), fork]) {
        line('#231e34', x - 10, y + 56, x + s * 76, y - 14, 22)
        line('#643443', x - 6, y + 57, x + s * 72, y - 11, 13)
        line('#995344', x, y + 56, x + s * 70, y - 9, 3)
        crown(b, x + s * 69, y - 11)
        hanging(x + s * 62, y - 11, 26 + 42 * rnd())
      }
      for (let j = 0; j < 3; j++) {
        const u = x + s * (28 + 17 * j)
        line('#231d31', x - 6, -63 + j * 13, u, -16, 17)
        line('#774043', x, -59 + j * 13, u, -9, 7)
        line('#b7694a', x, -59 + j * 13, u, -9, 2)
      }
    }
    crown(b, x, -347)
  }
  for (const y of [-69, -217]) {
    disk('#a05644', 277, y, 29, 33)
    disk(ink, 277, y - 2, 25, 30)
    disk('#1a3540', 279, y + 2, 20, 25)
    for (let i = 0; i < 8; i++) d('#895040', 249 + 7 * i, y + 21 + S(i) * 2, 11, 3)
  }
  for (const [x, y] of pods) {
    const start = y < -144 ? -286 : -144
    d('#748756', x, start, 1, y - start)
    disk(ink, x, y, 8, 13)
    disk('#557341', x, y, 7, 11)
    disk('#c19a44', x, y + 2, 5, 8)
    d('#ffd978', x - 2, y, 3, 5)
  }
  for (const [x, y] of [
    [118, 0],
    [199, 0],
    [332, 0],
    [474, 0],
    [349, -144],
    [419, -144],
  ]) {
    mushroom(b, x, y, 8)
    mushroom(b, x + 11, y, 5)
    mushroom(b, x - 9, y, 4)
  }
  // The outer trunks branch under the bank. The old oak carries its middle.
  for (const x of [147, 474])
    for (const s of [-1, 1]) {
      const end = Math.max(high.left + 14, Math.min(high.right - 14, x + s * 68))
      line('#211c33', x, high.y + 82, end, high.y + 17, 15)
      line('#643443', x, high.y + 80, end, high.y + 17, 9)
      line('#995344', x, high.y + 78, end, high.y + 15, 3)
    }
  for (const floor of [low, high]) bank(b, floor, false)
}

export function gladeLife(b, t, lit) {
  const { disk, d, ctx } = b
  for (const [x, y] of pods) {
    if (lit) {
      disk('#f8ce60', x, y, 6, 9)
      disk(cream, x, y - 1, 4, 6)
      emit(ctx, x, y, 56, 0xeeff78)
    }
    for (let i = 0; i < (lit ? 8 : 3); i++) {
      const u = x + S(t + x + i * 8) * 29,
        v = y + S(0.7 * t + y + i) * 21
      d(S(t * 3 + i) > 0 ? cream : '#c1f06d', u, v, 2, 2)
    }
  }
  // The owl keeps watch over the lower hollow and follows the fireflies upstairs.
  const x = 277 + 2 * S(t),
    y = (lit ? -218 : -70) + S(t * 2)
  disk('#452536', x, y + 8, 15, 14)
  disk('#cf7548', x, y + 8, 11, 13)
  for (const side of [-1, 1]) {
    const u = x + side * 7
    for (let j = 0; j < 8; j++) d('#a75242', u + side * (7 - j * 0.6) - j * 0.6, y - 16 + j, j + 2)
    disk('#93453f', u, y, 9)
    disk('#f4b568', u, y, 7)
    disk(ink, u, y, 4, S(t * 2) > 0.94 ? 1 : 5)
    d(cream, u - 2, y - 2, 2, 2)
    d(peach, u - 3, y + 20, 6, 3)
  }
  d(peach, x - 2, y + 3, 5, 3)
  d('#da7a49', x - 1, y + 6, 3, 2)
}

export function den(b, { floors: [low, high] }) {
  const { d, disk, pine, rnd, rock } = b
  d('#131d3a', -180, -400, 1040, 850)
  for (let i = 0; i < 350; i++) d('#a1c6db', rnd() * 1040 - 180, -rnd() * 396)
  for (let x = -180; x < 860; x++) {
    const y = -298 + 28 * S(x * 0.02) + 12 * S(x * 0.032),
      h = 53 + 25 * S(x * 0.061)
    d('#1e465e', x, y - h, 1, h)
    d('#327586', x, y - h * 0.45, 1, h * 0.45)
    d('#67adac', x, y - 4 - rnd() * 4, 1, 6)
    const ridge = -169 - 62 * Math.abs(S(x * 0.018)) + 16 * S(x * 0.077) + 5 * rnd()
    d('#384772', x, ridge, 1, 20 - ridge)
    d('#6e94bb', x, ridge, 1, 21 + 16 * S(x * 0.092))
    d('#b6d6ed', x, ridge, 1, 8 + rnd() * 4)
  }
  for (let x = -133; x < 788; x += 28) pine(x, 10, 95 + rnd() * 113, '#1b304e', '#6993b3')
  for (const x of [-22, 169, 513, 635]) {
    for (let j = 0; j < 6; j++) {
      const y = -j * 28
      const w = 35 + 20 * rnd(),
        u = x + rnd() * 12 - 6
      rock(u, y, w, 36, [ink, '#2b3859', '#547398', '#9bbacf'])
      for (let i = 0; i < 17; i++) {
        const a = u - w * 0.75 + rnd() * 1.5 * w
        const z = y - 26 + rnd() * 18
        d('#4c6386', a, z, 2 + rnd() * 7, 3)
      }
      disk('#b7d8ef', u, y - 36, w * 0.74, 5)
    }
  }
  // A fieldstone stove, with a flue through the shelf above.
  d(ink, 275, -235, 39, 149)
  for (let j = 0; j < 14; j++) {
    const y = -230 + j * 10
    d('#505374', 277, y, 35, 9)
    d('#81839a', 277, y, 8, 9)
    d(ink, 288 + (j % 2) * 10, y, 2, 10)
  }
  disk('#dbf1fc', 294, -237, 25, 6)
  for (let j = 0; j < 6; j++) {
    const w = 57 - j * 4
    d(ink, 294 - w, -16 - j * 16, w * 2, 16)
    d('#684456', 296 - w, -15 - j * 16, w * 2 - 4, 14)
    d('#a17169', 296 - w, -15 - j * 16, w * 2 - 4, 3)
    for (let k = -1; k <= 1; k++) d(ink, 288 + k * 23 + (j % 2) * 12, -15 - j * 16, 2, 14)
  }
  disk(ink, 294, -32, 32)
  d(ink, 262, -32, 65, 32)
  for (let j = 0; j < 4; j++) d('#a05749', 267 + j * 5, -9 - j * 5, 48 - j * 8, 4)
  for (const x of [205, 379]) {
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4 - i; j++) {
        const u = x + 12 * j - 18 + i * 6,
          v = -6 - i * 11
        disk(ink, u, v, 7)
        disk('#92534d', u, v, 5)
        disk('#e1a161', u, v, 3)
        d('#804247', u - 1, v, 3)
      }
    disk('#effbff', x, -45, 12, 3)
  }
  for (let x = -130; x < 780; x += 19) {
    const depth = 21 + 16 * S(x * 0.021) + 34 * rnd()
    rock(x, -366 + depth, 33, 102, [ink, '#293453', '#557296', '#bed7f1'])
    for (let i = 0; i < 16; i++) d('#87b4d0', x - 8, -366 + depth + i, 4 - i / 5, 1)
  }
  for (const floor of [low, high]) bank(b, floor, true)
}

export function denLife(b, t, lit) {
  const { d, disk, ctx } = b
  for (let i = 0; i < 61; i++)
    d('#dbf6ff', ((i * 97) % 720) - 65 + 7 * S(t + i), ((t * 16 + i * 53) % 364) - 364, 1 + (i % 2))
  if (lit) {
    for (let i = -3; i <= 3; i++) {
      const h = 31 - i * i * 2 + 7 * S(t * 6 + i)
      d('#d85e3b', 290 + i * 6, -10 - h, 8, h)
      d('#ffbc57', 291 + i * 6, -7 - h * 0.74, 6, h * 0.74)
    }
    star(b, 294, -23, 7)
    emit(ctx, 294, -25, 107, 0xff943c, 1.65)
    for (let i = 0; i < 5; i++)
      disk('#8fb0cd', 294 + S(t + i) * 7, -250 - ((t * 13 + 13 * i) % 65), 4 + i, 3)
  }
  // Snow fox with a curled brush. Once warm it pads along the ledge.
  const x = lit ? 373 + 44 * S(t * 0.5) : 352,
    dir = lit && Math.cos(t * 0.5) < 0 ? -1 : 1
  const y = -144 - (lit ? 13 + Math.abs(S(t * 6)) * 2 : 8)
  for (const i of [-1, 1]) d('#89a5c7', x + 9 * i + (lit ? S(t * 6) * i * 3 : 0), y, 5, -144 - y)
  disk('#aed3ea', x, y, 17, 8)
  disk('#eefaff', x, y - 2, 15, 6)
  const u = x + dir * 14,
    v = y - (lit ? 9 : 1)
  for (let j = 0; j < 9; j++) for (const s of [-1, 1]) d('#edfaff', u + 6 * s - j / 2, v - 14 + j, j + 1)
  disk('#e8f8ff', u, v, 10, 8)
  d(ink, u + 4 * dir, v - 1, 3, lit ? 3 : 1)
  d(ink, u + dir * 10, v + 3, 3, 2)
  disk('#90b6da', x - dir * 19, y + S(t * 3) * 2, 12, 6)
  disk(cream, x - dir * 28, y - 2 + S(t * 3) * 2, 5, 4)
}
