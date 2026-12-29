import { halo, shaft } from './light.js'
import { level } from './landforms.js'
import { hull, limb, smooth } from '../../lands/kit/behind/marks.js'
import { blend } from './palettes.js'
import { arcade, cabin, crown, glow, rotor, spire } from './craft.js'

const { sin, cos, PI, abs } = Math

// The net sheds water for a moment as it clears the surface.
function shore(b, p, move) {
  const { d, disk, line } = b
  const x = -109,
    head = x + 89,
    high = 98
  d(p.mid, x - 6, high, 12, level - high)
  d(p.near, x + 2, high, 5, level - high)
  d(p.near, x - 19, high + 7, 51, 5)
  line(p.mid, x, high + 28, head, high - 18, 4)
  line(p.near, x - 18, high + 8, head + 3, high - 19, 3)
  line(p.near, x + 21, high + 10, x + 18, high, 3)
  for (const [a, v] of [
    [x, high + 4],
    [head, high - 17],
  ]) {
    disk(p.near, a, v, 6)
    disk(p.mid, a, v, 4)
    d(p.rim, a - 2, v - 1, 4, 2)
  }
  move((b, t) => {
    const age = t % 12
    const lift = smooth((age - 1) / 3.6) - smooth((age - 7) / 4.5)
    const hook = 149 - 43 * lift
    const u = head + sin(t * 1.53) * lift * 4
    const y = hook + 54 - 3 * lift
    b.line(p.near, head, high - 15, u, hook)
    b.disk(p.near, u, hook, 3)
    b.d(p.rim, u - 1, hook - 1, 2, 2)
    const left = u - 32,
      right = u + 32
    b.line(p.near, u, hook, left, y - 20)
    b.line(p.near, u, hook, right, y - 20)
    b.d(p.mid, left, y - 21, 65, 2)
    hull(b, p.mid + 'bd', [
      [left, y - 19],
      [right, y - 19],
      [u + 15, y - 5],
      [u - 2, y],
      [u - 20, y - 7],
    ])
    for (let j = -3; j <= 3; j++)
      b.line(p.near + '9c', u + j * 10, y - 19, u + j * 6, y - 2 - abs(j) * 2)
    if (age > 2 && age < 5) {
      b.ctx.globalAlpha = sin((PI * (age - 2)) / 3)
      for (let j = 0; j < 11; j++) {
        const progress = (age * 1.8 + j * 0.618) % 1
        const a = u + sin(j * 13) * 15
        const v = y + (level - y) * progress * progress
        b.d(p.light, a, v, 1, 2 + 3 * progress)
        if (progress > 0.8) b.d(p.rim, a - 4, level - 1, 8)
      }
      b.ctx.globalAlpha = 1
    }
  })
}

function coast(b, p, move) {
  const { near, mid, far, light } = p
  const { d, disk } = b
  const x = -52,
    y = 69
  hull(b, mid, [
    [x - 22, 183],
    [x - 11, y],
    [x + 12, y],
    [x + 22, 183],
  ])
  hull(b, near, [
    [x + 4, y],
    [x + 11, y],
    [x + 22, 183],
    [x + 7, 183],
  ])
  hull(b, near, [
    [x - 78, 210],
    [x - 38, 177],
    [x + 47, 178],
    [x + 70, 204],
  ])
  for (let v = y + 13; v < 170; v += 24) {
    d(near, x - 12, v, 21, 6)
    d(far, x - 3, v + 8, 4, 6)
  }
  d(near, x - 17, y, 35, 5)
  d(near, x - 10, y - 17, 21, 17)
  d(far, x - 8, y - 15, 17, 12)
  disk(near, x, y - 18, 12, 5)
  d(near, x, y - 28, 1, 9)
  move((b, t) => {
    const a = t * 0.52 + x
    const reach = cos(a) * 247
    const tilt = sin(a)
    // The beam disperses into the sea mist as the lens turns.
    const length = abs(Math.round(reach))
    for (let i = 0; i < length; i++) {
      const u = i / length
      b.ctx.globalAlpha = (0.19 + tilt * 0.1) * (1 - smooth(u))
      b.d(light, x + i * Math.sign(reach), y - 13 + u * (tilt * 41 - 29), 1, 6 + u * 64)
    }
    b.ctx.globalAlpha = 1
    const lens = x + 6 * cos(a)
    glow(b, lens, y - 10, 21, light)
    // A broad bloom as the rotating lens catches the eye.
    b.ctx.globalAlpha = smooth((tilt - 0.7) / 0.3)
    halo(b.ctx, x, y - 10, 65, light)
    b.d(light, x - 8, y - 13, 16, 6)
    b.ctx.globalAlpha = 1
    // The swell breaks against the waterline on the two rock faces.
    for (const side of [-1, 1]) {
      const surge = (t * 0.26 + 0.3 * side + 1) % 1
      const foot = x + side * 59
      const front = foot + side * (1 - smooth(surge * 1.7)) * 75
      const peak = sin(PI * surge) ** 2
      b.ctx.globalAlpha = peak
      b.d(p.rim, front - 22, level - 2, 44)
      for (let j = 0; j < 10; j++) {
        const v = (surge - 0.34 - j * 0.012) * 2.3
        if (v < 0 || v > 1) continue
        b.d(light, foot + side * (j - 3 + v * 21), level - (8 + (j % 6)) * 4 * v * (1 - v), 2, 2)
      }
    }
    b.ctx.globalAlpha = 1
  })
}

// A school curves away into the distance and returns along the next
// street. The leading fish banks first. The tail lags behind both the
// turn and the stroke of the body, even when seen almost head-on.
function shoal(b, p, t) {
  for (let i = 13; i >= 0; i--) {
    const phase = t * 0.155 - i * 0.041 + sin(2 * i) * 0.013
    const course = cos(phase)
    const bearing = Math.tanh(5 * course)
    const x = (316 + 12 * sin(i * 3.7)) * sin(phase) + sin(2 * i) * 16
    const y = 88 - 24 * sin(phase * 2) + 16 * sin(i * 4.3) + 11 * course + 3 * sin(t * 2 + i)
    const size = (i % 4 === 0 ? 10 : 7) * (0.88 + 0.16 * course)
    const beat = t * (5 + 0.37 * (i % 3)) + i * 1.6
    const tail = Math.tanh(5 * cos(phase - 0.05))
    const behind = x - size * tail * 0.74
    const turn = sin(beat) * size * 0.16
    const end = behind - size * tail * (0.69 + 0.17 * cos(beat)) + turn
    const height = y + 2 * turn
    hull(b, p.near, [
      [behind, y + turn],
      [end, height - size * 0.48],
      [end + tail * size * 0.2, height],
      [end, height + size * 0.48],
    ])
    const nose = x + bearing * size
    b.disk(p.near, x, y, size * (0.39 + 0.55 * abs(bearing)), size * 0.4)
    hull(b, p.near, [
      [x, y - 0.34 * size],
      [behind, y - 0.18 * size + turn],
      [behind, y + 0.18 * size + turn],
      [x, y + 0.34 * size],
    ])
    b.line(p.near, x, y + 1, x - bearing * size * 0.43, y + size * 0.52 + sin(beat) * 1.5, 2)
    const glitter = 0.22 + 0.6 * (1 - abs(bearing)) + 0.18 * sin(t * 1.8 + i)
    b.ctx.globalAlpha = glitter
    b.line(p.light, behind, y + turn - 1, x, y - 0.31 * size, 2)
    b.ctx.globalAlpha = 1
    b.d(p.rim, nose - bearing * size * 0.44, y - 1)
  }
}

function drowned(b, p, move) {
  const { d, rnd } = b
  // Light ripples down from the surface high above the city. It moves
  // along the walls while a shoal passes between the two rows of towers.
  move((b, t, touch, viewer, bounds) => {
    for (let i = -6; i <= 6; i++) {
      const x = 54 * i + sin(t * 0.6 + i) * 16
      if (bounds && (x + 25 < bounds.left || x - 86 > bounds.right)) continue
      const spread = 14 + 9 * sin(t * 0.82 + i * 2)
      shaft(b.ctx, bounds, p.light + '0c', -38, 191, x, x + spread, x - 37, x - 61 - spread)
      shaft(b.ctx, bounds, p.light + '0d', -38, 191, x + 8, x + 10, x - 46, x - 54)
    }
  })
  for (const [i, x] of [-341, -276, -223, -154, -107, 31, 89, 221, 282, 335].entries()) {
    const h = i === 5 ? 137 : rnd() * 82 + 27
    const y = 194 - h
    d(p.mid, x - 22, y, 44, h + 19)
    d(p.near, x + 9, y, 14, h + 19)
    d(p.near, x - 25, y - 4, 50, 6)
    d(p.far, x - 25, y - 4, 50)
    for (let n = y + 6; n < 192; n += 11)
      for (let j = 0; j < 3; j++) d(rnd() > 0.84 ? p.light + '94' : p.near, x - 17 + j * 8, n, 4, 6)
    if (i === 5 || i === 2) cabin(b, p, x - 3, y - 4, 19, 19, true)
    move((b, t) => {
      for (let n = 0; n < 3; n++) {
        const a = (t * 16 + 44 * i + 31 * n + 592) % 211
        const u = x + sin(t * 0.95 + i + n) * 8 + 6 * n
        b.disk(p.light + '63', u, 193 - a, n === 2 ? 2 : 1)
        if (n === 2) b.disk(p.mid, u, 193 - a, 1)
      }
    })
  }
  move((b, t) => shoal(b, p, t))
}

function amber(b, p, move) {
  const { d, line } = b
  for (let x = -401; x <= 401; x++) {
    const y = 164 + sin(x * 0.019) * 13 + Math.max(0, Math.abs(x) - 319) * 0.9
    d(p.mid, x, y, 1, 257 - y)
    line(p.far, x, y - 9, x + 2, y)
  }
  for (const [i, x] of [-143, 208].entries()) {
    const y = 164 + sin(x * 0.019) * 13
    hull(b, p.near, [
      [x - 20, y + 9],
      [x - 12, y - 57],
      [x + 12, y - 57],
      [x + 21, y + 9],
    ])
    hull(b, p.near, [
      [x - 17, y - 56],
      [x, y - 76],
      [x + 17, y - 56],
    ])
    for (let j = 0; j < 2; j++) d(p.light, x - 6 + j * 9, y - 18, 4, 8)
    cabin(b, p, x + 36, y, 35, 18)
    move((b, t) => {
      // A gust reaches the mill after it has gone through the western field.
      const gust = t * 0.87 - x * 0.013
      rotor(b, p, x, y - 51, 43, t * 0.55 + i - 0.29 * cos(gust), 4)
      for (let k = 0; k < 90; k++) {
        const a = x - 132 + k * 3
        const v = 176 + sin(a * 0.019) * 13
        const wave = smooth(sin(t * 0.87 - a * 0.013))
        const lean = sin(a * 0.05 - t * 1.8) * 2 - 1 + 8 * wave
        const tip = v - 13 + wave * 3
        b.line(p.rim + '72', a, v, a + lean, tip)
        b.line(p.rim + '92', a + lean, tip, a + lean * 1.5, tip - 3, 2)
        if (wave > 0.45) {
          b.ctx.globalAlpha = (wave - 0.45) * 1.3
          b.line(p.light, a + lean, tip, a + lean * 1.5, tip - 3, 2)
          b.ctx.globalAlpha = 1
        }
      }
    })
  }
}

function ember(b, p, move) {
  for (const [i, x] of [-284, -115, 145, 261].entries()) {
    const h = 127 + sin(i * 17) * 34
    const { d, rnd } = b
    limb(b, p.near, [
      [x, 227, 28],
      [x - 12, 185 - h * 0.5, 11],
      [x + 12, 195 - h, 5],
    ])
    for (let j = 0; j < 13; j++) {
      const u = x + rnd() * 114 - 57,
        y = 201 - h + rnd() * 64
      limb(b, p.near, [
        [x - 8, 156, 5],
        [x + (u - x) * 0.6, y + 29, 3],
        [u, y, 1],
      ])
      crown(b, p, u, y, Math.round(21 + rnd() * 25), 22)
      for (let k = 0; k < 9; k++) d(p.rim + '94', u - 12 + rnd() * 25, y + 9 + rnd() * 8, 3)
    }
    // The samaras start as points of fire in the crown. A falling
    // wing turns broadside, catches an updraft, then burns out.
    move((b, t) => {
      for (let j = 0; j < 4; j++) {
        const age = (t * 0.12 + j * 0.25 + i * 0.33) % 1
        const turn = age * 31 + j
        const v = 209 - h + h * age - 7 * sin(age * 11)
        const u = x + sin(j * 13) * 23 + 17 * sin(age * 11 + j) + age * 33
        const ember = sin(PI * age)
        b.ctx.globalAlpha = ember
        b.line(p.rim, u, v, u + 6 * cos(turn), v - 3 - sin(turn), 2)
        b.d(p.light, u, v, 2, 2)
        halo(b.ctx, u, v, 10, p.light)
      }
      b.ctx.globalAlpha = 1
    })
  }
}

function glass(b, p, move) {
  for (const [i, x] of [-321, -209, -173, 27, 146, 229].entries()) {
    const h = i === 3 ? 152 : 63 + sin(i * 8) * 36
    spire(b, p, x, 177, 30, h, 47)
    move((b, t) => {
      // Light climbs the long edge to the tip and fans out in
      // three colours over the dunes on its far side.
      const age = (t * 0.103 + 1 - i * 0.094) % 1
      if (age > 0.65) return
      const v = smooth(age / 0.35)
      const u = x + 49 * v
      const y = 177 - h * v * 0.65
      b.ctx.globalAlpha = sin((PI * age) / 0.65)
      b.line(p.light, u - 9, y - 4, u + 5, y + 1, 2)
      if (age > 0.25) {
        const beam = sin((PI * (age - 0.25)) / 0.4)
        const tip = x + 47,
          top = 177 - h
        b.ctx.globalAlpha = beam
        b.line(p.light, u, y, tip, top)
        halo(b.ctx, tip, top, 24, p.light)
        for (const [j, color] of ['#ffd788', '#f99db3', '#b194fd'].entries()) {
          const far = tip + (58 + h * 0.24) * beam
          const low = top + (24 + 6 * j) * beam
          hull(b, color + '48', [
            [tip, top],
            [far, low],
            [far, low + 5 * beam],
          ])
        }
      }
      b.ctx.globalAlpha = 1
    })
  }
  for (let x = -395; x <= 395; x++) {
    const y = 177 + sin(x * 0.025) * 9 + Math.max(0, Math.abs(x) - 337) * 0.64
    b.d(p.mid, x, y, 1, 256 - y)
    b.d(p.haze, x, y, 1, 2)
    b.d(p.far, x, 209 + sin(x * 0.016) * 17, 1, 52)
  }
}

function silent(b, p, move) {
  for (const [i, x] of [-311, -164, -85, 131, 273].entries()) {
    const y = 74 + sin(i * 24) * 33
    b.d(p.mid, x - 29, y, 58, 218 - y)
    b.d(p.near, x + 11, y, 17, 214 - y)
    b.d(p.near, x - 33, y - 4, 66, 5)
    b.disk(p.mid, x - 6, y - 3, 19, 16)
    b.d(p.mid, x - 6, y - 32, 1, 28)
    for (let j = 0; j < 4; j++) {
      const u = x - 25 + j * 9
      b.d(p.near, u, y + 11, 6, 91)
      b.disk(p.near, u + 2, y + 11, 3)
      move((b, t) => {
        // One long peal runs along the towers. Light travels up each
        // pipe, lingers at the arch, then recedes into the shade.
        const age = (t + 16 - i * 1.85 - j * 0.27) % 16
        if (age > 5) return
        const amount = sin((Math.PI * age) / 5) ** 2
        const height = Math.round(48 * Math.min(1, amount * 2))
        b.ctx.globalAlpha = amount * 0.8
        b.d(p.light, u + 1, y + 60 - height, 3, height)
        if (height === 48) halo(b.ctx, u + 2, y + 13, 11, p.light)
        b.ctx.globalAlpha = 1
      })
    }
  }
  arcade(b, p, -356, 137, 9, 77, 35)
}

// At the far end of the road a falling star leaves a reflection in
// the water. The orreries catch the light in order of distance.
const meteor = { period: 13, arrival: 1.85, impact: 78 }

function starfall(b, p, t) {
  const { period, arrival, impact: hit } = meteor
  const age = t % period
  const wave = age - arrival
  if (wave > 2.15) return
  if (wave < 0.45) {
    for (let j = 0; j < 24; j++) {
      const u = (age - j * 0.018) / arrival
      if (u < 0 || u > 1) continue
      const x = hit + 113 * (1 - u)
      const y = level - 249 * (1 - u)
      b.ctx.globalAlpha = (1 - j / 24) ** 2
      b.line(p.light, x, y, x + 1, y - 3, 2)
      if (!j) {
        halo(b.ctx, x, y, 17, p.light)
        b.d(p.light, x - 3, y, 8)
        b.d(p.light, x, y - 4, 1, 9)
      }
    }
    b.ctx.globalAlpha = 1
  }
  if (wave < 0) return
  b.ctx.globalAlpha = smooth(wave * 6) * (1 - smooth(wave / 2.15))
  halo(b.ctx, hit, level, 53, p.light)
  for (let j = 0; j < 19; j++) {
    const u = wave * (0.74 + 0.37 * sin(j * 13))
    if (u < 1)
      b.d(p.light, hit + sin(j * 27) * 45 * u, level - 4 * u * (1 - u) * (9 + (j % 7) * 3), 2, 2)
  }
  for (let i = 0; i < 2; i++) {
    const r = (wave - i * 0.45) * 57
    if (r <= 0) continue
    for (let j = 0; j < 32; j++) {
      const a = (j * PI) / 32
      b.d(p.light, hit + r * cos(a), level - 1 - r * 0.075 * sin(a), 4)
    }
  }
  b.ctx.globalAlpha = 1
}

function basin(b, p, move) {
  move((b, t) => starfall(b, p, t))
  const { d, disk } = b
  for (let i = -1; i <= 1; i++) {
    const x = i * 252 - 42
    const h = 83 + cos(i * 8) * 26
    const r = i === 0 ? 58 : 27
    const stone = blend(p.mid, p.light, 0.54)
    d(p.mid, x - 4, h, 9, 211 - h)
    disk(p.near, x, h, r + 2)
    disk(stone, x, h, r)
    disk(p.mid, x, h, r - 1)
    disk(p.near, x, h, r - 7)
    d(p.far, x - r - 7, h, r * 2 + 14)
    d(p.far, x, h - r - 8, 1, r * 2 + 16)
    for (let n = 0; n < 24; n++) {
      const angle = (PI * n) / 12
      const length = n % 3 ? 2 : 5
      b.line(
        stone,
        x + (r - 2) * cos(angle),
        h + (r - 2) * sin(angle),
        x + (r - 2 - length) * cos(angle),
        h + (r - 2 - length) * sin(angle),
      )
    }
    move((b, t) => {
      const lag = (t % meteor.period) - meteor.arrival - abs(x - meteor.impact) / 92
      for (const k of [0, 1, 2]) {
        const u = t * (0.59 - 0.17 * k) + i + (k * PI * 2) / 3
        const v = r * (0.31 + k * 0.21)
        const xx = x + cos(u) * v,
          y = h + sin(u) * v
        b.line(p.far, x, h, xx, y)
        b.disk(p.haze, xx, y, 3)
        b.d(p.light, xx - 1, y - 1, 2, 2)
      }
      if (lag > 0 && lag < 3) {
        b.ctx.globalAlpha = sin((PI * lag) / 3) ** 2
        halo(b.ctx, x, h, r + 13, p.light)
        for (let n = 0; n < 24; n++) {
          const angle = (PI * n) / 12
          b.disk(p.light, x + cos(angle) * (r - 3), h + sin(angle) * (r - 3), 1)
        }
        b.ctx.globalAlpha = 1
      }
      glow(b, x, h, 19, p.light)
      b.d(p.light, x - 4, h, 9)
      b.d(p.light, x, h - 4, 1, 9)
    })
  }
}

export const shores = { shore, coast, drowned, amber, ember, glass, silent, basin }
