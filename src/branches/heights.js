import { ink, peach, cream, plum } from '../brush.js'
import { attendant, beam, lamp, upright } from './builders.js'

const S = Math.sin,
  C = Math.cos,
  R = Math.round
const brass = '#dc8553',
  stone = '#62364d',
  copper = '#9c4851',
  mint = '#7ce5ca'

function belfry(b, x, h, r) {
  const { d, line, disk, floor } = b
  const y = floor(x) - h
  for (let i = -r - 12; i <= r + 12; i++) {
    const q = Math.abs(i) / (r + 12)
    const roof = y - R((1 - q) ** 1.5 * 56)
    d(ink, x + i, roof, 1, y - roof + 6)
    d(i % 7 ? copper : stone, x + i, roof + 1, 1, y - roof)
    d(brass, x + i, roof, 1, 2)
  }
  for (const s of [-1, 1]) {
    upright(b, x + s * r, y, 6, brass, stone)
    line(ink, x + s * r - 3, y + 40, x + s * 7 - 3, y + 4, 7)
    line(copper, x + s * r - 1, y + 40, x + s * 7 - 1, y + 4, 2)
    for (let i = y + 20; i < floor(x + s * r) - 23; i += 31) beam(b, x + s * r - 9, i, 19, copper)
  }
  beam(b, x - r - 12, y, 2 * r + 25, brass)
  d(ink, x - 1, y - 70, 3, 22)
  disk(peach, x, y - 68, 3)
  return y
}

function bell({ d, disk }, x, y, w) {
  disk(ink, x, y, w, w)
  disk('#a3534b', x, y, w - 2, w - 2)
  for (let i = 0; i < w + 3; i++) {
    const r = w + R(((i * i) / w) * 0.33)
    d(ink, x - r, y + i, 2 * r + 1)
    d('#a3534b', x - r + 1, y + i, 2 * r - 2)
    d(brass, x - r + 2, y + i, r)
    d(peach, x - r + 4, y + i, 2)
  }
  d(peach, x - w - 4, y + w + 1, 2 * w + 9, 3)
  disk(brass, x, y + w + 6, 3)
}

export function tower(b) {
  const { d, disk, floor, site, live, left, right } = b
  for (const x of [left + 124, left + 248, right - 238, right - 118]) {
    const y = floor(x) - 73
    upright(b, x, y, 5, brass, stone)
    beam(b, x - 24, y, 49)
    lamp(b, x + 17, y + 5, 9)
    for (let j = 0; j < 40; j++) {
      d(j % 9 ? '#9e3e53' : brass, x - 22, y + 5 + j, 12)
      if (j < 28) d('#e39160', x - 18, y + 5 + j, 2)
    }
  }
  const center = b.route.find((p) => p.cart >= 0)?.x ?? R((left + right) / 2)
  // Streamers are tied to the two inner piers, below the stonework.
  for (const side of [-1, 1]) {
    const a = center + side * 110,
      y = floor(a) + 32
    beam(b, a - 21, y, 43, brass)
    for (let j = -14; j <= 14; j++) {
      const h = 77 + Math.abs(j)
      d(Math.abs(j) === 12 ? brass : '#892e4b', a + j, y + 6, 1, h)
      const w = 14 - Math.abs(j)
      d(brass, a + j, y + 46 - w, 1, 1 + 2 * w)
      if (w > 4) d('#892e4b', a + j, y + 50 - w, 1, 2 * w - 7)
    }
    d(peach, a - 1, y + 39, 3, 15)
    d(peach, a - 4, y + 45, 9, 3)
  }
  const ridge = belfry(b, center, 133, 58)
  d(ink, center - 3, ridge, 7, 35)
  bell(b, center, ridge + 32, 15)
  const x = site('path-clock'),
    y = belfry(b, x, 104, 38) + 41
  for (const [r, c] of [
    [32, ink],
    [30, copper],
    [28, peach],
    [26, stone],
    [24, '#27223e'],
  ])
    disk(c, x, y, r)
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6
    d(i % 3 ? peach : cream, x + R(21 * S(a)) - 1, y + R(21 * C(a)) - 1, 3, 3)
  }
  upright(b, x, floor(x) - 25, 4)
  disk(ink, x, floor(x) - 25, 10)
  disk(brass, x, floor(x) - 25, 8)
  d(cream, x - 1, floor(x) - 29, 3, 9)
  live(x, y, 67, ({ line, disk, d }, t, done) => {
    const on = done.has('path-clock')
    const a = on ? t * 0.9 : -0.6
    line(peach, x, y, x + 17 * S(a), y - 17 * C(a), 2)
    line(cream, x, y, x + 11 * S(a / 12 + 2), y - 11 * C(a / 12 + 2), 2)
    disk(brass, x, y, 3)
    for (const s of [-1, 1]) {
      const n = on ? 42 + R(4 * s * S(t * 3)) : 57
      d(brass, x + s * 20, y + 23, 1, n - 23)
      d(peach, x + s * 20 - 3, y + n, 7, 8)
    }
  })
  const u = site('path-peal'),
    v = belfry(b, u, 105, 40)
  d(ink, u - 2, v, 5, 80)
  d(peach, u, v, 1, 80)
  disk(brass, u, v + 81, 5)
  for (const j of [-21, 0, 21]) d(ink, u + j - 1, v, 3, 26)
  live(u, v + 31, 41, ({ d, disk }, t, done) => {
    for (const j of [-21, 0, 21]) {
      const a = done.has('path-peal') ? R(4 * S(t * 3 + j)) : 0
      bell({ d, disk }, u + j + a, v + 26, j ? 6 : 9)
    }
  })
}

function carriage({ d, disk }, x, y) {
  for (const j of [-26, 26]) {
    d(ink, x + j - 3, y, 7, 12)
    disk('#493550', x + j, y + 2, 4)
    d(peach, x + j - 1, y + 1, 3, 2)
  }
  d(ink, x - 39, y + 8, 79, 32)
  d('#9a4556', x - 37, y + 10, 75, 27)
  d('#ff996a', x - 36, y + 12, 73, 2)
  d(peach, x - 36, y + 31, 73, 2)
  for (let i = -32; i <= 32; i += 13) {
    d(ink, x + i, y + 16, 10, 12)
    d(i === 7 ? peach : cream, x + i + 1, y + 17, 8, 9)
    d('#d4825f', x + i + 1, y + 17, 8, 2)
  }
  d(cream, x + 37, y + 24, 4, 5)
  d('#ff6954', x - 40, y + 24, 3, 5)
}

export function railway(b) {
  const { d, line, floor, route, site, live, left, right, disk } = b
  // Horizontal gantry beams carry the short overhead rails on the slopes.
  for (let i = 0; i < route.length; i++) {
    const { x, y } = route[i]
    const a = i === 0 ? x + 28 : x - 28
    upright(b, a, y - 79, 4, '#9392bb', plum)
    line(ink, a, y - 42, x, y - 72, 4)
    beam(b, a - 7, y - 76, 44, '#8c78a9')
    if (!i) continue
    const p = route[i - 1]
    line(ink, p.x, p.y - 73, x, y - 73, 4)
    line('#dda799', p.x, p.y - 73, x, y - 73)
  }
  const porter = site('path-porter')
  const station = floor(porter) - 109
  for (const j of [-65, 65]) {
    upright(b, porter + j, station, 5, peach, plum)
    lamp(b, porter + j * 0.6, station, 14)
  }
  for (let i = -84; i <= 84; i++) {
    const h = R(9 + 31 * Math.sqrt(1 - (i / 84) ** 2))
    d(ink, porter + i, station - h, 1, h)
    d(i % 12 ? '#504c7c' : '#9080aa', porter + i, station - h + 2, 1, h - 3)
    d('#e29996', porter + i, station - h, 1, 2)
  }
  beam(b, porter - 86, station, 173)
  disk(ink, porter, station - 12, 17)
  for (let i = -10; i <= 10; i++) {
    const w = R(1 + 8 * (1 - Math.abs(i) / 10) ** 2)
    d(cream, porter - w, station - 12 + i, w * 2 + 1)
  }
  for (const side of [-1, 1]) {
    const a = porter + side * 38,
      y = floor(a) - 15
    for (const dx of [-14, 14]) upright(b, a + dx, y - 12, 2)
    beam(b, a - 20, y, 41)
    d(ink, a - 18, y - 13, 37, 9)
    d('#975457', a - 17, y - 12, 35, 2)
    d('#975457', a - 17, y - 9, 35, 2)
  }
  attendant(b, porter, '#7362a8', 'path-porter')
  const x = site('path-signal'),
    y = floor(x) - 54
  upright(b, x, y, 4, peach, plum)
  d(ink, x - 9, y - 11, 19, 35)
  d('#483a57', x - 7, y - 9, 15, 31)
  live(x, y, 30, ({ disk }, t, done) => {
    const green = done.has('path-signal')
    disk(green ? ink : '#ff634c', x, y, 6)
    disk(green ? mint : ink, x, y + 14, 6)
    disk(cream, x - 2, y + (green ? 12 : -2), 2)
  })

  // A level high line keeps the carriages in sight from the steepest deck.
  const a = left + 17,
    z = right - 17,
    track = Math.min(...route.map((p) => p.y)) - 127
  for (const j of [a, a + 138, porter - 65, porter + 65, z - 205, z - 102, z]) {
    upright(b, j, track - 6, 4, '#817caf', plum)
    for (const side of [-1, 1]) {
      if (j + side * 28 < a || j + side * 28 > z) continue
      line(ink, j, track + 37, j + side * 28, track, 4)
      line('#9382a2', j + 1, track + 37, j + side * 28, track, 2)
    }
  }
  beam(b, a, track, z - a + 1, '#a696bd')
  for (let j = a + 6; j < z - 4; j += 14) d(peach, j, track + 3, 4, 1)
  live(R((a + z) / 2), track, R((z - a) / 2) + 1, (art, t, done) => {
    const u = done.has('path-signal') ? R(a + 94 + (z - a - 188) * (0.5 + 0.5 * C(t * 0.58))) : x
    for (const dx of [-42, 42]) carriage(art, u + dx, track + 3)
  })
}
