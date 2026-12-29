import { hull, trailing } from '../../../lands/kit/behind/marks.js'
import { drift } from '../../../lands/kit/paint/raster.js'
import { blend } from '../palettes.js'
import { halo } from '../light.js'
import { footing, motes } from './strip.js'
import { stain } from './workshop.js'

const { round, sin, cos, abs, PI } = Math

// A pier consists of actual courses with staggered joints. Support and
// cornice are deliberately in shade, unlike the ledges the player can use.
export function pier(b, p, x, top, bottom, w, flute = false) {
  const { dark, shadow, face, trim } = stain(p)
  const { d, rnd } = b
  d(dark, x - w, top, 2 * w + 1, bottom - top)
  for (let v = top + 1; v < bottom; v += 13) {
    const h = Math.min(bottom - v, 12)
    const lip = round(rnd() * 2)
    d(shadow, x - w + lip, v, 2 * w - lip, h)
    d(p.mid, x - w + lip, v, round(w * 1.29), h)
    d(face, x - w + lip, v, round(w * 0.51), h)
    d(trim, x - w + lip, v, 1, h)
    if (flute) {
      for (let u = -w + 5; u < w - 2; u += 6) {
        d(u < 0 ? shadow : dark, x + u, v, 3, h)
        d(face, x + u + 3, v, 1, h)
      }
    } else {
      const joint = x - w + round(0.49 * w + rnd() * w)
      if (rnd() > 0.3) d(dark, joint, v, 1, h)
      d(trim, x - w + lip, v, rnd() * w)
      d(dark, joint + 1, v, 3, 2)
      d(face, x - w + 3, v + 6, w * 0.68, 2)
    }
  }
  for (const y of [top, top + 13]) {
    d(dark, x - w - 6, y, w * 2 + 13, 8)
    d(shadow, x - w - 5, y + 1, w * 2 + 11, 4)
    d(face, x - w - 4, y + 1, w + 3, 4)
    d(trim, x - w - 6, y, w * 1.71)
  }
}

export function vault(b, p, x, y, r, w, stretch = 1) {
  const { dark, shadow, face, trim } = stain(p)
  const edge = blend(p.mid, p.rim, 0.23)
  const point = (u, q) => [x + cos(u) * q, y - sin(u) * q * stretch]
  function course(inner, outer, a, z, color) {
    hull(b, color, [point(a, inner), point(z, inner), point(z, outer), point(a, outer)])
  }
  for (let i = 0; i < 19; i++) {
    const a = (i * PI) / 19,
      z = a + PI / 19
    const width = i === 9 ? w + 6 : w
    course(r - 2, r + width, a - 0.01, z + 0.01, dark)
    course(r + 2, r + width - 1, a + 0.008, z - 0.007, i < 5 ? shadow : i % 3 ? face : p.mid)
    course(r + width - 4, r + width - 2, a, z, i < 7 ? face : trim)
    course(r + 2, r + 4, a, z, edge)
  }
}

export function ruin(add, p, at, h, bell = false) {
  const { dark, shadow, face, trim } = stain(p)
  add(at, 133, h + 132, (b, move, ground) => {
    const top = -h + 27
    for (const side of [-1, 1]) {
      const v = side * 69
      pier(b, p, v, top, 196, 16)
      for (let i = 0; i < 3; i++) {
        const x = v + round(b.rnd() * 26) - 13
        b.rock(x, top + 6, 13, 9 + b.rnd() * 17, [dark, shadow, face, trim])
        if (b.rnd() > 0.2) trailing(b, x, top + 3, 17 + b.rnd() * 33, shadow, face)
      }
    }
    vault(b, p, 0, top + 2, 53, 29)
    for (let i = -44; i < 48; i += 18) {
      const v = top - 77 + (i / 13) ** 2
      if (i < 9) b.rock(i, v + 9, 12, 12 + b.rnd() * 10, [dark, shadow, face, trim])
      if (i < 0) trailing(b, i, v + 4, 34 + b.rnd() * 46, shadow, face)
    }
    if (bell) {
      b.d(dark, -3, top - 54, 7, 25)
      b.d(face, -2, top - 52, 2, 22)
      const bronze = blend(p.rim, p.mid, 0.47)
      move((b, t) => {
        const phase = sin(t * 1.61) * 0.16
        const u = round(phase * 28)
        for (let i = 0; i <= 28; i++) {
          const w = round(10 + (i / 28) ** 3 * 11)
          const x = round(phase * i)
          b.d(dark, x - w - 2, top - 31 + i, 2 * w + 5, 3)
          b.d(face, x - w, top - 31 + i, 1.51 * w)
          b.d(bronze, x - w + 2, top - 31 + i, 3)
          if (i === 3 || i === 26) b.d(trim, x - w, top - 31 + i, 1.71 * w)
        }
        b.disk(dark, u * 2, top + 2, 5)
        b.disk(bronze, u * 2 - 1, top + 1, 3)
      })
    }
    const lip = footing(b, p, 129, ground, 7, true)
    for (const x of [-72, -53, 61, 77])
      b.rock(x, lip(x) + 5, 16, 11 + b.rnd() * 22, [dark, shadow, p.mid, face])
    motes(move, p, 1, -6, 147, 137, false, 10)
  })
}

export function rubble(add, p, at, h = 62) {
  add(at, 92, h + 40, (b, move, ground) => {
    const { dark, shadow, face, trim } = stain(p)
    for (let i = 0; i < 9; i++) {
      const x = round(b.between(-53, 53))
      const y = ground(x)
      const size = round(11 + b.rnd() * h * (1 - abs(x) / 85))
      b.rock(x, y + 29, round(15 + b.rnd() * 14), size + 29, [dark, shadow, face, trim])
    }
    footing(b, p, 92, ground, 6, true)
    motes(move, p, 0, -12, 71, h + 44, false, 8)
  })
}

// The broken side catches a narrow moving reflection. The tip and
// reflection on it share the same inclined axis, even on a steep bank.
export function shard(b, p, move, x, y, h, r, lean, gem) {
  const { dark, face } = stain(p)
  const half = round(h * 0.27)
  const edge = blend(p.mid, gem, 0.69)
  const body = blend(p.near, gem, 0.24)
  const shade = blend(dark, gem, 0.09)
  const A = [x + lean, y - h],
    B = [x - r + lean * 0.7, y - h + half],
    C = [x + lean * 0.79 + r * 0.39, y - h * 0.62]
  const D = [x + r + lean * 0.78, y - h + half * 0.77],
    E = [x + r, y],
    F = [x - r, y],
    G = [x + 1, y]
  // Set the foot into the slope. The bank drawn over this buried end
  // cuts every facet at its own elevation, including the downhill side.
  b.d(body, x - r, y, r + 1, 83)
  b.d(shade, x + 1, y, r, 83)
  b.d(edge, x - r, y, 2, 83)
  b.d(edge, x + 1, y, 1, 83)
  hull(b, dark, [A, B, F, E, D])
  hull(b, shade, [C, D, E, G])
  hull(b, body, [B, C, G, F])
  hull(b, face, [A, D, C])
  hull(b, edge, [A, B, C])
  b.line(body, ...A, ...D, 2)
  b.line(edge, ...B, ...F, 2)
  b.line(edge, ...C, ...G)
  b.line(gem, ...A, ...B)
  for (let i = 0; i < 14; i++) {
    const a = b.rnd() * 0.85 + 0.12
    b.d(body + '96', D[0] * (1 - a) + E[0] * a - 2, D[1] * (1 - a) + y * a, 2, b.rnd() * 6 + 1)
  }
  if (!move) return
  move((b, t) => {
    const u = (t * 0.14 + abs(x * 0.013) + h * 0.009) % 1
    const height = u * h * 0.54
    const v = C[1] + height
    const a = C[0] + (G[0] - C[0]) * u * 0.87
    b.ctx.globalAlpha = sin(u * PI) * 0.77
    b.line(gem, a - r * 0.8, v + 3, a + r * 0.37, v - 4)
    b.d(p.light, a - 1, v - 5, 2, 11)
    halo(b.ctx, a, v, 22, gem)
    b.ctx.globalAlpha = 1
  })
}

export function cluster(add, p, x, h, lean, gem = p.light) {
  add(x, 137, h + 72, (b, move, ground) => {
    const palette = [p.near, p.mid, blend(p.mid, gem, 0.25), blend(p.mid, gem, 0.38)]
    halo(b.ctx, lean, -h + 27, 71, gem)
    shard(b, p, move, -26, ground(-26) - 16, round(h * 0.67), 21, lean - 34, p.rim)
    shard(b, p, move, 1, -10, h, round(16 + h / 11), lean, gem)
    shard(b, p, null, 32, ground(32) - 11, round(h * 0.45), 17, lean + 19, gem)
    for (let i = 0; i < 11; i++) {
      const u = round(b.between(-68, 68))
      b.rock(u, ground(u) + 19, b.between(8, 23), b.between(39, 63), palette)
    }
    footing(b, p, 136, ground, 19, true)
    motes(move, p, 2, -21, 114, h, false, 9)
  })
}

export function snowbank(add, p, at, h, width) {
  add(at, width + 4, h + 45, (b, move, ground) => {
    const { dark, face, shadow } = stain(p)
    // Rounded drifts collect around the ice. Reserve the flat white
    // snow line for the shelf that will actually catch a jump.
    const frost = blend(p.rim, p.mid, 0.62)
    for (let i = -width + 12; i < width - 12; i += 18) {
      const x = round(i * 0.76)
      const y = ground(x) - 13
      const z = h * (0.54 + 0.66 * drift(i * 0.036, at)) * (1 - (x / width) ** 2)
      const v = round(y - z)
      const r = round(12 + b.rnd() * 10)
      b.d(dark, x - r, v + 5, r * 2, z + 65)
      b.d(shadow, x - r, v + 3, r * 1.63, z + 55)
      b.d(face, x - r + 2, v + 1, r * 0.8, z * 0.81)
      b.d(p.mid, x - r + 7, v + 1, 1, z * 0.61)
      const cap = round(r * 0.58)
      b.disk(face, x, v + 4, r + 2, cap + 2)
      b.disk(frost, x - 2, v, r, cap)
      for (let j = 0; j < 4; j++) b.d(frost, x - r + b.rnd() * r * 2, v, 1, 4 + round(14 * b.rnd()))
    }
    footing(b, p, width, ground, 15, true)
    move((b, t) => {
      for (let i = 0; i < 22; i++) {
        const u = (t * 0.21 + i * 0.191) % 1
        const a = (u - 0.5) * width * 1.64
        const v = -h * 0.9 - ((31 * i) % 29) + sin(5 * u + i) * 5
        b.ctx.globalAlpha = sin(u * PI) * 0.5
        b.d(p.rim, a, v, 2 + (i % 5))
      }
      b.ctx.globalAlpha = 1
    })
  })
}
