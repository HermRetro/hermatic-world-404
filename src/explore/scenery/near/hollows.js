import { limb, trailing } from '../../../lands/kit/behind/marks.js'
import { drift } from '../../../lands/kit/paint/raster.js'
import { front, windowsOf, parts } from '../../../lands/undercroft/look/house.js'
import { halo } from '../light.js'
import { waterfall } from '../craft.js'
import { blend } from '../palettes.js'
import { footing, flicker, motes } from './strip.js'
import { stain, lamp, timber, windowpane } from './workshop.js'
import { cluster, rubble } from './stone.js'

const { sin, cos, round, PI } = Math

function taproot(add, p, at, width, side, lantern = false) {
  const { dark, shadow, face, trim } = stain(p)
  add(at, 143, 441, (b, move, ground) => {
    const { d, rnd } = b
    const core = (y) => side * (sin(y * 0.033) * 13 + sin(y * 0.016 + 2) * 27)
    for (let i = -390; i < 76; i++) {
      const w = width * (0.68 + 0.7 * drift(5, i * 0.032, at))
      const x = core(i)
      d(dark, x - w, i, 2 * w + 1)
      d(shadow, x - w * 0.79, i, 1.58 * w)
      d(p.mid, x - w * 0.65, i, w * 0.58)
      for (let j = 0; j < 7; j++) {
        const u = x - w * 0.86 + w * (j * 0.24 + 0.08 * sin(i * 0.07 + j))
        d(j % 2 ? dark : shadow, u, i, round(w * 0.08))
      }
      if (rnd() > 0.28) d(face, x - w * 0.81, i, 2)
    }
    for (const s of [-1, 1]) {
      const limbPath = [
        [core(-74), -74, width * 0.48],
        [s * 52, -26, width * 0.29],
        [s * 72, ground(s * 72) - 14, 8],
        [s * 87, ground(s * 87) + 11, 4],
      ]
      limb(b, dark, limbPath)
      limb(
        b,
        p.mid,
        limbPath.map(([x, y, w]) => [x, y - w * 0.33, w * 0.42]),
      )
      const u = side === s ? -156 : -213
      limb(b, dark, [
        [core(u + 32), u + 32, 11],
        [s * 58, u, 7],
        [s * 91, u - 3, 2],
        [s * 113, u - 23, 1],
      ])
      for (let n = 0; n < 5; n++) {
        const reach = rnd() * 30
        trailing(b, s * (58 + reach), u - reach / 11, 19 + rnd() * 41, shadow, face)
      }
      if (lantern && s === side) lamp(move, p, s * 86, u - 2, 48, 6, 0.05)
    }
    const lip = footing(b, p, 136, ground, 12)
    for (let i = -73; i < 64; i += 2) {
      const y = lip(i)
      if (rnd() < 0.3) d(trim, i, y, 2, rnd() * 5)
    }
    motes(move, p, side * 53, -17, 92, 155)
  })
}

function burrows(add, p) {
  taproot(add, p, 218, 28, 1, true)
  taproot(add, p, 1046, 33, -1, true)
  taproot(add, p, 1694, 41, 1, true)
  for (const [x, h] of [
    [384, 66],
    [727, 94],
    [1445, 122],
  ]) {
    add(x, 95, h + 94, (b, move, ground) => {
      const { dark, shadow, face, trim } = stain(p)
      for (let i = -79; i <= 79; i++) {
        const q = i / 79
        const top = round(-h - 37 + q * q * (h + 29) + 9 * drift(i / 13, x))
        b.d(dark, i, top, 1, 164 - top)
        b.d(shadow, i, top, 1, 14 + b.rnd() * 17)
        b.d(face, i, top, 1, 3 + b.rnd() * 5)
        if (b.rnd() < 0.24) b.d(trim, i, top - 3, 2, 3)
      }
      const y = 17 - h
      b.disk(dark, 1, y, 41)
      b.disk(shadow, 1, y, 33)
      b.disk(face, 1, y, 29)
      b.disk(dark, 1, y, 25)
      b.disk(p.mid, 1, y, 21)
      windowpane(b, p, 1, y, 12, 12)
      flicker(move, p, 1, y, 64)
      footing(b, p, 93, ground, 13)
      motes(move, p, 25, y + 41, 58, 72, false, 8)
    })
  }
}

function fungi(add, p, at, h) {
  add(at, 122, h + 66, (b, move, ground) => {
    const { dark, shadow, face, trim } = stain(p)
    for (const [x, r, k] of [
      [0, 47, h],
      [-43, 35, h * 0.54],
      [45, 30, h * 0.38],
    ]) {
      const y = ground(x) - k
      const dir = x < 0 ? -1 : 1
      limb(b, dark, [
        [x - dir * 11, ground(x) + 7, 12],
        [x + dir * 7, y + k * 0.5, 9],
        [x, y, 5],
      ])
      limb(b, face, [
        [x - dir * 11, ground(x) + 7, 6],
        [x + dir * 7, y + k * 0.5, 4],
        [x, y, 2],
      ])
      b.disk(shadow, x, y, r, 13)
      b.disk(trim, x, y + 2, r - 5, 9)
      for (let i = -r; i < r; i += 6) b.line(dark, x + i * 0.25, y + 1, x + i, y - 3, 2)
      const cap = blend(p.far, p.rim, 0.15)
      for (let i = -r; i <= r; i++) {
        const v = round(r * 0.63 * Math.sqrt(1 - (i / r) ** 2))
        b.d(shadow, x + i, y - v, 1, v)
        b.d(p.mid, x + i, y - v, 1, v * 0.65)
        b.d(cap, x + i, y - v, 1, 2 + v * (i < 0 ? 0.4 : 0.16))
        if (b.rnd() < 0.53) b.d(trim, x + i, y - v, 2)
      }
      for (let i = 0; i < 8; i++)
        b.disk(trim, x + b.between(-r * 0.7, r * 0.7), y - b.between(4, r * 0.41), 2, 1)
      // The glow travels down through the gills, then a small cloud of
      // spores curls around the cap. Each cluster breathes in sequence.
      move((b, t) => {
        const age = (t + at * 0.003 + (x ? (x < 0 ? 6.4 : 5.6) : 0)) % 8
        const light = Math.max(0, sin(Math.PI * Math.min(1, age / 2.8)))
        if (light > 0) {
          b.ctx.globalAlpha = 0.7 * light
          halo(b.ctx, x, y + 3, round(r * 0.94), p.light)
          for (let j = -4; j <= 4; j++) {
            const v = (j * r) / 6
            b.line(p.rim, x + v * 0.69, y + 7, x + v, y + 3, 2)
          }
        }
        if (age > 1 && age < 5.5) {
          for (let j = 0; j < 8; j++) {
            const u = (age - 1 - j * 0.13) / 3.5
            if (u <= 0 || u >= 1) continue
            const side = j % 2 ? 1 : -1
            const a = x + side * (r * (0.46 + 0.63 * sin(u * 2.1)) + 6 * sin(5 * u + j))
            const z = y + 6 + sin(u * 5.3) * 12 - u * u * (62 + (j % 3) * 14)
            b.ctx.globalAlpha = sin(PI * u) * 0.74
            if (!(j % 3)) halo(b.ctx, a, z, 7, p.light)
            b.d(p.light, a, z, 2, 2)
          }
        }
        b.ctx.globalAlpha = 1
      })
    }
    footing(b, p, 119, ground, 9)
    motes(move, p, 0, 0, 153, h + 33, false, 7)
  })
}

function root(add, p) {
  taproot(add, p, 361, 35, -1)
  fungi(add, p, 781, 94)
  taproot(add, p, 1109, 45, 1)
  fungi(add, p, 1367, 141)
  taproot(add, p, 1658, 31, 1)
}

// Project the old house drawing into its tilted local axes. The lowest
// storey is below the soil. Its windows follow the angle of the slates.
export function tiltedHouse(add, p, at, angle, h, w = 102) {
  add(at, 174, h + 86, (b, move, ground) => {
    const { dark, face, shadow, trim, glow } = stain(p)
    const c = cos(angle),
      s = sin(angle)
    const base = 52
    const half = w * 0.5
    const home = { wide: w, tall: h, n: at, burning: 0.35 }
    const tones = [p.mid, shadow, face, dark, shadow, shadow, blend(p.mid, p.far, 0.39), shadow]
    // Although the houses have toppled, gravity is still vertical.
    // Save only the actual panes so the rising light never leaks onto
    // the frames or onto the rocks in front of a buried window.
    const panes = []
    const roof = round(h + w * 0.69)
    for (let j = -roof; j < 77; j++) {
      let last = -1,
        start
      for (let i = -172; i <= 173; i++) {
        const paint = front(Math.floor(i * c + j * s + half), Math.floor(i * s - j * c), home)
        if (paint === last) continue
        if (last !== -1) b.d(tones[last], start, j + base, i - start)
        if (last === parts.lit && j + base < ground(start) - 21) panes.push([start, j + base, i - start])
        start = i
        last = paint
      }
    }
    const lights = windowsOf(home)
      .filter(({ lit }) => lit)
      .map(({ u, v }) => [(u - half) * c + v * s, base + (u - half) * s - v * c])
      .filter(([x, y]) => y < ground(x) - 32)
    move((b, t) => {
      const surface = -h * (0.51 + 0.47 * sin(t * 0.54 + at * 0.003))
      for (const [x, v, w] of panes) {
        const level = surface + 1.4 * sin(t * 3 + x * 0.16)
        if (v >= level) b.d(v - level < 2 ? glow : p.rim + 'c5', x, v, w)
      }
      for (const [x, y] of lights) {
        b.ctx.globalAlpha = Math.max(0, Math.min(0.76, (y - surface + 8) / 23))
        if (b.ctx.globalAlpha > 0) halo(b.ctx, x, y, 30, p.light)
      }
      b.ctx.globalAlpha = 1
    })
    for (let i = 0; i < 11; i++) {
      const x = round(b.between(-87, 87))
      b.rock(x, ground(x) + 31, 23, 38 + b.rnd() * 26, [dark, shadow, face, trim])
    }
    footing(b, p, 171, ground, 5, true)
    motes(move, p, -11, -27, 109, 70, false, 8)
  })
}

function undercroft(add, p) {
  tiltedHouse(add, p, 251, 0.42, 175)
  tiltedHouse(add, p, 646, -0.47, 165)
  rubble(add, p, 946, 46)
  tiltedHouse(add, p, 1213, -0.31, 157, 90)
  tiltedHouse(add, p, 1657, 0.34, 189)
}

function mines(add, p) {
  cluster(add, p, 329, 86, -5, '#70d8c8')
  cluster(add, p, 549, 79, 12)
  cluster(add, p, 1237, 174, -32, '#5cabc2')
  cluster(add, p, 1733, 137, 19)
  for (const [x, h] of [
    [857, 235],
    [1468, 177],
  ]) {
    add(x, 123, 419, (b, move, ground) => {
      const { dark, face } = stain(p)
      const amber = { ...p, light: p.night ? '#a6e8eb' : '#f3bc86' }
      for (const side of [-1, 1]) {
        timber(b, p, side * 76, -h - 12, 176, 12)
        b.line(dark, side * 76, -h + 59, side * 24, -h, 9)
        b.line(face, side * 76, -h + 59, side * 24, -h, 2)
        for (let i = 0; i < 6; i++) b.d(dark, side * 76 - 12, -h + 23 + i * 4, 26, 2)
      }
      b.d(dark, -98, -h, 196, 14)
      b.d(face, -97, 1 - h, 189, 4)
      lamp(move, amber, -13, 14 - h, 48, 6, 0.08)
      footing(b, p, 121, ground, 8, true)
    })
  }
}

function rainwell(add, p) {
  const { dark, shadow, face, trim } = stain(p)
  for (const [x, h] of [
    [205, 95],
    [561, 156],
    [761, 55],
    [1219, 122],
    [1392, 61],
    [1682, 177],
  ]) {
    add(x, 111, 374, (b, move, ground) => {
      // A spring breaks through the underside of the basalt, spilling
      // onto one pillar. The overflow runs down the face to the floor.
      const source = -h - 76
      for (const j of [-2, -1, 0]) {
        const y = source - (j + 1) ** 2 * 26
        b.d(dark, j * 24 - 12, -372, 25, 372 + y)
        b.d(shadow, j * 24 - 7, -372, 16, 372 + y)
        b.d(face, j * 24 + 1, y - 70, 3, 70)
        b.disk(p.mid, j * 24, y, 13, 5)
        b.disk(j === -1 ? trim : face, j * 24 - 3, y + 1, 4, 2)
      }
      let basin
      for (let i = -3; i <= 3; i++) {
        const u = i * 24
        const y = round(ground(u) - h * (1 - (i / 4) ** 2) * (0.72 + b.rnd() * 0.44))
        b.d(dark, u - 12, y, 25, 180 - y)
        b.d(shadow, u - 10, y, 14, 165 - y)
        b.d(face, u - 9, y, 3, 57 + b.rnd() * 70)
        b.disk(p.mid, u, y, 13, 6)
        // The spill catches the light in a shallow pool. On dry
        // columns the sheen follows a vertical fracture in the rock.
        if (i === -1) {
          b.disk(trim, u - 2, y - 1, 9, 3)
          basin = y - 2
        } else {
          b.disk(face, u - 7, y - 2, 4, 3)
          b.d(face, u - 9, y - 1, 3, 8)
        }
      }
      const bed = footing(b, p, 110, ground, 7, true)
      const v = bed(-23)
      move((b, t) => {
        waterfall(b, p, -27, source + 3, basin, 8, t + 4)
        waterfall(b, p, -29, basin + 3, v, 12, t)
        for (let i = 0; i < 7; i++) {
          const phase = (t * 0.61 + i * 0.273) % 1
          const u = -23 + (phase - 0.5) * 33
          b.ctx.globalAlpha = sin(PI * phase) * 0.69
          b.d(p.light, u, v - 32 * phase, 1, 3)
        }
        b.ctx.globalAlpha = 1
      })
    })
  }
}

export const hollows = { burrows, root, undercroft, mines, rainwell }
