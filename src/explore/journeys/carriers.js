import { passage } from './wildlife.js'
import { hull } from '../../lands/kit/behind/marks.js'
import { halo } from '../scenery/light.js'
import { wheel, lineOf, crate, bag } from '../life/craft.js'
import { platformAt } from './motion.js'

const { sin, round, abs, PI, min, max } = Math

function pod(b, c, x, y, r, t, wing) {
  const { d, disk, line } = b
  for (const sign of [-1, 1]) {
    const tip = x + sign * (r + 24 + 7 * sin(t * 2))
    const high = y - (wing ? 41 : 21) + 5 * sin(t * 2 + sign)
    hull(b, c.ink, [
      [x, y + 21],
      [tip, high + 13],
      [tip + sign * 4, high - 4],
      [tip - sign * 15, high],
      [x + sign * 16, y + 2],
    ])
    hull(b, wing ? c.ice : c.sage, [
      [x, y + 17],
      [tip - sign * 3, high + 11],
      [tip + sign, high],
      [tip - sign * 17, high + 4],
    ])
    line(c.pine, x, y + 16, tip, high + 2, 2)
    line(c.cloth, tip - sign * 16, high + 3, tip, high)
    for (let i = 0; i < 4; i++)
      line(
        c.pine,
        x + sign * (r - 6 + i * 5),
        y - 3 + i * 2,
        tip - sign * (12 - i * 3),
        high + 4 + i * 2,
      )
  }
  for (let i = -r; i <= r; i++) {
    const h = round(4 + 22 * (1 - (i / r) ** 2))
    d(c.ink, x + i, y, 1, h + 3)
    d(c.pine, x + i, y + 3, 1, h - 2)
    if (abs(i) % 12 < 5) d(c.sage, x + i, y + 6, 1, (h - 3) * 0.64)
  }
  for (let i = -2; i <= 2; i++) disk(c.grain, x + i * 13, y + 8, 5, 4)
  for (let i = 0; i < 9; i++) {
    const v = (t * 0.48 + i * 0.37) % 1
    d(c.light + 'ac', x + sin(i * 11 + v) * r, y + 23 + v * 57, 2)
  }
}

function pulley(b, c, w, q, t) {
  const { d, line, disk } = b
  const { kind, r, u, v } = q
  const x = round(w.x),
    y = round(w.top)
  const winch = kind === 'load' || kind === 'sling' || kind === 'chain'
  const top = min(q.y, v) - 80
  const metal = kind !== 'load' && kind !== 'basket'
  const beam = metal ? c.iron : c.shade
  const trim = metal ? c.steel : c.grain
  const roll = w.time * 7
  if (winch) {
    // The counterweight travels the opposite distance in its own guides.
    const post = x - r - 25
    const end = q.site.floor.surface(post)
    d(c.ink, post - 8, top, 16, end - top + 1)
    d(beam, post - 5, top, 11, end - top)
    d(trim, post - 6, top, 2, end - top)
    for (let i = top + 12; i < end; i += 46) d(c.dark, post - 8, i, 16, 5)
    line(c.ink, post - 3, top + 57, x, top, 5)
    d(c.ink, post - 32, top - 5, r + 73, 11)
    d(beam, post - 30, top - 3, r + 70, 6)
    const back = post - 21
    const weight = q.y + v - y - 27
    d(c.ink, back - 2, top, 3, weight - top)
    d(c.rope, back, top, 1, weight - top)
    d(c.ink, back - 10, weight, 21, 28)
    for (let i = 0; i < 3; i++) d(beam, back - 8, weight + 2 + i * 8, 17, 6)
    d(c.grain, back - 8, weight + 2, 16, 1)
    d(c.dark, back, top - 8, x - back, 2)
    wheel(b, c, back, top, 9, roll)
    wheel(b, c, x, top, 12, roll)
    d(c.ink, x - 2, top + 8, 4, y - top - 58)
    d(trim, x - 1, top + 9, 1, y - top - 59)
    disk(c.grain, x, y - 52, 5)
    if (kind === 'sling') lineOf(b, c.rope, x - r, y - 28, x + r, y - 28, 5)
  } else {
    for (const a of [q.x, u]) {
      const high = kind === 'basket' ? q.y - 58 : top
      const end = q.site.floor.surface(a)
      d(c.ink, a - 5, high, 11, end - high + 1)
      d(beam, a - 3, high, 7, end - high)
      d(trim, a - 3, high, 1, end - high)
      wheel(b, c, a, high, 11, roll)
    }
    const high = kind === 'basket' ? q.y - 58 : top
    lineOf(b, c.dark, q.x, high, u, high, q.bow, 3)
    lineOf(b, c.rope, q.x, high, u, high, q.bow)
    wheel(b, c, x, kind === 'basket' ? y - 58 : high, 8, -roll)
    if (kind !== 'basket') d(c.rope, x, top, 1, y - top - 52)
  }
  for (const s of [-1, 1]) {
    line(c.ink, x, y - 54, x + s * (r - 6), y + 2, 3)
    line(c.rope, x, y - 54, x + s * (r - 6), y + 2)
    disk(c.grain, x + s * (r - 5), y, 3)
  }
  if (kind === 'basket') {
    for (let i = 0; i < 6; i++) d(i % 2 ? c.grain : c.shade, x - r + i * 3, y + i * 3, 2 * r - i * 6, 3)
    for (let i = -2; i <= 2; i++) line(c.dark, x + i * 16, y, x + i * 8, y + 17)
  } else if (kind === 'load' || kind === 'crane') {
    for (let i = -1; i <= 1; i++) crate(b, c, x + i * round(r * 0.62), y + 30, round(r * 0.62), 28)
  } else {
    d(c.ink, x - r, y, r * 2, 14)
    d(beam, x - r + 2, y + 2, r * 2 - 4, 8)
    for (let i = -r + 6; i < r; i += 13) d(trim, x + i, y + 7, 3, 2)
  }
  if (w.time > 0 && w.time < 1) d(c.light, x + 2, y - 53 + sin(t * 10), 2, 3)
}

function rail(b, c, w, q, t) {
  const { d, disk, line } = b
  const { r, u, v, kind } = q
  const x = round(w.x),
    y = round(w.top)
  const hay = kind === 'hay'
  // Bent rails and their shoes follow exactly the carrier's curved bed.
  for (let i = -r; i <= u - q.x + r; i++) {
    const a = i / (u - q.x)
    const z = round(q.y + (v - q.y) * a + q.bow * 4 * a * (1 - a)) + 37
    const cx = q.x + i
    if (i % 76 === 3 || i === u - q.x || i === 0) {
      const bottom = q.site.floor.surface(cx)
      d(c.ink, cx - 4, z, 9, bottom - z + 6)
      d(c.shade, cx - 2, z, 4, bottom - z + 2)
      line(c.ink, cx, z + 19, cx + 15, z, 3)
    }
    d(c.ink, cx, z, 1, 8)
    d(hay ? c.grain : c.steel, cx, z + 1, 1, 2)
    if (i % 12 === 1) d(c.iron, cx, z + 3, 2, 3)
  }
  for (const sign of [-1, 1]) {
    const dx = sign * (kind === 'wagon' ? r - 18 : 14)
    const phase = (x + dx - q.x) / (u - q.x)
    const z = q.y + 27 + (v - q.y) * phase + 4 * q.bow * phase * (1 - phase)
    line(c.ink, x, y + 9, x + dx, z, 5)
    wheel(b, c, x + dx, z, 10, w.time * 13)
  }
  hull(b, c.ink, [
    [x - r, y],
    [x + r, y],
    [x + r - 9, y + 27],
    [x - r + 9, y + 27],
  ])
  d(hay ? c.grain : kind === 'wagon' ? c.red : c.iron, x - r + 8, y + 2, 2 * r - 16, 18)
  for (let i = -r + 10; i < r - 11; i += 12) d(hay ? c.wood : c.dark, x + i, y + 3, 3, 16)
  d(c.shade, x - r + 9, y + 14, 2 * r - 18, 4)
  if (kind === 'wagon') {
    d(c.ink, x - r + 4, y - 24, 8, 27)
    d(c.red, x - r + 1, y - 23, 14, 4)
    for (let i = 0; i < 5; i++) {
      const f = (t * 0.4 + i / 5) % 1
      disk(c.cloth + '53', x - r + 9 - 41 * f, y - 29 - 44 * f, 3 + f * 6)
    }
    disk(c.light, x + r - 5, y + 8, 4)
  } else if (hay) bag(b, c, q.u + 34, q.site.floor.surface(q.u + 34))
}

function life(b, c, w, q, t) {
  const { d, disk, line } = b
  const { r, kind } = q
  const x = round(w.x),
    y = round(w.top),
    end = round(q.site.floor.surface(x))
  if (kind === 'cap' || kind === 'fungus') {
    const color = kind === 'cap' ? c.red : c.steel
    for (let i = 2; i <= end - y + 2; i++) {
      const u = i / (end - y)
      const dx = x + sin(u * PI) * 6 * sin(i * 0.025 + t)
      const a = 7 + round(9 * u ** 5 + 6 * (1 - u) ** 5)
      d(c.ink, dx - a - 2, y + i, 2 * a + 4)
      d(c.shade, dx - a, y + i, 2 * a)
      d(c.rope, dx - a, y + i, 3)
    }
    disk(c.ink, x, y + 12, r, 13)
    disk(c.grain, x, y + 12, r - 3, 10)
    for (let i = -r + 5; i <= r - 5; i += 5) line(c.shade, x + i, y + 13, x + i * 0.21, y + 21)
    disk(color, x, y + 8, r, 8)
    for (let i = -r + 7; i < r; i += 15) disk(c.cloth, x + i, y + 6 + sin(i) * 2, 3, 2)
    for (let i = 0; i < 12; i++)
      d(c.light + 'bf', x + sin(i * 31 + t * 0.5) * (r + 9), y + 24 - ((i * 21 + t * 18) % 86), 2)
    return
  }
  const tank = kind === 'float'
  const a = x - r - 36,
    z = x + r + 36
  for (const u of [a, z]) {
    d(c.ink, u - 9, q.v - 13, 18, end - q.v + 17)
    d(c.iron, u - 6, q.v - 11, 12, end - q.v + 15)
    for (let h = q.v; h < end; h += 22) d(c.ice, u - 5, h, 6, 2)
    d(c.steel, u - 10, q.v - 5, 20, 5)
    if (tank) wheel(b, c, u, q.v - 24, 15, w.time * 6)
  }
  const level = y + 12
  d(c.pine + 'ad', a + 6, level, z - a - 12, end - level)
  for (let i = a + 6; i < z - 6; i += 3) {
    const v = level + round(sin(t * 4 + i * 0.12) * 2)
    d(c.steel, i, v, 3, 3)
    d(c.ice, i, v, 3)
  }
  for (let i = 0; i < 18; i++) {
    const f = (i * 0.61 + t * 0.23) % 1
    d(c.ice + '91', a + 13 + ((i * 31) % (z - a - 35)) + 3 * sin(i + t), level + (end - level) * f, 2, 2)
  }
  if (!tank) {
    disk(c.ink, x, y + 6, r, 22)
    disk(c.wood, x, y + 6, r - 3, 19)
    disk(c.grain, x, y + 18, r + 4, 5)
    d(c.cloth, x - r + 7, y + 6, 4, 9)
  }
  d(c.ink, x - r, y, 2 * r, 13)
  d(c.grain, x - r + 2, y + 3, 2 * r - 4, 5)
  for (let i = -r + 7; i < r; i += 14) d(c.shade, x + i, y + 3, 2, 6)
}

// The rim always has the exact width of the load, even when decorative
// parts such as wheels, wings and pulleys protrude past it.
export function vehicles(b, c, g, site, t, ox, W) {
  for (const q of site.journey.rides) {
    if (min(q.x, q.u) > ox + W + 160 || max(q.x, q.u) < ox - 160) continue
    const w = platformAt(g, q)
    const { r, kind } = q
    const x = round(w.x),
      y = round(w.top)
    const { d, line, disk } = b
    switch (kind) {
      default:
        passage(b, c, w, q, t)
        break
      case 'pod':
      case 'wing':
        pod(b, c, x, y, r, t, kind === 'wing')
        break
      case 'basket':
      case 'load':
      case 'sling':
      case 'crane':
      case 'chain':
        pulley(b, c, w, q, t)
        break
      case 'skip':
      case 'wagon':
      case 'belt':
      case 'hay':
        rail(b, c, w, q, t)
        break
      case 'float':
      case 'bell':
      case 'fungus':
      case 'cap':
        life(b, c, w, q, t)
        break
      case 'floe':
        for (let i = 0; i < 19; i++) {
          const f = (i * 0.43 + t * 0.6) % 1
          const u = x + sin(f * 5 + i) * 53,
            v = y + 131 - f * 128
          line(c.ice + '70', u, v, u + 5, v - 8)
          d(c.cloth, u, v, 2, 2)
        }
        hull(b, c.ink, [
          [x - r, y],
          [x + r, y],
          [x + 19, y + 26],
          [x - 7, y + 36],
          [x - r + 4, y + 19],
        ])
        hull(b, c.steel, [
          [x - r + 3, y + 2],
          [x + r - 3, y + 2],
          [x + 16, y + 22],
          [x - 8, y + 32],
          [x - r + 7, y + 16],
        ])
        hull(b, c.ice, [
          [x - r, y + 2],
          [x + 7, y + 3],
          [x - 10, y + 21],
        ])
        for (let i = 1; i <= 14; i++)
          d(c.ice + 'af', x + sin(t + i) * r, y + 19 + ((t * 41 + i * 9) % 68), 2)
        break
      case 'negative':
        for (let i = 0; i < 4; i++) {
          const a = x - r + 25 * i
          const f = abs(sin(i + t * 2))
          d(c.ink, a, y, 23, 22)
          d(c.ice, a + 2, y + 2, 19, 15)
          disk(c.iron, a + 11, y + 7 + 4 * f, 4)
          d(c.steel, a + 6, y + 19, 9)
        }
        break
      case 'lens':
        disk(c.ink, x, y - 29, 46)
        disk(c.rope, x, y - 29, 42)
        disk(c.iron, x, y - 29, 39)
        disk(c.ice + '48', x, y - 29, 37)
        line(c.ink, x + 30, y + 1, x + 65, y + 42, 9)
        line(c.wood, x + 31, y + 1, x + 66, y + 42, 4)
        line(c.ice, x - 29, y - 44, x - 16, y - 57, 3)
        break
    }
    d(c.ink, x - r, y - 1, r * 2 + 1, 5)
    d(c.rim, x - r, y, r * 2 + 1, 2)
    for (const s of [-1, 1]) {
      const h = x + s * (r - 4)
      const p = w.time === 1 ? c.light : c.cloth
      d(p, h - 2, y - 2, 5, 4)
      if (w.time === 1) halo(b.ctx, h, y, 13, p)
    }
  }
}
