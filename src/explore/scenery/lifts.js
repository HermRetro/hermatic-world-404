import { limb, trailing } from '../../lands/kit/behind/marks.js'
import { drift } from '../../lands/kit/paint/raster.js'
import { blend } from './palettes.js'
import { halo } from './light.js'
import { cabin, cable, rotor, smoke, waterfall } from './craft.js'

const { sin, cos, round, PI } = Math

// Vertical distances belong to the shaft, including the lopsided strata
// that continue behind the lift rails. The same chambers pass in reverse.
function cut(b, p, W, H, rise, side, bank) {
  const { d } = b
  const band = blend(p.mid, p.far, 0.47)
  for (let j = (rise % 2) - 2; j < H; j += 2) {
    const z = j - rise
    const tip = bank + sin(z * 0.021 + side * 3) * 13 + 16 * drift(z * 0.043, side)
    const x = W * 0.5 + side * tip
    d(p.mid, x, j, side * W, 2)
    d(p.near, x, j, side * 14, 2)
    d(band, x + side * 14, j, side * (7 + 8 * sin(z * 0.015)), 2)
    const rock = 37 + 7 * sin(z * 0.075) + 15 * drift(z * 0.017, 5, side)
    d(p.near, x + side * rock, j, side * (6 + 9 * sin(z * 0.01)), 2)
  }
}

function hearths(b, p, W, H, u, t) {
  const { d, disk, ctx, line } = b
  const rise = round(458 * u)
  const stone = blend(p.near, p.far, 0.35)
  const glow = blend(p.light, '#ffb35d', 0.53)
  for (const side of [-1, 1]) {
    cut(b, p, W, H, rise, side, 106)
    for (let n = -4; n < 4; n++) {
      const y = rise + n * 149 + side * 41 - 13
      if (y < -53 || y > H + 122) continue
      const x = round(W * 0.5) + side * (221 + round(20 * sin(n * 11 + side)))
      // The home and cellar sit inside one vault. Exposed courses
      // continue down below the cellar windows, back into the cut.
      disk(stone, x, y - 24, 58, 61)
      disk(p.near, x, y - 23, 52, 55)
      d(p.near, x - 52, y - 23, 105, 32)
      for (let j = 0; j <= 12; j++) {
        const a = (PI * j) / 12
        line(p.mid, x + 54 * cos(a), y - 24 - 56 * sin(a), x + 58 * cos(a), y - 24 - 61 * sin(a), 2)
      }
      d(stone, x - 56, y + 3, 113, 33)
      d(p.near, x - 59, y + 2, 119, 6)
      d(p.rim, x - 51, y + 2, 103)
      d(p.near, x - 54, y + 32, 109, 3)
      for (let k = -2; k <= 2; k++) d(p.near, x + 23 * k, y + 34, 2, 8)
      const w = n % 2 === 0 ? 58 : 41
      const shift = side * (n % 2 === 0 ? 10 : -6)
      cabin(b, p, x + shift, y + 2, w, 25)
      smoke(b, p, x + shift - w * 0.32, y - 24 - w * 0.3, t + side + n + 7)
      for (const j of [-1, 0, 1]) {
        const z = x + j * 31
        disk(p.near, z, y + 19, 9)
        disk(p.mid, z, y + 19, 7)
        if (sin(n * 3 + t * 0.6 + j + side) > 0.01) {
          disk(glow, z, y + 19, 6)
          halo(ctx, z, y + 19, 22, glow)
        }
        d(p.near, z - 7, y + 18, 15, 2)
        d(p.near, z - 1, y + 12, 2, 14)
      }
    }
  }
}

function race(b, p, W, H, u, t) {
  const { d, line } = b
  for (const side of [-1, 1]) {
    const x = round(W * 0.5) + side * 222
    const y = round((u - 0.5) * 419 + 127 + side * 41)
    const r = side < 0 ? 62 : 50
    const pipe = x + side * (r - 13)
    // One spill turns the wheel below the lake. Its tailrace spills
    // into a second row of buckets further down the supply shaft.
    d(p.mid, x - 23, 0, 48, H)
    d(p.near, x - 16, 0, 33, H)
    for (let i = -4; i <= 4; i++) {
      const v = y + 83 * i
      d(p.near, x - 27, v, 55, 9)
      d(p.far, x - 23, v, 46, 2)
    }
    d(p.near, pipe - 20, -220, 41, y + 187)
    d(p.mid, pipe - 17, -220, 13, y + 184)
    d(p.near, pipe - 24, y - 54, 49, 20)
    d(p.far, pipe - 22, y - 51, 45, 3)
    waterfall(b, p, pipe - 13, y - 35, H + 228, 28, t)
    const phase = side * t * 0.91
    rotor(b, p, x, y + 45, r, phase, 13, true)
    for (let i = 0; i < 13; i++) {
      const a = phase + (i * 2 * PI) / 13
      const k = x + (r - 3) * cos(a),
        v = y + 45 + (r - 3) * sin(a)
      line(p.near, k + 9 * sin(a), v - 9 * cos(a), k - 9 * sin(a), v + 9 * cos(a), 5)
      line(p.rim, k, v, k - 8 * sin(a), v + 8 * cos(a), 2)
      if (cos(a) * side > 0.72) {
        const f = (t * 1.7 + i * 0.179) % 1
        d(p.light, k + side * 24 * f, v + 45 * f * f, 2, 3)
      }
    }
    d(p.near, x - 43, y + 137, 87, 13)
    d(p.rim, x - 38, y + 137, 77, 2)
  }
}

function taproots(b, p, W, H, u, t) {
  const rise = round(467 * u)
  const { d, disk } = b
  const moss = blend(p.far, '#2c8664', 0.51)
  for (const side of [-1, 1]) {
    cut(b, p, W, H, rise, side, 214)
    const x = round(W * 0.5) + side * 233
    for (let i = -5; i < 4; i++) {
      const y = 42 + i * 149 + rise + side * 49
      if (y < -196 || y > H + 62) continue
      const a = x - side * (28 + round(19 * sin(i * 7.3 + side)))
      const root = [
        [x + side * 72, y - 32, 29],
        [a, y + 31, 16],
        [a - 4 * side, y + 55, 15],
        [x + side * 39, y + 117, 10],
        [x + side * 93, y + 129, 1],
      ]
      limb(b, p.near, root, 3)
      limb(
        b,
        moss,
        root.map(([u, v, w]) => [u, v - w * 0.69, w * 0.22]),
      )
      for (let j = -3; j <= 3; j++) {
        const k = a + side * (10 + j * 9)
        const start = y + 46 + j * 4
        const long = round(31 + 18 * cos(4 * i + j * 17))
        trailing(b, k, start, long, p.near, moss)
        const v = start + long
        if (j === 1 || j === -2) {
          disk(p.near, k, v, 5, 9)
          disk(moss, k, v, 4, 7)
          const light = (1 + sin(i + j + t * 1.2)) * 0.5
          disk(blend(moss, p.light, 0.18 + 0.82 * light), k, v, 3, 6)
          halo(b.ctx, k, v, 6 + round(22 * light), p.light)
          d(p.rim, k - 1, v - 3, 1, 4)
        }
      }
    }
  }
}

function clock(b, p, W, H, u, t) {
  const { d, line, disk } = b
  const y = round(141 + (u - 0.5) * 582)
  for (const side of [-1, 1]) {
    const x = round(W * 0.5) + side * 225
    d(p.near, x - 24, 0, 49, H)
    d(p.far, x - 19, 0, 7, H)
    const v = y - 33 * side
    for (const dir of [-1, 1]) {
      const z = v + dir * 149
      rotor(b, p, x, z, 61, (t * 0.61 + side) * dir, 18, true)
      line(p.near, x, z, x + side * 74, z + dir * 44, 7)
    }
    if (side === 1) {
      rotor(b, p, x, v, 78, -t * 0.48, 23, true)
      continue
    }
    // The minute hand continues turning after the weight has passed.
    disk(p.near, x, v, 77)
    disk(p.far, x, v, 70)
    disk(p.mid, x, v, 65)
    for (let i = 0; i < 60; i++) {
      const a = (i * PI) / 30
      const big = i % 5 === 0
      line(
        big ? p.rim : p.far,
        x + 63 * cos(a),
        v + 63 * sin(a),
        x + (big ? 54 : 60) * cos(a),
        v + (big ? 54 : 60) * sin(a),
        big ? 3 : 1,
      )
    }
    const a = t * 0.47
    line(p.near, x, v, x - 26 * cos(a / 12), v - 26 * sin(a / 12), 6)
    line(p.light, x, v, x + 50 * cos(a), v + 50 * sin(a), 3)
    disk(p.near, x, v, 7)
    disk(p.light, x, v, 3)
  }
}

export function signal(b, p, W, u, t) {
  const { d, line } = b
  const x = round(W * 0.5) + 217
  const y = round(130 + (u - 0.5) * 352)
  const metal = blend(p.near, p.mid, 0.37)
  for (const side of [-1, 1]) {
    const a = x + side * 13
    line(metal, a, y, a + 30 * side, y + 355, 4)
    for (let j = 0; j < 9; j++) {
      const dx = 13 + j * 3
      line(metal, x + side * dx, y + 39 * j, x - side * (dx + 3), y + 39 * j + 39, 2)
    }
  }
  cable(b, p.mid, x - 311, y - 66, x, y + 26, 41)
  d(p.near, x - 22, y + 16, 45, 6)
  d(p.near, x - 2, y - 54, 5, 74)
  const f = (t * 0.67) % 1
  halo(b.ctx, x, y - 52, 28, p.light)
  d(p.light, x - 2, y - 55, 5, 6)
  for (const side of [-1, 1]) {
    for (let k = 0; k < 35; k++) {
      const a = (k - 17) * 0.041
      d(
        p.light + (f < 0.65 ? '89' : '45'),
        x + side * round(9 + cos(a) * f * 49),
        y - 52 + sin(a) * f * 49,
        2,
        2,
      )
    }
  }
}

const scenes = { millrace: race, hearths, roots: taproots, wheels: clock }
export function liftWalls(b, W, H, p, u, t, vista) {
  scenes[vista](b, p, W, H, u, t)
}
