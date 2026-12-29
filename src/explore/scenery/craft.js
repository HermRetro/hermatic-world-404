import { halo } from './light.js'
import { hull, limb, trailing } from '../../lands/kit/behind/marks.js'
import { blend } from './palettes.js'

const { sin, cos, PI, round } = Math

// Everything here lives at the same depth as its shadow and its moving part.
// Moving strokes are replayed over the cached silhouette.
export function glow(b, x, y, r, color) {
  halo(b.ctx, x, y, r, color)
  b.d(color, x - 1, y - 1, 3, 3)
}

export function cable(b, color, x, y, end, bottom, sag, loops = 0) {
  const width = end - x
  for (let i = 0; i <= width; i++) {
    const u = i / width
    const v = round(y + (bottom - y) * u + 4 * u * (1 - u) * sag)
    b.d(color, x + i, v, 1, 2)
    if (loops && !(i % loops)) b.d(color, x + i, v, 1, 7)
  }
}

// Masonry is built up around the negative space of each arch.
export function arcade(b, p, x, y, bays, span, rise, foot = 232) {
  const { d, rnd } = b
  const w = round(span * 0.18)
  const r = (span - w) / 2
  const trim = blend(p.mid, p.haze, 0.27)
  for (let k = 0; k < bays; k++) {
    const a = x + k * span
    for (let j = 0; j < span - w; j++) {
      const h = round(r - Math.sqrt(Math.max(0, r * r - (j - r) ** 2)))
      d(p.mid, a + w + j, y, 1, 9 + h)
      d(p.near, a + w + j, y + 8 + h, 1, 3)
      d(trim, a + w + j, y + 5 + h)
    }
    for (let j = 0; j < span; j += 9) {
      d(trim, a + j, y - 3, 8, 3)
      if (rnd() < 0.22) d(p.mid, a + j, y - 5, 4, 3)
    }
  }
  for (let k = 0; k <= bays; k++) {
    const a = x + k * span
    d(p.mid, a, y, w, foot - y)
    d(p.near, a + w - 4, y + 3, 4, foot - y - 3)
    d(trim, a, y + 1, 2, foot - y - 1)
    for (let v = y + 12; v < foot; v += 10) {
      d(p.near + '7b', a, v, w, 1)
      if (rnd() > 0.5) d(p.near + '88', a + 3, v, 3, 5)
    }
    for (const v of [y - 3, y + rise]) {
      d(p.near, a - 3, v, w + 6, 5)
      d(trim, a - 3, v, w + 6)
    }
    if (rnd() < 0.55) trailing(b, a + w, y + rise, 9 + rnd() * 19, p.mid, trim)
  }
}

export function cabin(b, p, x, y, w, h, spire = false) {
  const { d, line, rnd } = b
  const { mid, near, light } = p
  const roof = Math.floor(w * (spire ? 0.82 : 0.37))
  const rim = blend(mid, p.haze, 0.39)
  const top = y - h
  d(mid, x - w / 2, top, w, h)
  d(near, x + w * 0.18, top, w * 0.32, h)
  for (let z = top + 4; z < y; z += 6) d(near + '65', x - w / 2, z, w * 0.74)
  hull(b, near, [
    [x - w / 2 - 5, top + 1],
    [x, top - roof],
    [x + w / 2 + 4, top + 1],
  ])
  hull(b, mid, [
    [x - w / 2, top + 1],
    [x - w * 0.08, top - roof + 4],
    [x + w * 0.27, top + 1],
  ])
  line(rim, x - w / 2 - 4, top, x, top - roof, 2)
  d(rim, x - w / 2 - 5, top, w + 10)
  d(near, x - w * 0.32, top - roof * 0.83, 4, roof * 0.66)
  for (let i = 0; i < 2; i++) {
    const u = round(x - w * 0.29 + i * w * 0.38)
    const v = top + h * 0.38
    d(near, u - 1, v - 1, 7, 8)
    d(light + (rnd() > 0.1 ? 'ce' : '56'), u, v, 5, 5)
    d(mid, u + 2, v, 1, 5)
    halo(b.ctx, u + 2, v, 9, light)
  }
  if (spire) d(near, x, top - roof - 14, 1, 16)
}

export function smoke(b, p, x, y, t) {
  for (let n = 0; n < 14; n++) {
    const age = (t * 0.135 + n / 14) % 1
    b.disk(
      p.light + (age > 0.77 ? '0a' : '1a'),
      x + age * 22 + sin(age * 10 + t * 0.56) * age * 13,
      y - 44 * age,
      1 + age * 7,
      1 + age * 5,
    )
  }
}

export function rotor(b, p, x, y, r, phase, count, gear = false) {
  const { line, disk } = b
  const edge = blend(p.mid, p.haze, 0.36)
  if (gear) {
    for (let n = 0; n < 92; n++) {
      const a = (n * PI) / 46
      line(p.near, x + r * cos(a), y + r * sin(a), x + r * cos(a + 0.073), y + r * sin(a + 0.073), 3)
      if (!(n % 2))
        line(edge, x + r * cos(a), y + r * sin(a), x + r * cos(a + 0.073), y + r * sin(a + 0.073))
    }
  }
  for (let i = 0; i < count; i++) {
    const a = phase + (2 * PI * i) / count,
      u = cos(a),
      v = sin(a)
    line(p.near, x, y, x + u * r, y + v * r, 2)
    if (gear) {
      line(p.near, x + u * r, y + v * r, x + u * (r + 6), y + v * (r + 6), 5)
      line(edge, x + u * (r + 5), y + v * (r + 5), x + u * (r + 6), y + v * (r + 6), 2)
    } else {
      const panel = [
        [0.26, 0],
        [0.91, 0],
        [1, 0.15],
        [0.26, 0.1],
      ].map(([h, w]) => [x + r * (h * u - w * v), y + r * (h * v + w * u)])
      hull(b, edge, panel)
      line(p.mid, x + u * r * 0.24, y + v * r * 0.24, x + u * r, y + v * r, 2)
    }
  }
  disk(p.near, x, y, 6)
  disk(edge, x, y, 4)
  disk(p.light, x, y, 1)
}

export function waterfall(b, p, x, y, end, w, t) {
  const { d, disk } = b
  const h = end - y
  d(p.light + '33', x, y, w, h)
  const flow = blend(p.mid, p.light, 0.75)
  for (let n = 0; n < w; n += 3) {
    const u = (t * (42 + (n % 7) * 5) + n * 31) % h
    d(flow + '69', x + n, y, 1, h)
    d(p.light + '9a', x + n, y + u, 1, Math.min(h - u, 9 + (n % 11)))
  }
  for (let n = 0; n < 8; n++) {
    const phase = t * 1.6 + n * 1.8
    disk(p.light + '23', x + w * (n / 6 - 0.1), end - 2 + sin(phase) * 2, 5 + sin(phase) * 3, 4)
  }
}

// Trace the trunk from root to tip. A fork starts on the trunk at the
// height of its crotch and ends *inside* the clump of leaves it carries.
export function tree(b, p, ground, h, w, lean) {
  const bark = blend(p.near, p.mid, 0.32)
  const grain = blend(p.near, p.mid, 0.72)
  const center = (y) => {
    const u = -y / h
    return round(lean * u + w * (0.21 * sin(6.3 * u) + 0.15 * sin(12.5 * u)))
  }
  function wood(path) {
    limb(b, p.near, path)
    limb(
      b,
      bark,
      path.map(([x, y, r]) => [x - r * 0.32, y - r * 0.13, r * 0.58]),
    )
    limb(
      b,
      grain,
      path.map(([x, y, r]) => [x - r * 0.74, y - r * 0.22, r * 0.11]),
    )
  }
  const trunk = []
  for (let i = 0; i <= 21; i++) {
    const y = round(5 - (i * (5 + h)) / 21)
    trunk.push([center(y), y, w * (0.94 - (0.76 * i) / 21 + 0.31 * Math.max(0, 1 - i / 3))])
  }
  wood(trunk)
  for (const s of [-1, 1]) {
    const x = s * (w + 30)
    wood([
      [center(-52), -52, w * 0.58],
      [s * w, -13, w * 0.31],
      [x, ground(x) - 5, 6],
      [x + 17 * s, ground(x + 17 * s) + 9, 1],
    ])
  }
  for (let i = 0; i < round(h * 0.37); i++) {
    const y = -b.rnd() * (h - 28)
    const x = center(y) + (0.79 + (y / h) * 0.64) * w * (b.rnd() * 1.5 - 0.68)
    b.d(b.rnd() > 0.5 ? p.near : grain, x, y, 1 + b.rnd(), 3 + b.rnd() * 12)
  }
  return (u, y, rise, r) => {
    const x = center(y + rise)
    const bend = round(x + (u - x) * 0.42)
    wood([
      [x, y + rise, r],
      [bend, y + rise * 0.56, r * 0.77],
      [u, y + rise * 0.24, r * 0.42],
      [u + Math.sign(u) * 6, y, 2],
    ])
    wood([
      [bend, y + rise * 0.56, r * 0.47],
      [u * 0.7, y + 6, 2],
    ])
  }
}

export function spire(b, p, x, y, w, h, lean = 0) {
  const rim = blend(p.mid, p.light, 0.74)
  hull(b, p.near, [
    [x - w, y],
    [x - w * 0.7 + lean, y - h * 0.72],
    [x + lean, y - h],
    [x + w + lean, y - h * 0.78],
    [x + w, y],
  ])
  hull(b, blend(p.far, p.light, 0.35), [
    [x - w, y],
    [x - w * 0.7 + lean, y - h * 0.72],
    [x + lean, y - h],
    [x + lean + 3, y - h * 0.65],
    [x, y],
  ])
  hull(b, p.mid, [
    [x, y],
    [x + lean + 3, y - h * 0.65],
    [x + w + lean, y - h * 0.78],
    [x + w * 0.69, y - h * 0.38],
  ])
  hull(b, rim, [
    [x - w * 0.7 + lean, y - h * 0.72],
    [x + lean, y - h],
    [x + lean + 3, y - h * 0.65],
  ])
  b.line(p.light + '97', x + lean, y - h, x + w + lean, y - h * 0.78)
}

// The semaphores and the double-ended train on the valley viaduct
// share one clock. The upper freight line runs in counterpoint.
export function shuttle(t) {
  const phase = t * 0.177 - 0.48
  return { x: -14 + round(295 * sin(phase)), speed: cos(phase) }
}

export function rail(b, p, x, y, t, freight = false) {
  const { d, disk } = b
  const train = shuttle(freight ? t + 15 : t)
  const center = x + train.x
  for (let n = -2; n <= 2; n++) {
    const u = center + 23 * n
    disk(p.near, u - 6, y - 1, 2)
    disk(p.near, u + 6, y - 1, 2)
    if (freight && Math.abs(n) < 2) {
      d(p.near, u - 11, y - 4, 23, 2)
      disk(p.near, u, y - 8, 7, 5)
      d(p.mid, u - 10, y - 9, 21, 5)
      d(p.rim, u - 9, y - 9, 18)
      for (let i = -8; i <= 8; i += 4) d(p.near, u + i, y - 8, 1, 4)
      continue
    }
    d(p.near, u - 11, y - 11, 23, 9)
    d(p.mid, u - 10, y - 10, 20)
    for (let k = 0; k < 4; k++) d(p.light + 'ac', u - 8 + k * 4, y - 8, 2, 3)
  }
  for (const dir of [-1, 1]) {
    const end = center + dir * 53
    d(p.near, end - 2, y - 16, 4, 6)
    d(p.mid, end - 2, y - 16, 4)
    if (dir * train.speed > 0) {
      b.ctx.globalAlpha = Math.min(1, Math.abs(train.speed) * 6)
      smoke(b, p, end, y - 16, t)
      glow(b, end + dir * 4, y - 5, 11, p.light)
      b.ctx.globalAlpha = 1
    }
  }
}

// A crown is a mass of uneven overlapping sprays, with only a scattering
// of lit tips. Distant foliage uses the same windward edge as nearby trees.
export function crown(b, p, x, y, w, h) {
  const { d, rnd } = b
  const sun = blend(p.far, p.light, 0.24)
  for (let j = 0; j < 3; j++) {
    const color = [p.far, p.mid, p.near][j]
    for (let i = -w; i <= w; i++) {
      const f = Math.sqrt(Math.max(0, 1 - (i / w) ** 2))
      const top = round(y - h * f * (1 - j * 0.52) + Math.sin(i * 0.19 + j) * 2 + rnd() * 4)
      const depth = round(h * f * (1.52 - j * 0.35))
      d(color, x + i, top, 1, depth)
      if (rnd() < 0.33) d(j === 0 ? sun : p.mid, x + i, top - 1, 2, 2)
      if (j === 1 && rnd() > 0.85) d(p.far, x + i, top + 5 * rnd(), 4)
    }
  }
}
