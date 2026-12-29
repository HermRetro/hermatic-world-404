import { isLift, position } from './household.js'
import { halo } from '../scenery/light.js'
import { lineOf, wheel } from './craft.js'
const { round, abs, min, sqrt, sin } = Math
export function soffit(p, x) {
  const points = p.roofline
  const k = points.findIndex(([u]) => u >= x)
  if (k < 1) return -points[k === 0 ? 0 : points.length - 1][1]
  const [a, h] = points[k - 1],
    [z, v] = points[k]
  return -round(h + ((x - a) * (v - h)) / (z - a))
}

// The cut edge of the roof is drawn after machinery, so it also masks
// moving details (rain in the glass house, letters on the conveyor).
export function cutaway(b, c, p) {
  const { d, line } = b
  const a = p.left - p.x - 10,
    z = p.right - p.x + 10
  const stone = ['stone', 'lamp', 'pump', 'clock', 'glass'].includes(p.roof)
  const trim = stone ? c.iron : c.shade
  for (let x = a; x <= z; x++) {
    const y = soffit(p, x)
    d(c.ink, x, -650, 1, 650 + y)
    d(trim, x, y, 1, 8)
    d(stone ? c.steel : c.wood, x, y, 1, 2)
    d(c.ink, x, y + 8, 1, 4)
    for (let i = 0; i < 6; i++) d(c.ink + '16', x, y + 12, 1, 3 + i * 4)
    if ((x - a) % 26 === 0) d(c.ink, x, y, 1, 7)
  }
  for (const side of [-1, 1]) {
    const edge = side < 0 ? a : z
    const y = soffit(p, edge)
    d(c.ink, edge, -650, side * 412 - edge, 765)
    d(trim, edge, y, side * 6, -y + 7)
    d(stone ? c.steel : c.wood, edge, y, side * 2, -y)
    for (let j = 0; j < 11; j++) d(c.ink + '12', edge, y, -side * (3 + j * 2), -y)
    if (stone) for (let j = -10; j > y; j -= 21) line(c.ink, edge, j, edge + side * 6, j, 2)
  }
  d(c.ink, -412, 0, 824, 115)
  for (let x = a; x < z; x += stone ? 30 : 20) {
    const n = stone ? 29 : 19
    d(c.dark, x, 1, n, stone ? 23 : 16 + round(3 * sin(x)))
    d(trim, x, 3, n, stone ? 10 : 5)
    d(stone ? c.iron : c.wood, x, 2, n, 2)
  }
  d(c.rim, a, 0, z - a + 1, 2)
}

function arcade(b, c, a, z, y, stone) {
  const { d, disk } = b
  const span = z - a,
    r = span / 2 - 11
  for (let i = 0; i <= span; i++) {
    const x = a + i
    const t = (i - span / 2) / r
    const h = abs(t) >= 1 ? -y : 17 + round(min(65, r * 0.62) * (1 - sqrt(1 - t * t)))
    const bottom = y + h
    d(c.ink, x, y, 1, bottom - y)
    d(stone, x, y + 3, 1, bottom - y - 7)
    if (abs(t) < 1) d(c.wood, x, bottom - 6, 1, 2)
  }
  for (const x of [a, z - 10]) {
    d(c.ink, x - 2, y, 15, -y)
    d(stone, x, y, 11, -y)
    d(c.wood, x + 1, y, 2, -y)
    for (const v of [y + 12, y + 53, -12]) {
      d(c.dark, x - 4, v, 19, 10)
      d(stone, x - 3, v + 1, 17, 5)
      d(c.wood, x - 3, v + 1, 17)
    }
  }
  disk(c.ink, (a + z) / 2, y + 16, 7)
  disk(c.wood, (a + z) / 2, y + 16, 4)
}

// The rear banister crosses the ground storey in depth. It has a light
// cap only at its two newels, where the player can choose another floor.
function railing(b, c, x, y, metal) {
  b.d(c.ink, x - 4, y - 31, 9, 32)
  b.d(metal ? c.iron : c.shade, x - 2, y - 29, 5, 29)
  b.d(metal ? c.steel : c.wood, x - 2, y - 27, 2, 26)
  b.disk(c.ink, x, y - 31, 5)
  b.disk(c.grain, x, y - 31, 3)
  b.d(c.cloth, x - 1, y - 33, 2, 2)
}
function flight(b, c, l, low, high, metal) {
  const { d, line } = b
  const rise = low - high
  const ramp = l.kind === 'ramp',
    spiral = l.kind === 'spiral'
  const side = Math.sign(l.to - l.from)
  const face = metal ? c.iron : c.shade
  const trim = metal ? c.steel : c.wood
  const n = ramp ? 18 : round(rise / 5.4)
  // The tread spacing follows the same curved projection as the walker.
  for (let i = 0; i < n; i++) {
    const f = i / n,
      next = (i + 1) / n
    const a = round(position(l, f)),
      z = round(position(l, next))
    const y = round(low - rise * f),
      v = round(low - rise * next)
    if (ramp) {
      line(c.ink, a - 4, y, z - 4, v, 10)
      line(c.pine, a - 3, y, z - 3, v, 6)
      line(c.rim, a, y, z, v, 2)
    } else {
      const left = Math.min(a, z),
        width = abs(z - a) + 1
      d(c.ink, left, y - 2, width, 19)
      d(face, left, y, width, 12)
      d(c.ink, left - 2, y - 2, width + 4, 5)
      d(i % 5 ? trim : c.grain, left - 1, y - 1, width + 1, 2)
      if (l.kind === 'library' || l.kind === 'choir') d(c.red, left, y + 2, width - 1, 3)
      line(trim, a, y + 10, z, v + 10, 2)
    }
    if (i % 4 === 2 && (!spiral || (f > 0.1 && f < 0.9))) {
      d(c.ink, a - 2, y - 25, 5, 25)
      d(trim, a, y - 25, 1, 25)
    }
    if (i % 8 === 6 && !spiral && y < low - 38) {
      d(c.ink, a - 5, y + 7, 11, low - y - 7)
      d(face, a - 3, y + 10, 7, low - y - 10)
      d(trim, a - 2, y + 12, 1, low - y - 12)
      line(c.ink, a, y + 31, a + side * 29, y - 8, 5)
      line(face, a, y + 31, a + side * 29, y - 8, 3)
    }
    line(c.ink, a - 2, y - 28, z - 2, v - 28, 5)
    line(trim, a - 1, y - 27, z - 1, v - 27, 2)
  }
  railing(b, c, l.from, low, metal)
  railing(b, c, l.to, high, metal)
}
function shaft(b, c, p, l, y) {
  const { d, line } = b
  const x = l.from,
    top = soffit(p, x) + 10
  d(c.ink, x - 37, top, 74, -top)
  d(c.dark, x - 32, top, 64, -top)
  for (const s of [-1, 1]) {
    const u = x + s * 28
    d(c.iron, u - 3, top, 7, -top)
    d(c.steel, u - 2, top, 2, -top)
    for (let v = top; v < 0; v += 37) d(c.wood, u - 4, v, 9, 4)
    line(c.iron, x, top, u, top + 46, 4)
  }
  d(c.iron, x - 37, y - 84, 74, 10)
  d(c.grain, x - 34, y - 84, 68, 2)
}
export function liftCar(b, c, g, p) {
  const l = p.levels[0]
  if (!l || !isLift(l)) return
  const { d, line } = b,
    x = l.from
  const r = g.room
  const y =
    r?.place === p && r.flight
      ? round(g.hero.y - p.y)
      : r?.place === p && r.floor === p.floors[1]
        ? -l.rise
        : 0
  const top = -l.rise - 80
  wheel(b, c, x, top, 16, -y * 0.044)
  for (const q of [-1, 1]) {
    d(c.rope, x + q * 11, top, 1, y - 60 - top)
    d(c.ink, x + q * 24 - 3, y - 65, 7, 66)
    d(c.wood, x + q * 24 - 1, y - 64, 3, 64)
    line(c.grain, x + q * 23, y - 61, x + q * 10, y - 47, 2)
    d(c.iron, x + q * 26 - 3, y - 29, 8, 23)
  }
  d(c.ink, x - 30, y - 68, 60, 10)
  d(p.plan === 'well' ? c.iron : c.red, x - 28, y - 66, 56, 6)
  d(c.grain, x - 28, y - 66, 56, 2)
  d(c.ink, x - 30, y, 61, 12)
  d(c.rim, x - 29, y, 59, 3)
  d(c.wood, x - 28, y + 3, 57, 5)
  for (let i = 0; i < 6; i++) d(c.ink, x - 27 + 10 * i, y + 4, 5, 4)
  d(c.light, x - 4, y - 58, 8, 4)
  halo(b.ctx, x, y - 55, 39, c.light)
}

export function buildLevels(b, c, p) {
  const { d, line, disk } = b
  for (const [i, l] of p.levels.entries()) {
    const low = round(p.floors[i].top - p.y)
    const high = -l.rise
    const metal = ['cage', 'iron', 'spiral', 'ramp'].includes(l.kind)
    const left = l.left + (isLift(l) ? 57 : 0),
      right = l.right
    const face = metal ? c.iron : c.shade
    const rim = metal ? c.steel : c.wood
    if (['stone', 'library', 'choir'].includes(l.kind)) {
      arcade(b, c, left, right, high, l.kind === 'library' ? c.shade : c.iron)
    } else if (l.kind === 'spiral') {
      // A stone return embedded in the drum at alternating sides.
      for (const x of [left + 4, right - 4]) {
        const edge = Math.sign(x) * 235
        line(c.ink, x, high + 6, edge, high + 51, 8)
        line(c.iron, x + 1, high + 6, edge, high + 51, 5)
        line(c.steel, x + 2, high + 6, edge, high + 51, 1)
      }
    } else {
      for (const x of [left + 10, right - 11]) {
        d(c.ink, x - 7, high, 15, -high)
        d(face, x - 5, high, 11, -high)
        d(rim, x - 4, high, 2, -high)
        d(c.ink, x - 9, -13, 19, 13)
        d(face, x - 8, -12, 17, 8)
        d(rim, x - 7, -12, 15, 2)
        const dir = x < left + 20 ? 1 : -1
        line(c.ink, x - 4, high + 53, x + dir * 52, high + 5, 8)
        line(face, x - 2, high + 53, x + dir * 52, high + 6, 5)
        line(rim, x, high + 53, x + dir * 52, high + 6)
      }
    }
    const width = right - left
    for (let j = 0; j < 8; j++) d(c.ink + '13', left, high + 11, width, 2 + 3 * j)
    d(c.ink, left, high, width + 1, 17)
    d(face, left + 1, high + 2, width - 1, 11)
    d(rim, left, high + 2, width, 3)
    if (l.kind === 'ship') lineOf(b, c.rope, left + 5, high + 8, right - 8, high + 8, 22)
    for (let x = left + 13; x < right - 5; x += metal ? 17 : 32) {
      d(c.ink, x, high + 4, 2, 7)
      disk(rim, x + 4, high + 8, 1)
    }
    d(c.rim, left, high, width + 1, 2)
    if (isLift(l)) shaft(b, c, p, l, high)
    else flight(b, c, l, low, high, metal)
  }
}
