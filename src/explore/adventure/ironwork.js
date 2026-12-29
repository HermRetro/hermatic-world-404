import { hull } from '../../lands/kit/behind/marks.js'
import { speck, drift } from '../../lands/kit/paint/raster.js'
import { blend } from '../scenery/palettes.js'
import { basin, fair, axle, gates } from './grounds.js'

const { abs, sin, PI, round, sqrt } = Math
export const ink = '#0d1127',
  brass = '#b36754',
  copper = '#e49760',
  gold = '#ffd37b',
  ivory = '#fff2bd',
  rose = '#bd4d48'
const wall = '#20223f',
  steel = '#354261',
  deep = '#141932',
  blue = '#4e6884'

export function rim(b, x, y, w, bright = true) {
  const { d } = b
  d(ink, x - 1, y, w + 2, 11)
  d('#754454', x, y + 2, w, 6)
  d('#412d47', x, y + 5, w, 3)
  for (let n = 7; n < w - 2; n += 16) {
    d(ink, x + n, y + 2, 1, 6)
    d(brass, x + n - 3, y + 3, 2, 1)
  }
  d(bright ? gold : blue, x, y, w, 2)
  d(bright ? ivory : '#7490a3', x + 1, y, Math.min(14, w - 2))
}

function pier(b, x, y, w, h) {
  const { d, line } = b
  d(ink, x, y, w, h)
  d(wall, x + 2, y, w - 4, h)
  d(steel, x + 2, y, 3, h)
  for (let v = y + 20; v < y + h; v += 37) {
    d(deep, x + 1, v, w - 2, 3)
    d(steel, x + 2, v + 3, w - 5, 1)
    line(steel, x + 5, v + 3, x + 11, v + 3)
  }
  d(ink, x - 5, y, w + 10, 12)
  d(steel, x - 4, y + 2, w + 8, 3)
  d(wall, x - 3, y + 5, w + 6, 6)
}

function arcade(b, mid, y, r, h) {
  const { d } = b
  const v = y + r
  for (let i = -r; i < r; i++) {
    const z = round(v - sqrt(r * r - i * i))
    const trim = round(v - sqrt((r + 12) ** 2 - i * i))
    d(deep, mid + i, trim, 1, z - trim + 3)
    d(wall, mid + i, trim, 1, z - trim - 1)
    d(steel, mid + i, z - 2, 1, 2)
  }
  pier(b, mid + r - 9, v - 16, 18, h - v + 16)
  for (let i = 1; i < 14; i++) {
    const a = (PI * i) / 14
    b.line(
      deep,
      mid + (r + 11) * Math.cos(a),
      v - (r + 11) * sin(a),
      mid + r * Math.cos(a),
      v - r * sin(a),
    )
  }
}

function floodgate(b) {
  const { d, line } = b
  const x = 2293
  for (let u = -89; u < 90; u++) {
    const y = round(168 - sqrt(89 * 89 - u * u))
    d(ink, x + u, y - 5, 1, 214 - y)
    d('#2c3450', x + u, y, 1, 212 - y)
    d('#1a243c', x + u, y + 8, 1, 205 - y)
    if (u % 15 === 0) d(ink, x + u, y + 9, 4, 203 - y)
  }
  for (const u of gates) {
    d(ink, u - 12, 84, 25, 126)
    d(steel, u - 10, 84, 21, 126)
    d(wall, u - 5, 84, 16, 126)
    for (let i = 0; i < 6; i++) d(ink, u - 12, 89 + i * 21, 25, 3)
    for (let i = 0; i < 2; i++)
      line(i ? brass : ink, u, 157 - i * 2, u + (u < x ? 44 : -44), 103 - i * 2, i ? 1 : 4)
    d(ink, u - 19, 142, 39, 6)
    d(brass, u - 16, 143, 33, 2)
  }
  for (let i = 0; i < 4; i++) {
    d(ink, 2219, 113 + i * 30, 148, 3)
    d(steel, 2223, 113 + i * 30, 139, 1)
  }
}

function pierWork(b, w) {
  const { d, line } = b
  const { left: x, right: z, top: y, id } = w
  const width = z - x
  if (id === 'midway' || id === 'sluice' || id === 'conduit') {
    d('#11142b', x, y, width, 770 - y)
    for (let i = x; i < z; i += 32) {
      const h = 12 + round(10 * b.rnd())
      d(wall, i, y, Math.min(z - i - 1, 31), h)
      d('#192039', i + 5, y + h, Math.min(z - i - 5, 20), 5 + round(b.rnd() * 20))
    }
    if (id !== 'midway') {
      const edge = id === 'sluice' ? z - 16 : x
      pier(b, edge, y + 1, 16, basin.bed - y)
      for (let j = y + 38; j < basin.bed; j += 35) {
        const x = id === 'sluice' ? edge - 15 : edge + 8
        line('#202139', x, j, x + (id === 'sluice' ? -45 : 45), j - 35, 8)
      }
    }
  } else if (['flange', 'elbow', 'spout'].includes(id)) {
    // Three elbows of the same pipe, all of them standable.
    const u = x + (id === 'flange' ? 13 : width - 19)
    d(ink, u - 10, y, 21, 212 - y)
    d('#333152', u - 8, y + 2, 17, 210 - y)
    d('#6b5161', u - 5, y + 3, 3, 209 - y)
    for (let j = y + 24; j < 210; j += 41) {
      d(ink, u - 12, j, 25, 5)
      d('#85585a', u - 10, j, 21, 2)
    }
    line(ink, u, y + 36, x + (id === 'flange' ? width - 12 : 7), y + 9, 3)
  } else if (id === 'lantern' || id === 'awning') {
    // Pin the platform into the iron frame of the canopy.
    const q = 2945
    for (const u of [x + 9, z - 9]) {
      line(ink, u, y + 7, q, 378, 4)
      line(brass, u, y + 7, q, 378)
    }
  } else {
    const column = x + 12
    d(ink, column, y, 8, basin.bed - y)
    d('#553855', column + 2, y, 4, basin.bed - y)
    line(ink, column + 3, y + 34, z - 11, y + 7, 4)
    line(brass, column + 3, y + 34, z - 11, y + 7)
    line(ink, z - 12, y + 7, z - 12, y + 60, 3)
    line(ink, z - 12, y + 59, column + 4, y + 59, 3)
  }
  rim(b, x, y, width + 1)
}

// The fair sank in the lake's collapse. The road above is carried on
// two rows of arches. Only the breaks in that deck admit daylight.
export function foundations(b, site) {
  const { d, rnd, line, disk, ctx } = b
  const { west, pool, east, bed } = basin
  const roof = (x) => round(site.floor.surface(x))
  const W = east - west
  for (let y = -45; y < bed + 55; y++) {
    const u = Math.min(1, Math.abs(y - 288) / 330)
    d(blend('#315065', '#111329', u), west, y, W)
    if (y % 3 === 2) d('#0d113417', west, y, W)
  }
  // Receding galleries, a darker second row and broken masonry below.
  for (let x = west; x < east; x += 79) {
    for (let i = -32; i < 32; i++) {
      const y = round(224 - sqrt(32 * 32 - i * i))
      d('#1c304a', x + 33 + i, y, 1, bed - y)
      if (i % 14 === 0) d('#1a263e', x + 33 + i, y + 4, 2, 112)
    }
    d('#15233c', x + 63, 215, 22, bed - 215)
    d('#13203b', x + 58, 210, 32, 7)
  }
  for (let i = 0; i < 10; i++) arcade(b, west + 62 + 156 * i, 89 + round(11 * sin(i * 1.9)), 78, bed)
  for (let x = west; x < east; x++) {
    const y = roof(x) + 10
    const span = abs(((x - 1940) % 156) - 78) / 78
    const h = round(12 + 22 * span ** 4 + 4 * drift(0.15 * x, 0, 69))
    d(ink, x, y, 1, h)
    d(wall, x, y, 1, h - 6)
    if (x % 11 === 0) d(ink, x, y, 1, h)
    if (rnd() > 0.87) {
      const v = round(h + 3 + 28 * rnd())
      d('#182338', x, y + h - 1, 1, v - h)
      if (rnd() > 0.7) d('#52737b', x, y + v, 1, 2)
    }
  }
  // A side-lit opening over the two bells and shafts falling from
  // the inspection slats, all behind the actual wheel.
  for (const a of [2294, 2540, 2665, 2952, 3140]) {
    for (let j = 0; j < 6; j++) {
      const u = a + j * 7 - 21
      const top = roof(u) + 12
      const length = 90 + round(rnd() * 244)
      const w = round(6 + 18 * rnd())
      hull(b, '#a2d7cb0b', [
        [u, top],
        [u + w, top],
        [u + w - 44, length],
        [u - 64, length],
      ])
      d('#78a796', u, top - 2, 6, 2)
    }
  }
  for (const side of [-1, 1]) {
    const x = side < 0 ? west : east - 1
    for (let y = -31; y < 218; y++) {
      const r = side < 0 ? round(11 + 13 * drift(y * 0.061, 1, 4)) : 0
      if (r) d(ink, x, y, r)
    }
  }
  floodgate(b)
  // A dressed arch marks the change from the old foundation to the race.
  pier(b, east - 26, roof(east - 16) + 18, 23, basin.lip - roof(east - 16) - 19)
  for (let i = 0; i < 3; i++) {
    const v = 111 + i * 57
    d(ink, east - 30, v, 30, 9)
    d('#634459', east - 28, v + 2, 27, 2)
  }
  // A-frame. The outer feet are bedded in the cobbles under the lake.
  for (const dir of [-1, 1]) {
    const { x, y } = axle
    line(ink, x - 6, y, x + dir * 83 - 6, bed, 14)
    line('#634056', x - 3, y, x + dir * 83 - 3, bed, 8)
    line(brass, x - 3, y, x + dir * 83 - 3, bed, 2)
  }
  for (let x = pool + 3; x < basin.quay - 5; x += 4) {
    if (rnd() > 0.38) continue
    const h = round(rnd() * 16)
    for (let i = 0; i < h; i++) d('#226066', x + 2 * sin(i / 6 + x), bed - i, 2)
  }
  for (const w of site.platforms) if (w.trail === fair) pierWork(b, w)
  for (let i = 0; i < 170; i++) {
    const x = pool + speck(i, 4, 19) * 740
    const y = bed + 22 + speck(i, 2, 9) * 72
    disk('#1e1d36', x, y, 1 + 3 * rnd(), 1)
  }
  // Don't paint across the bank or through a neighbouring pier.
  for (let x = west; x < east; x++) {
    const y = roof(x) + 9
    ctx.clearRect(x, -80, 1, y + 80)
  }
}
