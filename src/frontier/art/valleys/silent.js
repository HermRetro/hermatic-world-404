import { ink, plum, peach, cream, rose } from '../../../art/brush.js'
import { halo, foliage } from './detail.js'

const S = Math.sin,
  C = Math.cos,
  R = Math.round
const copper = '#c48169',
  patina = '#426175',
  silver = '#a8d6dd'

export function skyline({ d, disk, rnd }, { W, H, night }) {
  const hills = night ? ['#323961', '#242b50', '#1b213f'] : ['#765778', '#534368', '#343050']
  for (const [i, c] of hills.entries()) {
    for (let x = 0; x < W; x += 3) {
      const y = R(129 + 33 * i + S(x / 74 + i * 2) * 23 + 6 * S(x / 23))
      d(c, x, y, 3, H - y)
      if (rnd() > 0.6) disk(c, x, y, 6, 2 + rnd() * 8)
      if (S(x / 33 + i) > 0.58 && x % 9 === 0) {
        const h = 12 + rnd() * 34
        disk(c, x, y - h / 2, 3 + i, h / 2 + 3)
      }
    }
    if (i !== 0) continue
    // A pair of roofless watchtowers marks the old perimeter.
    for (const x of [193, 476]) {
      const top = x === 193 ? 102 : 79
      for (let j = -19; j < 19; j += 5) {
        const y = top + R(rnd() * 14)
        d(c, x + j, y, 5, 178 - y)
      }
      for (const u of [-11, 0, 11]) {
        d(hills[1], x + u - 2, top + 25, 5, 16)
        disk(hills[1], x + u, top + 25, 2, 4)
      }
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
  // A pair of open bell bays above the clock.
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
  // Keep the pendulum in the east bay, clear of the gears.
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

export function belfry(b, { ground, season, restored }) {
  const snow = season === 'winter'
  const ivy = [ink, '#26334c', '#426175', snow ? '#bbc8df' : '#76a399']
  for (const [x, h] of [
    [6, 103],
    [38, 78],
    [154, 128],
    [181, 87],
    [337, 95],
    [394, 118],
    [512, 63],
    [659, 88],
    [770, 102],
    [792, 124],
    [985, 64],
    [1224, 113],
    [1372, 85],
    [1401, 124],
  ]) {
    b.pine(x, ground(x) + 2, h, '#1d213e', '#434464')
  }
  // Broken courses and ivy trace the missing bays of the arcade.
  for (const [x, count, height] of [
    [8, 3, 4],
    [171, 5, 6],
    [322, 4, 3],
    [529, 3, 7],
    [639, 2, 3],
    [763, 4, 5],
    [886, 3, 4],
    [1250, 3, 6],
    [1370, 5, 3],
  ]) {
    for (let i = 0; i < count; i++) {
      const u = x + i * 16
      const course = x % 2 ? i : count - i - 1
      const top = R(ground(x)) - Math.max(1, height - course) * 7
      const foot = R(Math.max(ground(u), ground(u + 16)))
      for (let y = top; y <= foot; y += 7) {
        b.d(ink, u, y, 16, 8)
        b.d('#473957', u + 1, y + 1, 14, 5)
        b.d(y === top ? ivy[2] : '#74546a', u + 1, y + 1, 14)
      }
      foliage(b, u + 7, top, 10, ivy)
    }
  }
  arcade(b, 407, 139, 2, ground, restored)
  arcade(b, 968, 149, 2, ground, restored)
  for (const x of [
    18, 62, 127, 172, 252, 343, 382, 484, 545, 623, 681, 774, 812, 905, 1034, 1227, 1324, 1391,
  ]) {
    foliage(b, x, ground(x), 18 + R(b.rnd() * 16), ivy)
  }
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
