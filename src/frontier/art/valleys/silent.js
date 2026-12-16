import { ink, plum, peach, cream, rose } from '../../../brush.js'
import { halo, footing } from './detail.js'

const S = Math.sin,
  C = Math.cos,
  R = Math.round
const copper = '#c48169',
  patina = '#426175',
  silver = '#a8d6dd'

export function skyline({ d, disk, rnd }, { W, H, night }) {
  const city = night ? ['#323961', '#242b50', '#1b213f'] : ['#765778', '#534368', '#343050']
  // Only the tallest cupolas break the line of the ridge.
  for (const [x, r, y] of [
    [87, 32, 101],
    [244, 44, 118],
    [520, 28, 89],
    [692, 25, 117],
    [989, 47, 107],
    [1340, 38, 103],
  ]) {
    const c = city[0],
      light = night ? '#424772' : '#99627b'
    d(c, x - r, y, r * 2, 113)
    disk(c, x, y, r, r * 1.1)
    d(c, x - 3, y - r - 12, 7, 23)
    d(c, x, y - r - 25, 1, 23)
    for (let k = -2; k <= 2; k++) {
      const u = x + (k * r) / 3
      d(light, u - 2, y + 10, 4, 19)
      disk(light, u, y + 10, 2, 5)
    }
    d(light, x - r - 2, y, 2 * r + 4, 2)
  }
  // The old city steps down from domed observatories to a forest of chimneys.
  for (const [i, c] of city.entries()) {
    for (let x = -14; x < W;) {
      const w = R(11 + rnd() * 30),
        h = R(123 + i * 39 + S(x * 0.018 + i) * 29 + rnd() * 24)
      d(c, x, h, w + 3, H - h)
      if (i === 0 && w > 36) {
        disk(c, x + w / 2, h, w / 2, w * 0.65)
        d(c, x + w / 2 - 1, h - w * 0.8, 3, w * 0.8)
        d(c, x + w / 2, h - w, 1, w)
      } else if (w < 20) {
        for (let j = 0; j < 28; j++) d(c, x + w * 0.5 - (j * w) / 56, h - 27 + j, 1 + (w * j) / 28)
        d(c, x + w * 0.5, h - 38, 1, 18)
      } else {
        d(c, x - 2, h - 3, w + 6, 4)
        d(c, x + 4, h - 11, 3, 11)
        d(c, x + 9, h - 8, 4, 8)
      }
      for (let v = h + 5; v < 230; v += 10)
        for (let u = 3; u < w - 3; u += 6)
          if (rnd() < 0.25)
            d(night && rnd() < 0.18 ? peach : i ? city[i - 1] : '#9b6c85', x + u, v, 2, 3)
      x += w
    }
  }
}

function lancet({ d }, x, y, h, lit) {
  d(ink, x - 4, y, 9, h)
  for (let i = -3; i <= 3; i++) {
    const j = Math.abs(i)
    d(ink, x + i, y - 5 + j, 1, 6)
    if (i) d(lit ? (i < 0 ? '#ffe698' : '#e98c66') : '#3c3959', x + i, y - 3 + j, 1, h - 1 - j)
  }
  d(ink, x - 3, y + 3, 7)
  d('#895970', x - 5, y + h, 11)
}

function mansard(b, x, y, w, h, snow) {
  const { d, rnd } = b
  const chimney = x + w * 0.63
  d(ink, chimney, y - h - 16, 11, h + 16)
  d('#79475d', chimney + 1, y - h - 14, 6, h + 14)
  d(ink, chimney - 2, y - h - 17, 15, 4)
  d(snow ? silver : copper, chimney - 1, y - h - 17, 13)
  for (let i = 0; i <= h; i++) {
    const cut = R(14 * (1 - i / h) ** 0.8)
    d(ink, x + cut - 3, y - h + i, w - 2 * cut + 6, 4)
    d(i % 5 ? '#35435f' : '#282945', x + cut - 1, y - h + i, w * 0.74 - cut)
    d(i % 5 ? patina : '#2c364f', x + cut, y - h + i, 7)
    if (i % 5 === 1)
      for (let u = 12; u < w * 0.67 - cut - 4; u += 6) d('#495774', x + cut + u, y - h + i, 3)
    d(snow ? silver : copper, x + cut - 2, y - h + i, 2)
  }
  d(snow ? silver : copper, x + 11, y - h, w - 21, 2)
  if (h >= 24) {
    for (let u = x + 21; u < x + w - 11; u += 32) {
      for (let j = 0; j < 11; j++) d(ink, u - j, y - 22 + j, 2 * j + 1)
      d(ink, u - 8, y - 11, 17, 11)
      lancet(b, u, y - 11, 8, rnd() < 0.3)
    }
  }
}

function terrace(b, x, w, height, rise, ground, snow, restored) {
  const { d, rnd, disk } = b
  const sill = R(Math.min(ground(x), ground(x + w), ground(x + w / 2))) - 2
  const y = sill - height
  const stone = x % 3 === 0 ? '#493350' : x % 3 === 1 ? '#383254' : '#593750'
  d(ink, x, y, w, height)
  d(stone, x + 2, y, w - 5, height)
  d('#704456', x + 3, y, 3, height)
  d('#352942', x + w - 14, y, 12, height)
  for (let v = y + 11; v < sill - 42; v += 26) {
    for (let u = x + 14; u < x + w - 7; u += 15) {
      const lit = rnd() < (restored ? 0.42 : 0.19)
      lancet(b, u, v, 11, lit)
    }
    d(ink, x - 1, v + 15, w + 3, 3)
    d('#855266', x, v + 15, w * 0.68)
  }
  // A recessed arched street door, fanlight and stone lintel.
  const u = x + w - 19,
    v = sill - 26
  disk(ink, u, v, 11)
  disk('#864657', u, v, 9)
  disk(restored ? peach : '#413c59', u, v, 7)
  d(ink, u - 11, v, 23, 27)
  for (let j = 0; j < 4; j++) d('#573048', u - 8 + j * 4, v + 2, 3, 24)
  d(copper, u + 4, v + 13, 2, 2)
  for (let a = x + 15; a < u - 13; a += 15) lancet(b, a, v + 5, 15, rnd() < 0.36)
  mansard(b, x, y, w, rise, snow)
  footing(b, ground, x, x + w, sill)
}

function gear({ d, disk, line }, x, y, r, angle, metal) {
  for (let i = 0; i < 12; i++) {
    const a = angle + (i * Math.PI) / 6
    d(metal, x + r * C(a) - 1, y + r * S(a) - 1, 3, 3)
  }
  disk(metal, x, y, r - 1)
  disk(ink, x, y, r - 3)
  for (let i = 0; i < 3; i++) {
    const a = angle + (i * Math.PI) / 3,
      u = (r - 2) * C(a),
      v = (r - 2) * S(a)
    line(metal, x - u, y - v, x + u, y + v)
  }
  disk(metal, x, y, 2)
  d(ink, x, y)
}

function watch(b, x, y, r) {
  const { d, disk, line } = b
  disk(ink, x, y, r + 2)
  disk(copper, x, y, r)
  disk(ink, x, y, r - 2)
  disk('#d99471', x, y, r - 3)
  disk('#ffdf9a', x, y, r - 4)
  for (let i = 0; i < 12; i++)
    d(plum, x + (r - 4) * C((i * Math.PI) / 6), y + (r - 4) * S((i * Math.PI) / 6))
  line(ink, x, y, x - r * 0.33, y - r * 0.21)
  line(ink, x, y, x + r * 0.23, y - r * 0.51)
}

function shop(b, ground, restored, snow) {
  const { d, line, disk } = b,
    y = R(ground(240)) - 5
  terrace(b, 146, 114, 104, 34, ground, snow, restored)
  // Paired chains carry a pocket watch sign over the pavement.
  d(ink, 239, y - 88, 63, 6)
  d(copper, 240, y - 88, 61)
  line(ink, 258, y - 65, 276, y - 86, 3)
  for (const x of [273, 293]) d(copper, x, y - 85, 1, 17)
  disk(ink, 283, y - 82, 8)
  disk(copper, 283, y - 82, 6)
  disk(ink, 283, y - 82, 4)
  watch(b, 283, y - 60, 18)
  d(ink, 143, y - 52, 119, 54)
  d('#713f50', 146, y - 50, 111, 50)
  d(ink, 150, y - 38, 28, 40)
  d('#443149', 152, y - 36, 24, 37)
  d(restored ? cream : rose, 155, y - 32, 18, 13)
  d(ink, 164, y - 32, 2, 13)
  d(peach, 171, y - 13, 2, 2)
  d(ink, 181, y - 39, 73, 37)
  for (const x of [193, 218, 242]) {
    d('#764250', x - 9, y - 33, 18, 28)
    d(ink, x - 6, y - 22, 12, 16)
    d(copper, x, y - 20, 1, 11)
    disk(restored ? peach : copper, x, y - 10, 3)
    watch(b, x, y - 28, 8)
  }
  for (let j = 0; j < 8; j++) {
    const u = 140 + j * 16,
      c = j % 2 ? '#783747' : '#bf6359'
    d(ink, u, y - 55, 17, 12)
    d(c, u + 1, y - 54, 15, 9)
    d(j % 2 ? rose : peach, u + 1, y - 54, 15)
    disk(ink, u + 8, y - 44, 8, 5)
    disk(c, u + 8, y - 45, 7, 4)
  }
  if (restored) halo(b, 218, y - 23, 46)
}

function foundry(b, ground) {
  const { d, line, disk } = b
  const y = R(ground(455)) - 2
  // A fixed axle and a block and tackle hold two castings over the workbench.
  for (const x of [366, 424, 487]) {
    d(ink, x - 4, y - 68, 10, ground(x) - y + 69)
    d('#57314a', x - 2, y - 66, 6, ground(x) - y + 66)
    d(rose, x - 2, y - 66, 2, ground(x) - y + 66)
    line(ink, x - 1, y - 38, x + (x > 400 ? -22 : 22), y - 65, 4)
  }
  d(ink, 352, y - 71, 149, 9)
  d(copper, 353, y - 71, 148, 2)
  d('#74475b', 353, y - 68, 147, 3)
  for (const [x, h] of [
    [393, 25],
    [454, 18],
  ]) {
    disk(ink, x, y - 65, 7)
    gear(b, x, y - 65, 5, 0, copper)
    for (const u of [-4, 4]) d(rose, x + u, y - 61, 1, h)
    bell(b, x, y - 62 + h, 13, false)
  }
  d(ink, 471, y - 26, 50, 8)
  d(copper, 471, y - 26, 50)
  for (const x of [476, 513]) d(ink, x - 3, y - 20, 7, ground(x) - y + 20)
  gear(b, 486, y - 37, 10, 0, copper)
  gear(b, 505, y - 34, 7, 0.22, patina)
}

function bell({ d, disk }, x, y, r, lit) {
  disk(ink, x, y + 1, 4)
  disk(copper, x, y + 1, 2)
  for (let j = 0; j < r + 4; j++) {
    const w = R(r * (0.56 + 0.41 * (j / (r + 3)) ** 4)) - Math.max(0, 3 - j)
    d(ink, x - w - 1, y + j, 2 * w + 3)
    d(lit ? '#7497ab' : '#77405a', x - w, y + j, w * 2)
    d(lit ? silver : copper, x - w, y + j, w)
    d(lit ? cream : peach, x - w + 1, y + j, 2)
  }
  d(ink, x - r - 2, y + r + 3, 2 * r + 5, 4)
  d(lit ? silver : copper, x - r - 1, y + r + 4, 2 * r + 3)
  disk(ink, x, y + r + 7, 3)
  disk(lit ? cream : peach, x, y + r + 7, 2)
}
function arcade(b, x, y, count, ground, restored) {
  const { d, hanging } = b
  for (let i = 0; i < count; i++) {
    const a = x + i * 51
    for (let j = -24; j <= 24; j += 8) d(ink, a + j, y - 16, 2, 15)
    d(ink, a - 26, y - 16, 53, 3)
    d(copper, a - 26, y - 16, 53)
    for (let j = -25; j <= 25; j++) {
      const rise = R(Math.sqrt(625 - j * j))
      d(ink, a + j, y, 1, 45 - rise)
      d('#463552', a + j, y + 4, 1, 37 - rise)
      d(j % 6 ? '#795266' : plum, a + j, y + 31 - rise, 1, 5)
      d(copper, a + j, y + 37 - rise)
    }
    d(ink, a - 27, y - 4, 54, 9)
    d(copper, a - 26, y - 3, 53)
    d('#744960', a - 26, y - 2, 53, 3)
    if (i % 2 === 1) hanging(a + 19, y - 3, 21)
    if (restored) {
      d(ink, a - 1, y + 13, 3, 10)
      d(copper, a - 4, y + 21, 9, 9)
      d(cream, a - 2, y + 23, 5, 6)
      halo(b, a, y + 25, 21)
    }
  }
  for (let j = 0; j <= count; j++) {
    const a = x - 26 + j * 51
    const h = R(ground(a) - y) - 17
    d(ink, a - 6, y + 24, 14, h)
    d('#533c58', a - 4, y + 24, 7, h)
    d('#915867', a - 4, y + 24, 2, h)
    d(ink, a - 10, y + 24, 21, 7)
    d(copper, a - 9, y + 24, 19)
  }
}

function tower(b, y, restored, snow) {
  const { d, disk, line, rnd, hanging } = b
  const x = 1120
  d(ink, x - 34, y - 37, 69, 160)
  d('#4a3857', x - 31, y - 36, 58, 155)
  for (let i = -30; i <= 30; i += 10) {
    d(i < 0 ? '#69425a' : '#392e4e', x + i, y - 36, 8, 149)
    for (let j = -28; j < 99; j += 8) d(plum, x + i, y + j + rnd() * 3, 9)
  }
  for (const side of [-1, 1]) {
    const u = x + side * 31
    d(ink, u - 5, y - 46, 11, 154)
    d('#774659', u - 3, y - 47, 5, 152)
    d(copper, u - 3, y - 46, 1, 147)
    d(ink, u, y - 57, 1, 18)
    disk(copper, u, y - 49, 2)
  }
  d(ink, x - 26, y + 43, 30, 43)
  disk(ink, x - 11, y + 49, 13)
  for (let i = 0; i < 38; i++) {
    const w = R(3 + 28 * (i / 37) ** 1.65)
    d(ink, x - w - 2, y - 77 + i, w * 2 + 5, 3)
    d(i % 6 ? '#2d425c' : '#25263f', x - w, y - 77 + i, w * 1.71)
    d(i % 6 ? patina : '#384763', x - w, y - 77 + i, w * 0.78)
    d(snow ? silver : copper, x - w, y - 77 + i, 2)
  }
  d(ink, x - 1, y - 96, 3, 21)
  disk(copper, x, y - 80, 4)
  d(peach, x, y - 90, 1, 11)
  d(peach, x - 5, y - 87, 11)
  for (const v of [-39, 37, 87]) {
    d(ink, x - 40, y + v, 81, 8)
    d(copper, x - 39, y + v + 1, 79, 2)
    d('#70475e', x - 37, y + v + 3, 75, 2)
    for (let j = -35; j <= 35; j += 7) d(ink, x + j, y + v + 6, 4, 5)
  }
  // A pair of open bell bays above the clock, visible from the market below.
  for (const side of [-1, 1]) {
    const u = x + side * 47
    d(ink, u - 12, y - 22, 25, 138)
    d('#512f48', u - 10, y - 19, 20, 120)
    for (const dx of [-11, 8]) {
      d(ink, u + dx, y - 44, 5, 48)
      d(copper, u + dx + 1, y - 44, 1, 48)
    }
    d(ink, u - 15, y - 45, 31, 6)
    d(copper, u - 14, y - 44, 29)
    for (let j = 0; j < 16; j++) {
      d(ink, u - j, y - 60 + j, 2 * j + 1)
      d(patina, u - j, y - 60 + j, j + 1)
      d(copper, u - j, y - 60 + j)
    }
    d(ink, u, y - 68, 1, 14)
    disk(copper, u, y - 62, 2)
    d(ink, u - 8, y - 40, 17, 21)
    bell(b, u, y - 39, 7, restored)
    for (const v of [-16, 7, 42, 86]) {
      d(ink, u - 13, y + v, 27, 6)
      d(copper, u - 12, y + v, 25)
    }
    lancet(b, u, y + 18, 17, restored)
    lancet(b, u, y + 57, 21, restored)
  }
  // Keep the pendulum in the east bay, clear of the repair lamp.
  d(ink, x + 5, y + 47, 22, 39)
  disk(ink, x + 16, y + 47, 9)
  if (!restored) {
    hanging(x - 36, y + 38, 41)
    hanging(x + 28, y - 36, 28)
  }
  for (const [r, c] of [
    [34, ink],
    [32, copper],
    [30, '#633852'],
    [28, ink],
    [26, restored ? '#fed18a' : '#757294'],
    [21, restored ? '#fff2bb' : '#9894af'],
  ])
    disk(c, x, y, r)
  for (let i = 0; i < 60; i++) {
    const a = (i * Math.PI) / 30
    if (i % 5) d('#a36665', x + 24 * C(a), y + 24 * S(a))
    else {
      line(ink, x - 1 + 20 * C(a), y - 1 + 20 * S(a), x - 1 + 24 * C(a), y - 1 + 24 * S(a), 2)
      disk(peach, x + 31 * C(a), y + 31 * S(a), 1)
    }
  }
  // Waxing crescent beneath the hands.
  disk('#af6360', x, y + 11, 6)
  disk(restored ? '#fff2bb' : '#9894af', x + 2, y + 9, 5)
  if (restored) halo(b, x, y, 57)
  else {
    line(plum, x - 21, y + 13, x - 10, y + 9)
    line(plum, x - 10, y + 9, x - 13, y + 5)
    line(plum, x - 13, y + 5, x - 7, y - 5)
  }
}

function rotunda(b, ground, snow, restored) {
  const { d, disk } = b,
    x = 1258,
    y = R(ground(1211)) - 66
  d(ink, x - 38, y, 77, 100)
  d('#493451', x - 36, y, 72, 96)
  for (let i = -3; i <= 3; i++) {
    lancet(b, x + i * 10, y + 16, 27, restored || i === 0)
    d('#794c61', x + 5 + i * 10, y + 6, 1, 43)
  }
  for (let j = 0; j <= 40; j++) {
    const w = R(Math.sqrt(40 * 40 - (40 - j) ** 2))
    d(ink, x - w - 2, y - 40 + j, w * 2 + 5)
    d('#293655', x - w, y - 40 + j, w * 1.78)
    d(patina, x - w, y - 40 + j, w * 0.6)
    for (let i = -3; i <= 3; i++)
      d(i === -3 && snow ? silver : '#634761', x + i * w * 0.32, y - 40 + j, 2)
  }
  for (const v of [0, 49]) {
    d(ink, x - 43, y + v, 87, 9)
    d(copper, x - 42, y + v, 85, 2)
    for (let j = -37; j < 40; j += 6) d(rose, x + j, y + v + 3, 2, 3)
  }
  d(ink, x - 9, y - 55, 19, 18)
  d(copper, x - 12, y - 56, 25, 3)
  lancet(b, x, y - 49, 10, true)
  d(ink, x, y - 72, 1, 18)
  disk(copper, x, y - 64, 4)
  for (let j = -1; j <= 1; j++) lancet(b, x + j * 17, y + 66, 19, restored)
}

export function belfry(b, { ground, season, restored }) {
  const snow = season === 'winter'
  for (const [x, w, h, rise] of [
    [-3, 63, 82, 24],
    [58, 80, 58, 29],
    [315, 57, 100, 31],
    [374, 72, 76, 21],
    [446, 72, 88, 24],
    [503, 49, 63, 17],
    [608, 74, 48, 22],
    [764, 55, 67, 21],
    [897, 79, 75, 22],
    [974, 72, 98, 31],
    [1160, 58, 74, 28],
    [1296, 74, 70, 26],
    [1374, 73, 98, 30],
  ])
    terrace(b, x, w, h, rise, ground, snow, restored)
  shop(b, ground, restored, snow)
  foundry(b, ground)
  arcade(b, 548, 174, 8, ground, restored)
  arcade(b, 968, 149, 2, ground, restored)
  rotunda(b, ground, snow, restored)
  tower(b, ground(1120) - 99, restored, snow)
  if (!restored) hands(b, 1120, ground(1120) - 99, 0, false)
}

export function chimes(b, { ground, ox, W, t, restored }) {
  const x = 1120 - ox,
    y = ground(1120) - 99
  if (x < -62 || x > W + 62) return
  if (restored) hands(b, x, y, t, true)
}
function hands(b, x, y, t, restored) {
  const { d, disk, line } = b,
    seconds = Math.floor(t)
  for (const [angle, r, w] of [
    [-2.7 + (t * Math.PI) / 21600, 13, 3],
    [-0.95 + (seconds * Math.PI) / 1800, 19, 2],
  ]) {
    const a = Math.floor(w / 2)
    line(ink, x - a, y - a, x - a + r * C(angle), y - a + r * S(angle), w)
  }
  const tick = (seconds * Math.PI) / 30
  line('#963246', x, y, x - 22 * S(tick), y + 22 * C(tick))
  disk(ink, x, y, 3)
  disk(copper, x, y, 1)
  const swing = 6 * S(t * Math.PI)
  const v = y + 76 - swing * swing * 0.02
  const pivot = x + 16
  line(copper, pivot, y + 46, pivot + swing, v, 2)
  disk(copper, pivot + swing, v, 5)
  disk(restored ? cream : rose, pivot + swing - 1, v - 1, 3)
  const angle = t * 0.35
  gear(b, x - 14, y + 56, 10, angle, copper)
  gear(b, x - 7, y + 74, 8, 0.2 - angle * 1.25, restored ? silver : rose)
  if (restored && t % 6 < 1) {
    const r = 1 + R(3 * S((t % 6) * Math.PI))
    for (const side of [-1, 1]) {
      const u = x + side * 47
      d(silver, u - r, y - 32, r * 2 + 1)
      d(cream, u, y - 32 - r, 1, r * 2 + 1)
    }
  }
}
