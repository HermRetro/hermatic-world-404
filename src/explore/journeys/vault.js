import { deep } from './deep.js'
import { hull, limb } from '../../lands/kit/behind/marks.js'
import { blend } from '../scenery/palettes.js'
import { drift } from '../../lands/kit/paint/raster.js'
import { halo } from '../scenery/light.js'
import { lineOf, paint, wheel } from '../life/craft.js'
import { riverbed } from './river.js'

const { sin, cos, round, min, PI } = Math

function* roots(b, w, move) {
  const { pool: q, left, right } = w
  const { d, line, disk } = b
  const { top, seam } = q
  // Absolute heights keep reflected bands and their animation in phase
  // on either side of the district line, including under the bridge.
  for (let y = top - 510; y < top + 180; y += 4) {
    const light = Math.max(0, 1 - Math.abs(top - y - 35) / 190)
    d(blend('#0e1d34', '#337271', light), left, y, right - left + 1, 4)
  }
  for (let i = -5; i <= 4; i++) {
    const x = seam + 123 * i - 36
    if (x + 80 < left || x - 80 > right) continue
    const y = top - 145 + sin(i * 3) * 27
    for (const sign of [-1, 1]) {
      yield
      const path = [
        [x, top - 465, 20],
        [x - sign * 15, y - 87, 13],
        [x + 7, y, 11],
        [x + sign * 29, y + 61, 7],
        [x + sign * 49, y + 165, 3],
      ]
      limb(b, '#17293c', path, 4)
      limb(b, '#244355', path)
      for (let n = 0; n < 7; n++)
        line('#24505a', x + sign * 21, y + 42, x + sign * (15 + 4 * n), y + 69 + ((29 * n) % 53))
    }
  }
  for (let x = Math.max(left, q.left); x <= min(right, q.right); x++) {
    const depth = riverbed(q, x) - top
    d('#225d72', x, top, 1, depth)
    d('#153e58', x, top + 24 + 10 * sin(x * 0.03), 1, depth)
    d('#132f46', x, top + depth * 0.6, 1, depth)
    if ((x - seam) % 43 === 0) line('#275263', x, top + depth, x - 7, top + depth - 27, 3)
  }
  for (const u of [-176, -76, 21, 88]) {
    const x = seam + u
    d('#0c2637', x - 4, top, 9, 37)
    d('#416369', x - 3, top + 4, 2, 28)
  }
  const a = seam - 14,
    v = top + 123
  for (let i = 0; i < 7; i++) disk('#4c9894', a - 37 + i * 12, v + 11 + sin(i * 2) * 3, 5, 4)
  move((b, t) => {
    for (let i = 0; i < 29; i++) {
      const x = seam - 64 + sin(0.6 * t + i * 11) * 139
      if (x < left || x > right - 6) continue
      const y = top + 11 + ((i * 37) % 65)
      b.d('#8fdac688', x, y, 6, 1)
    }
    for (let i = 0; i < 13; i++) {
      const phase = t * 0.73 + i * 0.86
      const x = a - 57 + cos(phase) * 122
      if (x < left - 1 || x >= right) continue
      const y = top + 64 + sin(phase) * 37 + sin(3 * t + i) * 5
      const sign = sin(phase) > 0 ? 1 : -1
      b.disk('#93c7aa', x, y, 5, 2)
      b.d('#17384a', x - sign * 3, y - 1)
      b.line('#7ec1af', x + sign * 4, y, x + sign * 9, y - 2 + sin(t * 9 + i) * 2, 2)
    }
  })
}

const materials = {
  acorn: ['#231b39', '#806044'],
  husk: ['#132432', '#357566'],
  shadow: ['#171331', '#643b5b'],
  bells: ['#211a39', '#734b57'],
  coal: ['#221632', '#84462e'],
  bones: ['#14223c', '#30566b'],
  meteorite: ['#171737', '#383677'],
  spring: ['#13213b', '#267171'],
  ice: ['#152642', '#4c899c'],
  platform: ['#251e37', '#75463e'],
  sump: ['#112435', '#266064'],
  roost: ['#111831', '#413563'],
  metro: ['#10162b', '#383856'],
  laundry: ['#211934', '#805161'],
}
export function* excavation(b, p, w, top, base, move) {
  if (w.pool) return yield* roots(b, w, move)
  const { d, line, disk, rnd } = b
  const { left, right, excavation: kind } = w
  const [ink, light] = materials[kind]
  const c = paint(p)
  for (let y = top; y < base; y += 6)
    d(blend(ink, light, 0.65 + 0.25 * sin(y / 94)), left, y, right - left + 1, 6)
  for (let x = left; x <= right; x++) {
    if (x % 128 === 0) yield
    const y = w.support.surface(x),
      h = w.surface(x) - y
    const a = drift(x / 47, 2, 11)
    d(ink, x, y, 1, 24 + a * 38)
    d(ink, x, y + h - 19 - a * 18, 1, 42)
  }

  if (deep(b, w, c, ink, light, move)) return
  if (kind === 'roost') {
    // Charcoal lines from a much earlier sighting of the marsh bird.
    const x = left + 290,
      y = w.surface(x) - 73
    const chalk = blend(light, p.rim, 0.5)
    disk(chalk, x, y, 42, 21)
    disk(ink, x - 2, y + 2, 38, 19)
    for (const sign of [-1, 1]) {
      line(chalk, x + sign * 19, y + 17, x + sign * 30, y + 37, 2)
      line(chalk, x + sign * 30, y + 37, x + sign * 38, y + 63, 2)
    }
    line(chalk, x + 35, y - 13, x + 59, y - 38, 3)
    line(chalk, x + 59, y - 38, x + 78, y - 34, 2)
    disk(chalk, x + 80, y - 33, 9)
    disk(ink, x + 83, y - 34, 3)
    line(chalk, x + 86, y - 32, x + 118, y - 27, 3)
    line(chalk, x - 38, y - 6, x - 62, y - 26, 3)
  }
  if (kind === 'ice') {
    for (let x = left; x < right; x += 29 + round(rnd() * 59)) {
      const y = w.support.surface(x) + 4
      const n = (w.surface(x) - y) * (0.29 + rnd() * 0.55)
      const tip = [x - 21, y + n]
      hull(b, '#1b395d', [[x - 34, y], [x + 31, y], tip])
      hull(b, '#295775', [[x - 15, y], [x + 21, y], tip])
      line('#80b3ba', x + 19, y + 2, ...tip)
      move((b, t) => {
        const u = (t * 0.4 + x * 0.03) % 1
        b.d('#90ded7', tip[0], tip[1] + u * u * 67, 1, 4)
        halo(b.ctx, tip[0], tip[1], 18, p.light)
      })
    }
    return
  }
  if (kind === 'metro' || kind === 'laundry') {
    const wash = kind === 'laundry'
    // Centre one drum on the passage. Its open and shut faces are
    // drawn with the other routes when the time of day is known.
    const door = wash && w.site.apertures.find((p) => p.outside === w)
    const start = door ? left + ((door.at - left) % 78) : left + 30
    for (let x = start; x < right; x += 78) {
      const y = w.surface(x) - 104
      disk(ink, x, y, 32, 38)
      d(ink, x - 32, y, 65, 181)
      if (door && x === door.at) continue
      if (wash) {
        disk(c.iron, x, y + 66, 32)
        disk(c.steel, x, y + 66, 28)
        disk(ink, x, y + 66, 22)
        move((b, t) => {
          for (let i = 0; i < 4; i++) {
            const a = (i * PI) / 2 + t + x
            b.disk(i % 2 ? c.red : c.steel, x + sin(a) * 12, y + 66 + cos(a) * 12, 7, 5)
          }
        })
      } else {
        for (let j = 0; j < 3; j++) {
          d(c.iron, x - 33, y + j * 18, 67, 15)
          d(c.shade, x - 33, y + j * 18 + 12, 67, 4)
        }
        d(c.ink, x - 23, y + 10, 48, 19)
        d(c.grain, x - 18, y + 13, 36, 11)
        d(c.ink, x - 1, y + 12, 3, 14)
        disk(c.iron, x, y + 55, 7)
      }
      d(c.dark, x - 39, y - 48, 12, 237)
      d(c.iron, x - 36, y - 48, 3, 237)
    }
    if (wash) {
      lineOf(b, c.wood, left, top + 38, right, top + 38, 68, 2)
      for (let x = left + 16; x < right - 10; x += 36) {
        const u = (x - left) / (right - left),
          y = top + 38 + 272 * u * (1 - u)
        d(rnd() < 0.5 ? c.steel : c.red, x, y, 23, 32 + rnd() * 13)
        d(c.grain, x + 3, y - 2, 3, 7)
      }
    } else {
      move((b, t) => {
        const x = left + 48 + ((t * 109) % (right - left - 95))
        halo(b.ctx, x, w.surface(x) - 85, 72, c.grain)
      })
    }
    return
  }
  for (let x = left + 41; x < right - 20; x += 109) {
    yield
    const y = w.surface(x),
      roof = w.support.surface(x)
    if (kind === 'roost') {
      for (let n = 0; n < 10; n++) {
        const a = x + n * 7,
          h = roof + 38 + rnd() * 67
        line(ink, a, roof, a, h, 3)
        disk(ink, a, h, 5, 9)
        d(c.rope, a - 2, h + 4, 3)
      }
      move((b, t) => {
        const a = x + sin(t * 1.6 + x) * 31,
          h = y - 65 + sin(x + t * 2) * 28
        b.disk(ink, a, h, 5, 4)
        for (const sign of [-1, 1]) b.line(ink, a, h, a + sign * 15, h + sin(t * 15 + x) * 9, 4)
      })
      continue
    }
    const wet = kind === 'sump'
    d(ink, x - 9, roof, 19, y - roof)
    d(light, x - 6, roof, 4, y - roof)
    for (const dir of [-1, 1]) line(ink, x, y - 49, x + dir * 52, y - 111, 6)
    if (wet) {
      d(c.shade, x - 32, y - 105, 64, 124)
      for (let i = 0; i < 5; i++) d(c.wood, x - 35, y - 102 + i * 24, 71, 4)
      move((b, t) => wheel(b, c, x, y - 87, 23, t * 0.63))
    } else {
      const v = roof + 67
      d(c.ink, x + 27, roof, 2, 66)
      d(c.grain, x + 23, v, 10, 13)
      move((b, t) => halo(b.ctx, x + 28, v + 7, round(31 + 3 * sin(t * 3 + x)), c.light))
    }
  }
}
