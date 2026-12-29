import { hull } from '../../lands/kit/behind/marks.js'
import { blend } from './palettes.js'
import { halo } from './light.js'
import { arcade, rail, rotor } from './craft.js'

const { sin, cos, round } = Math

// Starfall's instruments measure these same orbits from the shore.
// The brass rings are fixed to a high basalt spur, with their front
// arcs crossing the lamp and their planets revolving at different rates.
function armillary(b, p, x, y, t) {
  const { line, d, disk } = b
  const brass = blend(p.mid, p.rim, 0.62)
  const gold = blend(p.rim, p.light, 0.5)
  const blue = blend('#73efff', p.light, 0.35)
  hull(b, p.mid, [
    [x - 78, y + 153],
    [x - 47, y + 112],
    [x - 27, y + 102],
    [x - 18, y + 72],
    [x + 21, y + 72],
    [x + 40, y + 98],
    [x + 62, y + 116],
    [x + 70, y + 153],
  ])
  d(p.near, x - 14, y + 53, 29, 46)
  for (const s of [-1, 1]) {
    line(p.near, x + s * 10, y + 67, x + s * 51, y + 29, 5)
    line(brass, x + s * 10, y + 65, x + s * 51, y + 27)
    d(p.near, x - 23, y + 69, 47, 6)
    d(brass, x - 20, y + 69, 41, 2)
    d(brass, x + s * 8, y + 78, 2, 18)
  }
  disk(p.near, x, y, 59)
  disk(blend(p.sky, p.far, 0.45), x, y, 55)
  for (let i = 0; i < 60; i++) {
    const a = (i * Math.PI) / 30
    const r = i % 5 === 0 ? 48 : 53
    line(i % 5 === 0 ? gold : brass, x + cos(a) * r, y + sin(a) * r, x + cos(a) * 56, y + sin(a) * 56)
  }
  function ring(tilt, r, ratio, phase, c, front) {
    const point = (a) => {
      const u = r * cos(a),
        v = r * ratio * sin(a)
      return [x + u * cos(tilt) - v * sin(tilt), y + u * sin(tilt) + v * cos(tilt)]
    }
    const start = front ? 0 : Math.PI
    let prev = point(start)
    for (let j = 1; j <= 58; j++) {
      const q = point(start + (j * Math.PI) / 58)
      line(front ? brass : p.mid, ...prev, ...q, front ? 2 : 1)
      prev = q
    }
    if (sin(phase) >= 0 !== front) return
    const [a, v] = point(phase)
    disk(p.near, a, v, 6)
    disk(c, a, v, 4)
    disk(p.light, a - 1, v - 1, 2)
    halo(b.ctx, a, v, 14, c)
  }
  for (const front of [false, true]) {
    if (front) {
      halo(b.ctx, x, y, 41, gold)
      disk(brass, x, y, 16)
      disk(gold, x, y, 13)
      disk(p.light, x - 2, y - 2, 10)
    }
    ring(0.5, 72, 0.29, 0.45 * t, blue, front)
    ring(-0.62, 80, 0.36, 2.35 - t * 0.28, gold, front)
    ring(1.19, 51, 0.41, 1.38 + t * 0.57, p.rim, front)
  }
}

function constellation(b, p, x, drop, t) {
  const stars = [
    [-345, 79],
    [-281, 35],
    [-226, 55],
    [-159, 98],
    [-138, 42],
    [-85, 64],
    [0, 99],
    [113, 52],
    [176, 83],
    [243, 62],
    [289, 28],
    [324, 74],
    [419, 59],
  ]
  for (let i = 0; i < stars.length; i++) {
    const [u, v] = stars[i]
    const a = x + u,
      y = drop + v
    if (i) {
      const [k, h] = stars[i - 1]
      b.line(p.light + '59', x + k, drop + h, a, y)
    }
    const glint = Math.max(0, sin(t * 1.7 - i * 0.97)) ** 6
    const size = 1 + round(glint * 3)
    b.d(p.light, a - size, y, 2 * size + 1)
    b.d(p.light, a, y - size, 1, 2 * size + 1)
    halo(b.ctx, a, y, 6 + size * 3, p.light)
  }
  armillary(b, p, x, drop + 99, t)
}

// These landmarks live in the space between roads. The journey fixes
// their position, while wind, rotors, lamps and water keep their own time.
export function aboveClouds(b, p, W, u, t, drop, vista) {
  const { d, disk, line } = b
  const x = round(W / 2 + 454 - 1126 * u)
  const y = drop + 74 + sin(t * 0.67) * 8
  if (vista === 'constellation') return constellation(b, p, x + 104, drop, t)
  if (vista === 'airship') {
    // A packet ship drops through the cloud deck on its way to the port.
    const v = y + 36 * (u - 0.45)
    for (const s of [-1, 1])
      hull(b, p.near, [
        [x - 44, v],
        [x - 74, v + s * 23],
        [x - 72, v],
      ])
    disk(p.near, x, v, 62, 23)
    disk(p.mid, x + 3, v - 3, 57, 19)
    disk(p.far, x + 5, v - 10, 49, 11)
    for (const i of [-2, -1, 0, 1, 2]) {
      const u = x + i * 19,
        dy = 22 * Math.sqrt(1 - (i * 0.31) ** 2)
      line(p.near, u, v - dy, u + i * 2, v + dy)
      line(p.near, u + i * 2, v + dy, x + i * 11, v + 35)
    }
    d(p.near, x - 28, v + 34, 55, 12)
    d(p.rim, x - 26, v + 35, 50)
    for (let j = 0; j < 6; j++) d(p.light, x - 21 + j * 8, v + 38, 4, 4)
    line(p.near, x - 32, v + 40, x - 19, v + 40, 2)
    const blade = round(11 * sin(12 * t))
    line(p.near, x - 34, v + 40 - blade, x - 34, v + 40 + blade, 3)
    d(p.light, x + 61, v, 3, 3)
    halo(b.ctx, x + 62, v, 14, p.light)
  } else if (vista === 'mills') {
    for (const j of [-1, 0, 1]) {
      const a = x + j * 207,
        v = drop + 129 + sin(j * 18) * 12
      const color = blend(p.far, p.mid, 0.42)
      disk(color, a, v + 89, 97, 75)
      hull(b, p.mid, [
        [a - 16, v + 21],
        [a - 9, v - 28],
        [a + 9, v - 28],
        [a + 16, v + 20],
      ])
      hull(b, p.near, [
        [a - 14, v - 27],
        [a, v - 41],
        [a + 14, v - 27],
      ])
      rotor(b, p, a, v - 21, 36, t * 0.55 + 1.6 * j, 4)
      d(p.light, a + 6, v - 5, 4, 8)
    }
  } else {
    for (let i = 0; i < 8; i++) {
      const h = i ? 7 + (i % 3) : 26
      const a = x + i * 39 + sin(i + t) * 14,
        v = y + i * 5 + sin(i * 2 + t) * 21
      const flap = h * sin(t * 3.8 + i)
      hull(b, p.light, [
        [a - h, v],
        [a + h, v - h],
        [a, v + 5],
      ])
      hull(b, p.rim, [
        [a - h, v],
        [a + h * 0.85, v + flap],
        [a, v],
      ])
      line(p.mid, a - h, v, a, v + 3)
      for (let j = 0; j < 4; j++) d(p.light + '87', a + h + j * 7, v - j * 3, 3, 2)
    }
  }
}

export function drownedBells(b, p, W, level, u, t) {
  const { d, disk, line } = b
  // Only the belfries break the surface of this flooded valley.
  for (const [j, distance, high] of [
    [-1, -354, 64],
    [0, -78, 107],
    [1, 177, 76],
    [2, 495, 92],
  ]) {
    const x = round(W * 0.5 + (0.34 - u) * 963 + distance)
    if (x < -100 || x > W + 100) continue
    const v = level - high
    const edgeLight = blend(p.rim, p.mid, 0.69)
    for (const s of [-1, 1]) {
      d(p.mid, x + s * 31 - 6, v, 12, level - v + 14)
      d(p.far, x + s * 31 - 6, v, 2, level - v)
      d(p.near, x + s * 31 - 9, v + 55, 18, 8)
      for (let i = 10; i < high; i += 13) d(p.near, x + s * 31 - 5, v + i, 11)
      d(edgeLight, x + s * 31 - 9, v + 56, 18)
      line(p.near, x + s * 29, v + 22, x + s * 13, v + 4, 3)
    }
    hull(b, p.mid, [
      [x - 43, v],
      [x, v - 31],
      [x + 43, v],
    ])
    hull(b, p.near, [
      [x, v - 31],
      [x + 43, v],
      [x + 11, v],
    ])
    d(p.near, x - 44, v, 88, 9)
    d(p.far, x - 44, v, 88, 2)
    d(p.mid, x - 34, v + 60, 67, level - v - 50)
    d(p.near, x - 24, v + 64, 48, level - v - 56)
    for (let i = 0; i < 3; i++) d(p.far, x - 18 + i * 15, v + 68, 6, 28)
    line(edgeLight, x - 43, v - 1, x, v - 31, 2)
    line(edgeLight, x + 42, v - 1, x + 1, v - 31)
    d(p.near, x - 1, v - 40, 3, 12)
    disk(edgeLight, x, v - 41, 3)
    if (high > 95) {
      d(p.mid, x - 8, v - 18, 16, 13)
      disk(p.near, x, v - 11, 7)
      disk(p.rim, x, v - 11, 5)
      d(p.mid, x - 5, v - 12, 11, 2)
    }
    const clock = t * (1.1 + j * 0.17) + j * 0.94
    const angle = sin(clock) * 0.52
    const a = x + sin(angle) * 26,
      z = v + 7 + cos(angle) * 26
    line(p.mid, x, v + 3, a, z, 4)
    const edge = (i, h) => [a + cos(angle) * i + sin(angle) * h, z - sin(angle) * i + cos(angle) * h]
    const copper = blend(p.light, p.far, 0.46)
    disk(copper, a, z, 11)
    hull(b, copper, [edge(-11, 0), edge(11, 0), edge(17, 15), edge(-17, 15)])
    const [q, m] = edge(0, 19)
    disk(p.light, q, m, 4)
    const [a1, b1] = edge(-16, 13),
      [a2, b2] = edge(16, 13)
    line(p.light, a1, b1, a2, b2, 2)
    const [a3, b3] = edge(-7, -4),
      [a4, b4] = edge(-11, 9)
    line(p.light + 'b0', a3, b3, a4, b4, 2)
    const age = ((clock + (5 * Math.PI) / 2) % Math.PI) / Math.PI
    if (age < 0.41) halo(b.ctx, q, m, 34 - round(58 * age), p.light)
    const r = 34 + age * 65
    for (const s of [-1, 1]) {
      d(p.light + (age < 0.4 ? '9f' : '4d'), x + s * r, level - 1, s * (18 - 14 * age))
      d(p.rim, x + s * 31 - 7, level - 1, 15)
    }
  }
}

export function books(b, p, W, H, u, t) {
  const { d, line } = b
  const c = blend(p.far, p.mid, 0.49)
  for (let j = 0; j < 5 + W / 175; j++) {
    const x = round(175 * j - u * 721)
    const y = 118 + sin(j * 42) * 48
    for (let i = 0; i < 6; i++) {
      const a = x + sin(j * 3 + i) * 9,
        v = y + i * 18
      d(p.near, a, v, 105, 18)
      d(c, a + 4, v + 3, 97, 10)
      d(p.far, a + 4, v + 8, 96)
      d(p.near, a + 89, v, 9, 17)
      d(p.rim, a + 91, v + 3, 2, 9)
    }
    d(p.near, x, y + 108, 105, H)
  }
  // Sheets torn from the stacks fold themselves into a loose flock.
  for (let i = 0; i < 23; i++) {
    const x = round((i * 91 + W * 4 - u * 1331) % (W + 92)) - 42
    const y = 94 + sin(t * 0.62 + i * 13) * 46
    const v = 10 * sin(t * 4.4 + i)
    for (const s of [-1, 1]) {
      hull(b, s > 0 ? p.rim : p.light, [
        [x, y],
        [x + s * 12, y + v],
        [x + s * 14, y + v + 5],
        [x, y + 5],
      ])
      line(p.mid, x, y, x + s * 9, y + v * 0.6)
    }
  }
}

export function highRail(b, p, W, H, u, t, vista) {
  const { d, line } = b
  if (vista === 'trestle') {
    const left = -round(u * 720)
    const y = 122
    arcade(b, p, left, y, Math.ceil((W + 720) / 92), 92, 47, H)
    rail(b, p, left + W / 2 + 360, y - 4, t, true)
    for (let j = 0; j < (W + 720) / 92; j++) {
      const x = left + j * 92 + 9
      line(p.near, x, y, x, y - 38, 3)
      d(p.near, x - 7, y - 39, 15, 3)
      d(p.light, x - 3, y - 38, 8, 2)
    }
  } else {
    // Schematic lines meet the snow line. Beyond it the drawn mountains
    // take on volume, one face at a time.
    for (let j = 0; j < 9 + W / 211; j++) {
      const x = round(j * 211 - u * 1071)
      const top = round(23 + 25 * (1 + sin(j * 2.1)))
      const full = j < 4
      const slope = x - 112
      const color = blend(p.far, p.light, 0.32)
      if (full) {
        hull(b, p.mid, [
          [x - 143, H],
          [slope, 183],
          [x, top],
          [x + 165, 239],
          [x + 210, H],
        ])
        hull(b, color, [
          [x - 143, H],
          [slope, 183],
          [x, top],
          [x - 19, 156],
          [x + 15, 227],
          [x + 32, H],
        ])
        hull(b, p.light, [
          [x - 31, top + 48],
          [x, top],
          [x + 28, top + 38],
          [x + 7, top + 29],
          [x - 7, top + 39],
          [x - 13, top + 30],
        ])
      }
      for (let i = 0; i < 165; i += 5) {
        const v = top + i
        if (!full) {
          d(p.rim, x - i * 0.65, v, 2, 3)
          d(p.rim, x + i * 0.78, v, 2, 3)
        }
        if (!(i % 25)) d(p.rim + '62', x - i * 0.65, v, i * 1.3)
      }
      d(p.rim, x - 5, top, 11)
      d(p.light, x, top - 5, 1, 11)
    }
    for (let j = 0; j < 82; j++)
      d(p.light + 'ba', (j * 186 - 911 * u + 1336) % (W + 14), (j * 63 + t * 31) % H, 2, 2)
  }
}
