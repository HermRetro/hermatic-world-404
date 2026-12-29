import { branch } from '../scenery/cache.js'
import { hull } from '../../lands/kit/behind/marks.js'
import { halo } from '../scenery/light.js'
const { round, sin, cos, PI, abs } = Math

// Bright edges only on solid surfaces. A few loose fragments before
// assembly give a clue to the material that will fill the gap.
const matter = new Set([
  'dream',
  'starlight',
  'knot',
  'photo',
  'tick',
  'flame',
  'tracery',
  'mirror',
  'stitch',
  'rain',
  'shell',
  'beam',
])
export function glint(b, c, w, t, ghost = false) {
  const { skin, left, right } = w
  if (!matter.has(skin)) return false
  const { d, disk, line } = b
  const r = (right - left) * 0.5
  const glow = skin === 'flame' || skin === 'tick' || skin === 'beam' || skin === 'stitch'
  const tone = glow ? c.rope : c.ice
  if (ghost) {
    for (let x = left + 18; x < right; x += 47) {
      const y = w.surface(x) + 8 * sin(t * 1.5 + x)
      d(tone + '88', x, y, 2, 2)
      if (skin === 'photo' || skin === 'mirror') d(c.steel + '86', x, y + 5, 5, 1)
    }
    return true
  }
  if (skin === 'knot' && w.fascia < 20) {
    // A sawn stump has a flat cut and two roots gripping the bank.
    for (const x of [left + 14, right - 14]) {
      const y = w.surface(x)
      const dir = x < left + r ? -1 : 1
      const base = w.site.floor.surface(x)
      branch(b, c.ink, [
        [x, y + 3, 6],
        [x - dir * 4, base - 12, 5],
        [x + dir * 14, base, 7],
      ])
      branch(b, c.shade, [
        [x, y + 3, 4],
        [x - dir * 4, base - 12, 3],
        [x + dir * 14, base, 5],
      ])
    }
  } else if (skin === 'knot') {
    const mid = (left + right) / 2
    const trunk = w.site.journey.left + (w.site.id === 'ember' ? 1314 : 832)
    const a = Math.max(left + 11, Math.min(right - 11, trunk))
    const h = w.surface(a)
    const root = Math.min(w.site.floor.surface(trunk) - 12, h + abs(trunk - a) * 0.32 + 53)
    const path = [
      [trunk, root, 10],
      [(trunk + a) / 2, root - 12, 8],
      [a, h + 12, 6],
      [mid, w.surface(mid) + 7, 4],
    ]
    branch(b, c.ink, path, 2)
    branch(b, c.shade, path)
    for (let i = 1; i < path.length; i++) {
      const [x, y, r] = path[i - 1],
        [z, v] = path[i]
      line(c.wood, x, y - r * 0.5, z, v - 2, 2)
      for (let j = 0; j < 7; j++) {
        const f = (j + 0.5) / 7,
          u = round(x + (z - x) * f),
          top = y + (v - y) * f + 5
        if (Math.abs(x - z) < 47) continue
        d(c.pine, u, top, 2, 8 + 6 * sin(u))
        d(c.sage, u - 1, top + 4, 2, 4)
      }
    }
  }
  for (let x = left; x <= right; x++) {
    const y = round(w.surface(x)),
      i = x - left
    const f = (i - r) / r
    const h = 1 - f * f
    d(c.ink, x, y - 1, 1, 6)
    switch (skin) {
      case 'knot': {
        const thick = Math.min(w.fascia - 4, round(5 + h * 11))
        d(c.ink, x, y, 1, thick + 4)
        d(c.shade, x, y + 1, 1, thick)
        d(i % 21 < 18 ? c.pine : c.sage, x, y + 2, 1, 3 + 2 * sin(x * 0.09))
        if (thick > 7 && i % 16 === 2) line(c.dark, x, y + 7, x + 4, y + thick)
        break
      }
      case 'shell': {
        const drop = round(8 + 24 * h + sin(i / 5) * 4)
        d(c.ink, x, y, 1, drop + 2)
        d(c.wood, x, y + 2, 1, drop - 3)
        d(c.cloth, x, y + 1, 1, 6 + 3 * cos(i / 5))
        if (i % 13 === 8) line(c.grain, x, y + 3, x - 14 * f, y + drop - 2, 2)
        if (i % 31 === 7) line(c.iron, x, y + drop, x, w.site.floor.surface(x), 4)
        break
      }
      case 'photo':
        // Keep the low negatives edge-on so the road stays clear below them.
        if (w.fascia < 30) {
          d(c.ink, x, y + 3, 1, 4)
          if (i % 8 < 4) d(c.grain, x, y + 4, 1, 2)
          break
        }
        d(c.cloth, x, y + 3, 1, 27)
        if (i % 34 >= 2 && i % 34 < 32) {
          d(c.dark, x, y + 5, 1, 18)
          d(c.steel, x, y + 14 + sin(i * 0.25) * 3, 1, 7 - sin(i * 0.25) * 3)
        }
        break
      case 'mirror':
        d(c.dark, x, y + 2, 1, 11)
        d(c.steel, x, y + 11, 1, 2)
        if (w.fascia >= 75 && i % 34 === 22) {
          const low = y + 16 + ((i * 23) % 41)
          d(c.ink, x - 10, y + 12, 24, low - y - 4)
          d(c.iron, x - 8, y + 12, 20, low - y - 7)
          d(c.grain, x - 4, y + 21, 4, 6)
          hull(b, c.shade, [
            [x - 15, low + 3],
            [x + 17, low + 3],
            [x + 2, low + 18],
          ])
        }
        break
      case 'tick':
        d(c.wood, x, y + 2, 1, 5)
        if (i % 15 < 3) d(c.grain, x, y + 6, 1, i % 60 < 3 ? 14 : 6)
        break
      case 'flame':
        if (i % 23 === 12) {
          d(c.wood, x - 6, y + 4, 13, 9)
          disk(c.rope, x, y + 13, 4, 3)
          disk(c.light, x + sin(i + t * 5), y + 18, 2, 5)
        }
        break
      case 'tracery':
        d(c.ink, x, y + 2, 1, 19)
        d([c.steel, c.red, c.rope, c.sage][Math.floor(i / 14) % 4], x, y + 4, 1, 13)
        if (i % 14 === 0) line(c.dark, x, y + 1, x + 6, y + 20, 3)
        break
      case 'stitch':
        d(c.red, x, y + 2, 1, 7)
        if (i % 11 === 0) line(c.cloth, x, y + 2, x + 5, y + 9, 2)
        break
      case 'rain':
        if (i % 7 === 3) d(c.steel + '9a', x, y + 6, 1, (x * 11 + t * 72) % 52)
        break
      case 'beam':
        d(c.grain + '6a', x, y + 3, 1, 13)
        if (i % 19 < 3) d(c.light, x, y + 5, 1, 3)
        break
      default:
        d(tone + '6e', x, y + 3, 1, 6 + 4 * sin(i * 0.13 + t * 2))
        if (i % 24 === 10) disk(tone, x, y + 12 + 5 * sin(t * 2 + i), 2)
    }
    d(c.rim, x, y, 1, 2)
    if (skin === 'starlight' && i % 38 === 9) {
      d(c.cloth, x - 3, y + 9, 7)
      d(c.cloth, x, y + 6, 1, 7)
    }
  }
  return true
}

export function instrument(b, c, g, j, t) {
  const { device, key, x, y } = j.device
  const active = g.finds.has(key)
  const { d, disk, line } = b
  const glow = active ? c.sage : c.light
  const a = active ? 0.9 : -0.8
  d(c.ink, x - 13, y - 11, 27, 11)
  d(c.wood, x - 11, y - 10, 23, 8)
  if (device === 'organ') {
    for (let k = -2; k <= 2; k++) {
      const u = x + 7 * k,
        h = 32 + 7 * k
      d(c.ink, u - 3, y - h, 7, h - 10)
      d(c.grain, u - 2, y - h, 4, h - 14)
      d(c.cloth, u - 1, y - h, 1, h - 14)
      d(c.dark, u - 2, y - h + 3, 4, 3)
      if (active) d(c.light, u, y - h - 4 - ((12 * t + 27 * k + 76) % 28), 2, 3)
    }
  } else if (device === 'loom') {
    d(c.dark, x - 17, y - 40, 35, 32)
    for (let i = -3; i <= 3; i++) {
      d(c.rope, x + 4 * i, y - 38, 1, 30)
      if (active) d(c.red, x + 4 * i, y - 33 + i * 2, 4, 13)
    }
    line(c.wood, x - 23, y - 21 + a * 8, x + 20, y - 21 + a * 8, 5)
  } else if (device === 'iris') {
    d(c.ink, x - 4, y - 33, 9, 24)
    disk(c.ink, x, y - 38, 22)
    disk(c.grain, x, y - 38, 19)
    disk(c.iron, x, y - 38, 16)
    for (let i = 0; i < 8; i++) {
      const u = (i * PI) / 4 + a
      line(c.dark, x + 16 * sin(u), y - 38 + 16 * cos(u), x, y - 38, 2)
    }
    disk(active ? c.ice : c.ink, x, y - 38, active ? 11 : 5)
  } else {
    d(c.ink, x - 15, y - 34, 31, 25)
    d(c.iron, x - 13, y - 32, 27, 18)
    for (let i = -3; i <= 3; i++) d(c.steel, x + i * 3, y - 29, 1, 12)
    line(c.ink, x, y - 34, x + sin(a) * 25, y - 57, 3)
    disk(glow, x + sin(a) * 25, y - 57, 4)
    if (active) for (let i = 0; i < 4; i++) disk(c.ice, x + 37 + sin(i + t) * 5, y - 55 - i * 10, 2)
  }
  d(glow, x - 7, y - 6, 14, 2)
  halo(b.ctx, x, y - 15, 28, glow)
}
