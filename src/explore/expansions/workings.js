import { wheel, kiteFlag } from '../life/craft.js'
import { hull } from '../../lands/kit/behind/marks.js'
import { halo } from '../scenery/light.js'

const { sin, cos, round, abs, PI } = Math

// Coordinates are relative to the contact point. The prism can reach
// the optical face from either side at the height of a carried lamp.
function optics(b, c, id, t, on, light) {
  const { d, disk, line } = b
  if (id === 'glass') {
    for (const side of [-1, 1]) {
      d(c.ink, side * 13 - 2, -50, 5, 50)
      d(c.grain, side * 13 - 1, -48, 2, 46)
      const y = side === 1 ? -5 : -52
      d(c.ink, -18, y, 37, 5)
      d(c.rope, -16, y + 1, 33, 2)
    }
    for (let j = 0; j < 41; j++) {
      const r = round(1 + Math.min(9, abs(j - 20) * 0.6))
      const y = j - 46
      d(c.ink, -r - 1, y, r * 2 + 3)
      d(c.iron, -r, y, r * 2 + 1)
      d(c.ice, -r, y, 2)
      if (on ? j >= 29 : j >= 8 && j < 20) d(c.grain, 1 - r, y, 2 * r - 1)
    }
    d(light, 0, -26 + (round(t * 15) % 17), 1, 2)
    if (on) d(c.light, -8, -17, 17)
    else d(c.light, -8, -38, 17)
    return
  }
  if (id === 'frames') {
    d(c.ink, -15, -20, 30, 20)
    d(c.iron, -13, -18, 26, 16)
    d(c.steel, -13, -18, 26, 2)
    for (const x of [-10, 9]) {
      wheel(b, c, x, -44, 10, on ? -t * 1.4 : 0)
      disk(c.ice, x, -44, 2)
    }
    d(c.ink, -18, -36, 34, 21)
    d(c.shade, -16, -34, 30, 17)
    d(c.grain, -16, -34, 30, 2)
    for (let i = 0; i < 4; i++) d(c.ink, -13 + 4 * i, -30, 2, 10)
    d(c.ink, 10, -31, 13, 12)
    d(c.steel, 12, -29, 10, 6)
    d(c.ink, 20, -33, 6, 16)
    d(light, 22, -31, 3, 12)
    if (on)
      hull(b, c.light + '38', [
        [25, -30],
        [78, -47],
        [78, -6],
        [25, -19],
      ])
    return
  }
  if (id === 'thumbnail' || id === 'samehill') {
    const width = id === 'thumbnail' ? (on ? 26 : 15) : 24
    const height = id === 'thumbnail' ? 30 : 21
    for (const sign of [-1, 1]) {
      line(c.ink, -1, -23, sign * 10 - 1, -4, 5)
      line(c.wood, 0, -23, sign * 10, -3, 3)
    }
    d(c.ink, -width - 2, -26 - height / 2 - 2, 2 * width + 5, height + 5)
    d(c.grain, -width, -26 - height / 2, 2 * width + 1, height + 1)
    d(c.dark, -width + 2, -24 - height / 2, 2 * width - 3, height - 3)
    if (id === 'thumbnail') {
      for (const side of [-1, 1]) {
        d(light, side * width - 3, -42, 7, 6)
        d(light, side * width - 3, -15, 7, 6)
      }
      d(c.red, -6, -27, 13, 10)
      hull(b, c.rope, [
        [-9, -27],
        [0, -34],
        [9, -27],
      ])
      d(c.light, -2, -24, 4, 7)
    } else {
      for (let i = 0; i < (on ? 4 : 3); i++) {
        const x = -15 + 10 * i
        const y = -28 - 3 * cos(i * 2)
        hull(b, i === 3 ? c.ice : c.steel, [
          [x - 7, -18],
          [x, y],
          [x + 7, -18],
        ])
        disk(light, x, y, 1)
      }
      d(light, -22, -24, 44)
    }
    return
  }
  const stone = id === 'twilight-ruins'
  for (const sign of [-1, 1]) {
    line(c.ink, -2, -25, sign * 12 - 2, -5, 5)
    line(stone ? c.iron : c.wood, -1, -25, sign * 12 - 1, -3, 3)
  }
  disk(c.ink, 0, -28, 18)
  disk(stone ? c.steel : c.grain, 0, -28, 16)
  disk(c.dark, 0, -28, 13)
  if (stone) {
    const r = on ? 12 : 7
    disk(c.ice, 0, -28, r, 12)
    disk(c.steel, 1, -28, r - 1, 11)
    line(light, -r + 2, -24, 2, -36, 2)
    line(c.ice, 0, -22, r - 1, -31)
    d(c.ink, -4, -51, 9, 8)
    d(light, -2, -49, 5, 5)
  } else {
    disk(c.iron, 0, -28, 11)
    disk(c.ice, 0, -28, 9)
    disk(c.dark, on ? -6 : 5, -29, 8)
    const a = t * 0.4
    disk(light, 16 * cos(a), -28 + 16 * sin(a), 2)
  }
}

function resonator(b, c, id, t, on, light) {
  const { d, disk, line } = b
  const stone = id === 'undercroft'
  const bone = id === 'coast'
  const bell = id === 'rainwell'
  const crystal = id === 'crystal-caverns'
  const r = bell ? 17 : 21
  for (const s of [-1, 1]) {
    d(c.ink, s * r - 3, -53, 7, 53)
    d(stone ? c.iron : c.wood, s * r - 1, -52, 3, 52)
    d(stone ? c.steel : c.grain, s * r - 3, -7, 7, 2)
  }
  d(c.ink, -r - 5, -55, r * 2 + 11, 8)
  d(stone ? c.steel : c.grain, -r - 3, -53, r * 2 + 7, 3)
  if (bell) {
    const swing = on ? round(5 * sin(t * 2)) : 0
    line(c.rope, 0, -50, swing, -35, 2)
    disk(c.ink, swing, -33, 11)
    disk(c.grain, swing, -33, 9)
    d(c.ink, swing - 11, -33, 23, 11)
    d(c.grain, swing - 9, -33, 19, 10)
    d(c.cloth, swing - 5, -38, 2, 12)
    d(c.ink, swing - 14, -26, 29, 6)
    d(light, swing - 12, -25, 25, 2)
    disk(light, swing * 1.5, -18, 3)
    return
  }
  for (let i = -1; i <= 1; i++) {
    const x = i * 11
    const y = -39 + abs(i) * 3
    const u = x + (on ? round(2 * sin(t * 3 + i)) : 0)
    const v = -11 - abs(i) * 6 + (bone ? i * 4 : 0)
    line(c.rope, x, -49, u, y, 2)
    if (bone) {
      line(c.ink, u - 3, y, u + 1, v - 6, 7)
      line(c.cloth, u - 2, y, u + 2, v - 5, 5)
      disk(c.ink, u, y, 5, 4)
      disk(c.rope, u, y, 4, 3)
      disk(light, u + 4, v - 2, 2)
    } else if (stone) {
      d(c.ink, u - 5, y - 2, 10, v - y + 4)
      d(c.iron, u - 4, y, 8, v - y)
      d(c.steel, u - 4, y, 2, v - y)
      d(light, u - 3, v - 5, 6, 2)
    } else {
      hull(b, c.ink, [
        [u - 5, y],
        [u + 5, y],
        [u + 4, v - 5],
        [u, v + 2],
        [u - 4, v - 5],
      ])
      hull(b, crystal ? c.steel : c.ice, [
        [u - 4, y + 1],
        [u + 4, y + 1],
        [u + 3, v - 6],
        [u, v],
        [u - 3, v - 6],
      ])
      hull(b, crystal ? '#b299e4' : c.steel, [
        [u, y + 1],
        [u + 4, y + 1],
        [u, v - 2],
      ])
      disk(light, u - 1, v - 7, 2)
    }
  }
}

function pressure(b, c, id, t, on, light) {
  const { d, line, disk } = b
  const samovar = id === 'sleeper'
  const coals = id === 'ember'
  const drain = id === 'overflow'
  const u = on ? -1 : 1
  if (samovar) {
    for (const s of [-1, 1]) {
      disk(c.ink, s * 15, -24, 7, 9)
      disk(c.grain, s * 15, -24, 5, 7)
      disk(c.dark, s * 15, -24, 3, 5)
      d(c.ink, s * 8 - 2, -11, 5, 11)
    }
    disk(c.ink, 0, -23, 16, 18)
    disk(c.grain, 0, -23, 14, 16)
    disk(c.rope, -5, -26, 4, 10)
    d(c.ink, -14, -41, 29, 6)
    d(c.rope, -12, -40, 25, 2)
    disk(c.ink, 0, -44, 5)
    disk(light, 0, -44, 3)
    d(c.ink, 5, -19, 15, 5)
    d(c.ink, 16, -17, 4, 6)
    d(c.rope, 6, -17, 12)
  } else if (coals) {
    for (const s of [-1, 1]) line(c.ink, s * 7 - 2, -9, s * 12 - 2, -5, 5)
    disk(c.ink, 0, -15, 19, 10)
    disk(c.wood, 0, -15, 17, 8)
    disk(c.dark, 0, -18, 16, 6)
    for (let i = -2; i <= 2; i++) {
      disk(c.ink, i * 6, -19 - 3 * cos(i * 2), 5)
      disk(on ? c.iron : c.red, i * 6, -19 - 3 * cos(i * 2), 4)
      disk(on ? c.sage : c.light, i * 6, -21 - 3 * cos(i * 2), 2)
    }
    d(c.ink, -20, -17, 41, 5)
    d(c.grain, -18, -16, 37, 2)
    if (on) {
      line(c.pine, 1, -20, 0, -37, 3)
      disk(c.sage, -4, -36, 5, 3)
      disk(c.sage, 5, -32, 5, 3)
    }
  } else {
    d(c.ink, -10, -36, 21, 36)
    d(c.iron, -8, -35, 17, 35)
    d(c.steel, -6, -32, 3, 30)
    d(c.ink, -13, -7, 27, 7)
    d(c.steel, -12, -6, 25, 2)
    d(c.ink, -7, -47, 15, 16)
    d(c.iron, -5, -44, 11, 11)
    d(c.steel, -7, -46, 15, 2)
    wheel(b, c, 0, -23, 15, on ? t * 0.6 * u : 0)
    if (drain) {
      line(light, -7 * u, -24, 7 * u, -24, 2)
      line(light, 2 * u, -29, 7 * u, -24, 2)
      line(light, 2 * u, -19, 7 * u, -24, 2)
    } else disk(light, 0, -23, 4)
  }
  const y = coals ? -25 : -48
  for (let i = 0; i < 5; i++) {
    const f = (t * 0.6 + i / 5) % 1
    const x = (coals ? i * 5 - 10 : 0) + sin(f * 5 + t) * 4
    disk(coals && !on ? c.grain : c.ice + '80', x, y - f * (drain ? 9 : 24), (1 - f) * (on ? 6 : 2))
  }
}

function wind(b, c, id, t, on, light) {
  const { d, disk, line } = b
  if (id === 'marsh') {
    for (let i = -2; i <= 2; i++) {
      const x = (on ? 11 : 6) * i + sin(t * 1.7 + i) * 2
      const y = -51 + abs(i) * 6 + sin(i * 5) * 5
      line(c.ink, i * 3 - 1, -3, x - 1, y, 4)
      line(c.sage, i * 3, -2, x, y, 2)
      disk(c.ink, x, y, 4, 8)
      disk(i === 0 ? light : c.grain, x, y, 2, 6)
      if (i !== 0) line(c.pine, i * 3, -4, i * 11, -23, 3)
    }
    d(c.ink, -11, on ? -8 : -25, 23, 7)
    d(c.rope, -10, on ? -6 : -23, 21, 3)
    return
  }
  if (id === 'root') {
    for (const i of [-1, 1, 0]) {
      const x = i * 12,
        y = i ? -20 : -33
      line(c.ink, x - 2, -5, x - 1, y, 6)
      line(c.rope, x, -3, x, y, 3)
      disk(c.ink, x, y, 10, on ? 6 : 9)
      disk(on ? c.ice : c.pine, x, y - 1, 9, on ? 5 : 8)
      disk(light, x - 2, y - 4, 2)
      const f = (t * 0.42 + (i + 1) / 3) % 1
      disk(c.ice, x + sin(t + i) * 3, y - 10 - 16 * f, 1)
    }
    return
  }
  d(c.ink, -3, -47, 7, 47)
  d(c.wood, -1, -46, 3, 46)
  if (id === 'cloud') {
    const x = round(5 * sin(t)),
      y = on ? -57 : -43
    line(c.rope, 0, -31, x, y)
    hull(b, c.ink, [
      [x, y - 16],
      [x + 16, y - 3],
      [x, y + 17],
      [x - 16, y - 3],
    ])
    hull(b, c.red, [
      [x, y - 13],
      [x + 13, y - 3],
      [x, y + 14],
      [x - 13, y - 3],
    ])
    hull(b, c.rope, [
      [x, y - 13],
      [x, y + 14],
      [x - 13, y - 3],
    ])
    line(light, x - 13, y - 3, x + 13, y - 3)
    for (let i = 1; i <= 3; i++) disk(c.red, x + sin(t * 2 + i) * i, y + 14 + i * 5, 3, 1)
    return
  }
  for (let i = 0; i < 3; i++) {
    const a = (i * PI * 2) / 3 + t * 0.8
    const x = cos(a) * 15,
      y = -42 + sin(a) * 15
    line(c.ink, -1, -43, x - 1, y - 1, 4)
    disk(c.ink, x, y, 7, 5)
    disk(on ? c.sage : c.grain, x, y, 5, 3)
    disk(c.rope, x - 2, y - 1, 2, 1)
  }
  disk(c.ink, 0, -42, 6)
  disk(light, 0, -42, 4)
}

function ink(b, c, id, t, on, light) {
  const { d, disk, line } = b
  if (id === 'silent') {
    d(c.ink, -15, -39, 31, 37)
    d(c.iron, -13, -36, 27, 31)
    d(c.cloth, -10, on ? -52 : -42, 21, 21)
    if (on) for (let i = 0; i < 4; i++) d(c.iron, -8, -50 + i * 3, 17 - i * 2)
    for (const y of [-32, -19]) {
      d(c.ink, -17, y - 6, 35, 12)
      d(c.steel, -15, y - 3, 30, 6)
      d(c.iron, -15, y, 30, 3)
    }
    wheel(b, c, 14, -22, 9, on ? t : 0)
    disk(light, 14, -22, 3)
    return
  }
  if (id === 'underside') {
    for (const s of [-1, 1]) {
      d(c.ink, 16 * s - 2, -35, 5, 33)
      line(c.ink, 16 * s - 2, -33, -2, -49, 5)
      line(light, 16 * s, -32, 0, -48, 2)
    }
    if (on)
      hull(b, c.red, [
        [-15, -31],
        [0, -46],
        [15, -31],
      ])
    d(c.ice, -2, -33, 4, 17)
    disk(c.light, 0, -14, 3)
    return
  }
  disk(c.ink, 0, -10, 13, 10)
  disk(c.iron, 0, -10, 11, 8)
  d(c.ink, -9, -22, 19, 9)
  d(c.grain, -9, -20, 19, 3)
  d(c.ice, -8, -11, 3, 4)
  const x = on ? -16 : 16
  line(c.ink, -2, -21, x - 2, -53, 5)
  line(light, 0, -21, x, -53, 2)
  if (id === 'blank') {
    hull(b, c.ice, [
      [x, -57],
      [x + 6, -47],
      [x / 2, -31],
      [x / 2 - 5, -41],
    ])
    line(c.steel, x, -53, x / 2, -32)
  } else {
    line(c.red, round(x * 0.62) - 1, -42, x - 1, -55, 4)
    d(c.rope, x - 2, -55, 5, 3)
  }
}

function signal(b, c, id, t, on, light) {
  const { d, disk, line } = b
  if (id === 'rail') {
    d(c.ink, -4, -39, 9, 39)
    d(c.steel, -2, -38, 3, 38)
    const y = on ? -44 : -22
    line(c.ink, -4, -37, 17, y - 3, 7)
    line(c.red, -3, -36, 18, y - 2, 5)
    d(c.cloth, 15, y - 2, 3, 5)
    disk(c.ink, 0, -34, 9)
    disk(light, 0, -34, 5)
  } else {
    d(c.ink, -3, -58, 7, 58)
    d(c.wood, -1, -56, 3, 56)
    if (id === 'shore') kiteFlag(b, c, 1, on ? -55 : -31, t)
    else {
      const y = on ? -52 : -28
      d(c.ink, 2, y, 23, 18)
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 3; j++) d((i + j) % 2 ? c.grain : c.red, 3 + i * 7, y + 1 + j * 5, 7, 5)
      line(c.rope, 0, -56, -9, -23)
      disk(c.iron, -9, -22, 4)
    }
    disk(light, 0, -57, 3)
  }
}

// Stopping here is itself an input. Let the scene settle in stages so
// the player can discover that the last glint only arrives at rest.
function lookout(b, c, id, t, on, light, progress) {
  const { d, disk, line } = b
  const air = id === 'deadair'
  if (air) {
    d(c.ink, -4, -41, 9, 41)
    d(c.steel, -1, -42, 2, 42)
    for (let i = 1; i < 4; i++) d(c.iron, -i * 5, -44 + i * 7, i * 10, 3)
    disk(light, 0, -45, 3)
  } else if (id === 'edge') {
    d(c.ink, -17, -9, 35, 9)
    for (let i = 0; i < 5; i++) d(i < progress * 5 ? light : c.steel, -15 + i * 7, -7, 4, 3)
  } else {
    disk(c.ink, 0, -7, 18, 6)
    disk(c.steel, 0, -8, 15, 4)
    disk(c.dark, 0, -9, 12, 3)
    if (id === 'moonlit-heights') {
      disk(light, 0, -29, 8)
      if (!on) disk(c.iron, 3, -32, 7)
      disk(c.ice, 0, -10, 4 + progress * 5, 1)
    } else if (id === 'basin') {
      line(c.steel, -14, -10, 13, -30)
      disk(light, 13, -30, 3)
      line(c.steel, -13, -48, 13, -30)
      disk(c.ice, -13, -48, 2)
    } else {
      disk(c.ice, 0, -23 + sin(t * 1.7) * 4, 4, 5)
      disk(light, 0, -10, 11 - 8 * progress, 1)
    }
  }
  for (const s of [-1, 1]) {
    const x = s * (27 - 8 * progress)
    for (let i = 0; i < 3; i++)
      d(progress * 3 > i ? c.light : c.steel, x, -16 - i * 6 + (1 - progress) * sin(i + t * 2) * 3, 2, 2)
  }
}

export function workings(b, c, s, g, t, on, age) {
  const { x, ground, kind } = s.town.device
  const y = round(Math.min(ground.surface(x - 18), ground.surface(x), ground.surface(x + 18)))
  const id = s.id
  const light = on ? c.sage : c.light
  const spin = on && Number.isFinite(age) ? age : t
  const progress = on ? 1 : s === g.site ? Math.min(1, (g.listening || 0) / 1.2) : 0
  const { ctx } = b
  ctx.save()
  ctx.translate(x, y)
  // A shallow plinth follows the angle of the deck under the machine.
  for (let i = -18; i <= 18; i++) {
    const h = round(ground.surface(x + i)) - y
    b.d(c.ink, i, -6, 1, 6 + h)
    b.d(c.iron, i, -5, 1, Math.max(1, 4 + h))
    if (h > 3 && i % 6 === 0) b.d(c.steel, i, -2, 1, h)
    if (abs(i) < 13) b.d(on ? c.sage : c.steel, i, -5)
  }
  switch (kind) {
    case 'focus':
      optics(b, c, id, spin, on, light)
      break
    case 'chime':
      resonator(b, c, id, spin, on, light)
      break
    case 'steam':
      pressure(b, c, id, spin, on, light)
      break
    case 'wind':
      wind(b, c, id, t, on, light)
      break
    case 'ink':
      ink(b, c, id, spin, on, light)
      break
    case 'signal':
      signal(b, c, id, t, on, light)
      break
    case 'still':
      lookout(b, c, id, t, on, light, progress)
  }
  if (progress > 0) halo(ctx, 0, -12, round(11 + progress * 19), c.light)
  ctx.restore()
}
