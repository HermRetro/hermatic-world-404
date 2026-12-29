import { hull, limb } from '../../lands/kit/behind/marks.js'
import { halo } from '../scenery/light.js'
import { lineOf, wheel } from '../life/craft.js'

const { sin, cos, PI, round, abs } = Math

// The tide walker straddles the boardwalk. The gait is driven by distance
// along it, so the feet stop paddling when the shell settles at the pier.
function turtle(b, c, w, q, t) {
  const { disk, line } = b
  const x = round(w.x),
    y = round(w.top)
  const step = (x - q.x) * 0.046
  for (const side of [-1, 1]) {
    const foot = x + side * 42 + sin(step) * side * 12
    const ground = q.site.floor.surface(foot) - 3 - Math.max(0, side * cos(step)) * sin(PI * w.time) * 17
    const leg = [
      [x + side * 29, y + 42, 17],
      [foot - side * 4, ground - 16, 11],
      [foot, ground - 7, 10],
    ]
    limb(b, c.ink, leg, 3)
    limb(b, c.pine, leg)
    disk(c.dark, foot + 3, ground - 3, 14, 6)
    for (let i = 0; i < 3; i++) disk(c.sage, foot + 6 * i, ground - 3, 3, 2)
  }
  const face = y + 37 + 4 * sin(t * 1.8)
  const neck = [
    [x + 43, y + 54, 14],
    [x + 73, y + 49, 11],
    [x + 86, face, 11],
  ]
  limb(b, c.ink, neck, 2)
  limb(b, c.pine, neck)
  disk(c.ink, x + 96, face, 24, 17)
  disk(c.sage, x + 96, face, 21, 14)
  disk(c.pine, x + 98, face + 5, 19, 9)
  disk(c.ink, x + 102, face - 4, 6)
  if (t % 5 < 4.8) disk(c.cloth, x + 104, face - 5, 2)
  line(c.ink, x + 104, face + 6, x + 117, face + 4, 2)
  disk(c.ink, x, y + 39, 73, 38)
  disk(c.pine, x, y + 35, 69, 37)
  disk(c.dark, x, y + 53, 67, 18)
  for (let k = -2; k <= 2; k++) {
    const a = x + k * 24,
      z = y + 3 + abs(k) * 3
    hull(b, c.ink, [
      [a - 14, z + 3],
      [a, z],
      [a + 14, z + 3],
      [a + 9, z + 30],
      [a, z + 38],
      [a - 11, z + 30],
    ])
    hull(b, c.sage, [
      [a - 12, z + 5],
      [a, z + 1],
      [a + 12, z + 5],
      [a + 7, z + 28],
      [a, z + 34],
      [a - 9, z + 28],
    ])
    disk(c.pine, a, z + 18, 8, 12)
    disk(c.wood, a - 2, z + 13, 3, 5)
  }
  for (let i = -5; i <= 5; i++) disk(c.sage, x + i * 12, y + 50 + 5 * cos(i * 0.51), 7, 3)
}
function petrel(b, c, w, t) {
  const x = w.x,
    y = w.top
  const flap = sin(t * 3.4),
    { disk, line } = b
  const wing = (u, v, ink) => {
    hull(b, ink, [
      [u - 19, y + 15],
      [u + 30, y + 15],
      [u + 84, v + 21],
      [u + 130, v],
      [u + 62, v + 5],
    ])
    for (let i = 0; i < 6; i++)
      line(c.iron, u + 77 - i * 7, v + 10 + i * 3, u + 122 - i * 9, v + 4 + i * 4, 3)
  }
  wing(x - 52, y - 47 + flap * 44, c.iron)
  hull(b, c.ink, [
    [x + 34, y + 8],
    [x + 111, y + 1],
    [x + 88, y + 17],
    [x + 110, y + 27],
    [x + 40, y + 24],
  ])
  disk(c.ink, x, y + 19, 74, 22)
  disk(c.ice, x - 6, y + 23, 65, 14)
  disk(c.ink, x - 66, y + 9, 23, 20)
  disk(c.ice, x - 68, y + 13, 18, 13)
  hull(b, c.grain, [
    [x - 82, y + 8],
    [x - 115, y + 12],
    [x - 88, y + 17],
    [x - 82, y + 17],
  ])
  disk(c.dark, x - 71, y + 6, 6)
  disk(c.cloth, x - 73, y + 5, 2)
  wing(x - 10, y + 36 + flap * 28, c.dark)
  line(c.steel, x - 29, y + 13, x + 20, y + 13, 3)
}

function pendulum(b, c, w, q, t) {
  const { d, line, disk } = b
  const x = w.x,
    y = w.top,
    a = (q.x + q.u) / 2,
    half = a - q.x
  const h = q.y + q.bow - (q.bow * q.bow + half * half) / (2 * q.bow)
  const planet = q.kind === 'planet',
    bell = q.kind === 'censer'
  if (planet) {
    for (let i = 0; i <= 72; i++) {
      const theta = (i * PI) / 72
      disk(c.ice + '79', a - half * cos(theta), h - half * sin(theta), i % 6 === 0 ? 2 : 1)
    }
    disk(c.ink, a, h, 49)
    disk(c.wood, a, h, 43)
    disk(c.grain, a, h, 33)
    disk(c.cloth, a, h, 26)
    halo(b.ctx, a, h, 88, c.rope)
  } else {
    // Paired arches terminate at the stone or gear housing.
    const base = q.site.floor.surface(a)
    d(c.ink, a - 32, h, 64, base - h)
    d(c.dark, a - 25, h, 50, base - h)
    for (const k of [-1, 1]) {
      d(c.iron, a + k * 23 - 3, h, 6, base - h)
      line(c.iron, a + k * 23, h + 113, a + k * 94, h, 7)
    }
    d(c.ink, a - 105, h - 8, 211, 17)
    d(c.shade, a - 104, h - 6, 209, 5)
    if (!bell) {
      disk(c.ink, a, h, 112)
      disk(c.wood, a, h, 104)
      disk(c.dark, a, h, 99)
      for (let i = 0; i < 60; i++) {
        const phi = (2 * PI * i) / 60,
          l = i % 5 ? 92 : 79
        line(
          i % 5 ? c.wood : c.cloth,
          a + sin(phi) * l,
          h - cos(phi) * l,
          a + sin(phi) * 97,
          h - cos(phi) * 97,
          i % 5 ? 1 : 4,
        )
      }
      line(c.grain, a, h, a + 61 * sin(t * 0.13), h - 61 * cos(t * 0.13), 6)
    }
  }
  line(c.ink, a - 4, h, x - 4, y + 15, 9)
  line(c.grain, a - 1, h, x - 1, y + 15, 3)
  wheel(b, c, a, h, 17, w.time * PI)
  if (bell) {
    for (let i = 0; i < 16; i++) {
      const p = (t * 0.54 + i * 0.34) % 1
      disk(c.rope + '42', x + sin(i * 6.1 + p * 5) * 29, y - 9 - p * 68, 1 + p * 4)
    }
    disk(c.ink, x, y + 8, 45, 27)
    disk(c.wood, x, y + 7, 42, 24)
    for (let i = -2; i <= 2; i++) disk(c.light, x + i * 12, y + 16, 3, 6)
    halo(b.ctx, x, y + 15, 39, c.grain)
  } else {
    disk(c.ink, x, y + 18, 42)
    disk(planet ? c.steel : c.grain, x, y + 18, 39)
    disk(planet ? c.iron : c.wood, x + 4, y + 20, 31)
    if (planet) {
      lineOf(b, c.ink, x - 57, y + 11, x + 57, y + 11, 20, 6)
      lineOf(b, c.rope, x - 57, y + 11, x + 57, y + 11, 20, 3)
    } else disk(c.grain, x, y + 18, 12)
  }
}
export function passage(b, c, w, q, t) {
  const { d, line, disk } = b
  const x = round(w.x),
    y = round(w.top),
    r = q.r
  switch (q.kind) {
    case 'pendulum':
    case 'censer':
    case 'planet':
      return pendulum(b, c, w, q, t)
    case 'petrel':
      return petrel(b, c, w, t)
    case 'turtle':
      return turtle(b, c, w, q, t)
    case 'tender': {
      // Two slings under the abbey truss carry a boat to its launch.
      const bridge = q.site.walks.find((a) => a.trail === 'Abbey Walk')
      for (const k of [-1, 1]) {
        const u = x + k * 38,
          v = bridge.surface(u) + 14
        line(c.ink, u - 1, v, u - 1, y + 18, 3)
        line(c.rope, u, v, u, y + 17)
        wheel(b, c, u, v, 10, w.time * 24)
      }
      hull(b, c.ink, [
        [x - 65, y - 6],
        [x - 39, y + 31],
        [x + 42, y + 31],
        [x + 68, y - 6],
        [x + 42, y],
        [x - 47, y],
      ])
      for (let i = 0; i < 4; i++)
        d(i === 1 ? c.grain : c.wood, x - 55 + i * 5, y + 3 + i * 6, 111 - i * 10, 5)
      for (const k of [-1, 1]) d(c.dark, x + k * 35 - 3, y + 2, 6, 27)
      break
    }
    case 'shuttle': {
      for (let i = -5; i <= 5; i++)
        line(i % 2 ? c.wood : c.grain, q.x - 77, q.y + i * 5 + 25, q.u + 77, q.v + i * 5 - 3)
      hull(b, c.ink, [
        [x - 70, y + 8],
        [x - r, y - 5],
        [x + r, y - 5],
        [x + 70, y + 8],
        [x + r, y + 23],
        [x - r, y + 23],
      ])
      disk(c.wood, x, y + 9, 61, 11)
      d(c.dark, x - 37, y + 3, 75, 13)
      for (let i = -12; i < 12; i++) d(i % 4 ? c.cloth : c.red, x + i * 2, y + 2, 2, 15)
      break
    }
    case 'pulse':
    case 'meteor': {
      const star = q.kind === 'meteor'
      for (let i = 0; i < 50; i++) {
        const u = (i * 0.33 + t * 0.58) % 1
        const v = star ? u * 34 * sin(i) + u * u * 80 : 14 * sin(i + t * 5 + u * 18)
        d(i % 3 ? c.ice : c.grain, x - u * (star ? 145 : 90), y + v + 11, 1 + 6 * (1 - u), 2)
      }
      if (star) {
        disk(c.ink, x, y + 15, 42, 22)
        disk(c.iron, x, y + 14, 38, 20)
        disk(c.steel, x + 15, y + 12, 16, 9)
      } else for (let a = -r; a < r; a += 4) d(c.steel, x + a, y, 3, 9 + sin(a * 0.25 + t * 6) * 7)
      halo(b.ctx, x, y + 9, 49, c.ice)
      break
    }
    case 'bubble':
    case 'geyser': {
      const gas = q.kind === 'bubble'
      const foot = q.site.floor.surface(x)
      if (gas) {
        disk(c.ice + '6c', x, y + 32, 45, 34)
        disk(c.ink + 'b4', x, y + 32, 42, 31)
        disk(c.cloth, x - 30, y + 16, 6, 3)
        disk(c.ice, x + 31, y + 44, 4)
      } else {
        for (let i = -8; i <= 8; i++) {
          const u = x + i * 4
          const v = 6 * sin(i * 4 + t * 6)
          line(i % 3 ? c.steel + '96' : c.ice, u, y + 4, u + v, foot, 4)
          disk(c.ice, x + i * 5, y + 5, 6, 4 + sin(i + t * 6) * 2)
        }
      }
      for (let i = 0; i < 20; i++) {
        const u = (t * 0.5 + 0.342 * i) % 1
        disk(c.ice + 'a7', x + sin(i * 2 + u) * 52, foot - u * (foot - y), gas ? 1 + 3 * u : 1, 4)
      }
      break
    }
    case 'pillow':
      for (const k of [-1, 1]) disk(c.ink, x + k * 45, y + 6, 11, 14)
      disk(c.ink, x, y + 14, 58, 21)
      disk(c.ice, x, y + 13, 55, 18)
      disk(c.cloth, x - 3, y + 7, 49, 11)
      lineOf(b, c.steel, x - r, y + 10, x + r, y + 10, 7, 2)
      for (let j = 0; j < 4; j++) disk(c.cloth, x + 60 + j * 14, y - 8 + sin(t + j) * 6, 4 - j)
      break
    case 'crescent':
      for (let i = -55; i <= 55; i++) {
        const h = Math.sqrt(55 * 55 - i * i)
        const v = y - 18 + h
        const a = y - 18 + Math.max(0, h * 0.9 - 11)
        d(c.ink, x + i, a - 1, 1, v - a + 4)
        d(c.rope, x + i, a, 1, v - a + 2)
        d(c.cloth, x + i, a, 1, 4)
      }
      halo(b.ctx, x, y + 13, 48, c.rope)
      break
    case 'kite': {
      for (const k of [-1, 1]) {
        const tip = [x + k * 88, y - 99 + 5 * sin(t * 2)]
        line(c.ink, x + k * r, y, ...tip, 2)
        hull(b, c.ink, [[x, y - 54], tip, [x, y - 137]])
        hull(b, k < 0 ? c.red : c.grain, [
          [x + 2 * k, y - 60],
          [tip[0] - 6 * k, tip[1]],
          [x + 2 * k, y - 131],
        ])
        line(c.cloth, x, y - 85, ...tip, 2)
        for (let i = 1; i <= 6; i++)
          d(i % 2 ? c.red : c.rope, tip[0] - i * 5 - 5 * sin(t * 4 + i), tip[1] + i * 7, 6, 4)
      }
      d(c.wood, x - r, y, 2 * r, 7)
      break
    }
    case 'puff': {
      disk(c.ink, x, y + 18, r, 22)
      disk(c.ice, x, y + 16, r - 3, 19)
      for (let j = 0; j < 10; j++) {
        const a = (j * 2 * PI) / 10
        disk(c.cloth, x + 32 * cos(a), y + 18 + sin(a) * 12, 9, 7)
        const v = (t * 0.47 + 0.6 * j) % 1
        disk(c.rope, x + sin(j + t) * 35, y + 28 + 53 * v, 2)
      }
      break
    }
    case 'samara':
    case 'cinder': {
      const fire = q.kind === 'cinder'
      const tip = x + (fire ? -1 : 1) * 72
      const h = y - 46 + 12 * sin(t * 3)
      hull(b, c.ink, [
        [x - r - 3, y],
        [x + r + 4, y],
        [tip, h],
        [x, y + 24],
      ])
      disk(c.ink, x, y + 8, r, 14)
      disk(fire ? c.red : c.sage, x, y + 8, r - 3, 11)
      hull(b, fire ? c.grain : c.pine, [
        [x, y + 17],
        [tip, h],
        [x + (fire ? -r : r), y + 10],
      ])
      line(c.rope, x, y + 11, tip, h, 2)
      for (let i = 0; i < 17; i++) {
        const v = (t * 0.68 + 0.37 * i) % 1
        d(i % 3 ? c.grain : c.cloth, x + sin(i + v * 4) * (r + v * 11), y + 17 + v * 56, 2, 2)
      }
      break
    }
  }
}
