import { ink, plum, peach, cream, rose } from '../../../brush.js'
import { halo } from './detail.js'

const S = Math.sin,
  C = Math.cos,
  R = Math.round
const copper = '#c48169',
  patina = '#426175',
  silver = '#a8d6dd'

export function skyline({ d, disk, rnd }, { W, H, night }) {
  const city = night ? ['#323961', '#242b50', '#1b213f'] : ['#765778', '#534368', '#343050']
  // The old city steps down from domed observatories to a forest of chimneys.
  for (const [i, c] of city.entries()) {
    for (let x = -14; x < W;) {
      const w = R(11 + rnd() * 30),
        h = R(113 + i * 39 + S(x * 0.018 + i) * 19 + rnd() * 34)
      d(c, x, h, w + 3, H - h)
      if (i === 0 && w > 28) {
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
          if (rnd() < 0.34)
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

function rowHouse(b, x, y, w, h, snow) {
  const { d, rnd } = b
  d(ink, x, y, w, 152)
  d('#453553', x + 2, y, w * 0.67, 151)
  d('#704456', x + 3, y, 3, 150)
  d('#5b3e59', x + w * 0.65, y, 2, 148)
  for (let j = 0; j < 3; j++) {
    const v = y + 10 + j * 27
    for (let u = x + 13; u < x + w - 5; u += 14) lancet(b, u, v, 11, rnd() < 0.21)
    d(ink, x - 1, v + 16, w + 3, 3)
    d('#855266', x, v + 16, w * 0.6)
  }
  const chimney = x + w * 0.67
  d(ink, chimney, y - h - 11, 10, h)
  d('#835067', chimney + 2, y - h - 10, 4, h)
  d(ink, chimney - 2, y - h - 13, 14, 4)
  d(snow ? silver : copper, chimney - 1, y - h - 13, 12)
  for (let i = 0; i <= h; i++) {
    const a = R(13 * (1 - i / h))
    d(ink, x + a - 3, y - h + i, w - 2 * a + 6, 3)
    d(i % 5 ? '#35435f' : '#282945', x + a - 1, y - h + i, w * 0.71 - a)
    d(i % 5 ? patina : '#2c364f', x + a, y - h + i, 7)
    if (i % 5 === 1) for (let u = 12; u < w * 0.67 - a - 4; u += 6) d('#495774', x + a + u, y - h + i, 3)
    d(snow ? silver : copper, x + a - 2, y - h + i, 2)
  }
  d(snow ? silver : copper, x + 10, y - h, w - 20, 2)
  if (w > 52) {
    for (let j = 0; j < 11; j++) d(ink, x + 22 - j, y - 22 + j, 2 * j + 1)
    d(ink, x + 14, y - 11, 17, 11)
    lancet(b, x + 22, y - 11, 8, rnd() < 0.35)
  }
}

function arcade(b, x, y, count) {
  const { d, hanging } = b
  for (let i = 0; i < count; i++) {
    const a = x + i * 51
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
    if (i % 2 === 0) hanging(a + 11, y - 2, 26)
  }
  for (let j = 0; j <= count; j++) {
    const a = x - 26 + j * 51
    d(ink, a - 6, y + 24, 14, 80)
    d('#533c58', a - 4, y + 24, 7, 80)
    d('#915867', a - 4, y + 24, 2, 80)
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
  for (const offset of [-21, -10]) lancet(b, x + offset, y + 54, 24, restored)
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
  if (restored) halo(b, x, y, 57)
  else {
    line(plum, x - 21, y + 13, x - 10, y + 9)
    line(plum, x - 10, y + 9, x - 13, y + 5)
    line(plum, x - 13, y + 5, x - 7, y - 5)
  }
}

export function belfry(b, { ground, season, restored }) {
  const snow = season === 'winter'
  for (const [x, w, h, rise] of [
    [0, 82, 58, 27],
    [76, 47, 39, 14],
    [140, 62, 74, 31],
    [207, 84, 48, 22],
    [322, 53, 45, 18],
    [454, 66, 86, 32],
    [510, 54, 66, 27],
    [573, 90, 40, 19],
    [733, 73, 98, 30],
    [819, 46, 63, 21],
    [880, 83, 42, 26],
    [987, 63, 66, 26],
    [1049, 84, 49, 28],
    [1144, 65, 48, 16],
    [1198, 78, 78, 36],
    [1306, 83, 62, 22],
    [1381, 60, 74, 27],
  ]) {
    const base = Math.min(ground(x), ground(x + w), ground(x + w / 2))
    rowHouse(b, x, base - h, w, rise, snow)
    for (let j = 0; j < w; j++) {
      const drop = ground(x + j) - base
      if (drop >= 0) {
        b.d(j % 10 ? '#302943' : ink, x + j, base - 3, 1, drop + 5)
        b.d('#976061', x + j, base - 4)
      }
    }
  }
  arcade(b, 294, 165, 3)
  arcade(b, 671, 182, 2)
  arcade(b, 936, 173, 3)
  arcade(b, 1288, 163, 2)
  tower(b, ground(1120) - 99, restored, snow)
}

export function chimes({ d, disk, line }, { ground, ox, W, t, restored }) {
  const x = 1120 - ox,
    y = ground(1120) - 99
  if (x < -45 || x > W + 45) return
  const seconds = restored ? Math.floor(t) : 0
  for (const [angle, r, w] of [
    [-2.7 + t * (restored ? Math.PI / 21600 : 0), 13, 3],
    [-0.95 + (seconds * Math.PI) / 1800, 19, 2],
  ]) {
    const a = Math.floor(w / 2)
    line(ink, x - a, y - a, x - a + r * C(angle), y - a + r * S(angle), w)
  }
  const tick = (seconds * Math.PI) / 30
  line('#963246', x, y, x - 22 * S(tick), y + 22 * C(tick))
  disk(ink, x, y, 3)
  disk(copper, x, y, 1)
  const swing = restored ? 6 * S(t * Math.PI) : 0
  const v = y + 76 - swing * swing * 0.02
  const pivot = x + 16
  line(copper, pivot, y + 46, pivot + swing, v, 2)
  disk(copper, pivot + swing, v, 5)
  disk(restored ? cream : rose, pivot + swing - 1, v - 1, 3)
  if (restored && t % 6 < 1) {
    const r = 1 + R(3 * S((t % 6) * Math.PI))
    for (const side of [-1, 1]) {
      const u = x + side * 31
      d(silver, u - r, y - 49, r * 2 + 1)
      d(cream, u, y - 49 - r, 1, r * 2 + 1)
    }
  }
}
