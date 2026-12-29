import { overWater, riser, decking } from './footings.js'
import { hull, limb, trailing } from '../lands/kit/behind/marks.js'
import { drift } from '../lands/kit/paint/raster.js'
import { blend } from './scenery/palettes.js'
import { bark, cedar, sprig } from './scenery/boughs.js'

const { round, abs, min, max } = Math
const dark = '#101327'

// A visible top always occupies the entire interval used for collision.
// The supporting silhouette recedes behind the lower path.
function rock(b, p, w, ground) {
  const { d, rnd } = b
  const frozen = p.country === 'peaks'
  const top = round(w.top)
  const center = (w.left + w.right) / 2
  const r = center - w.left
  const height = ground.surface(center) - top
  const shadow = blend(p.near, dark, 0.55)
  const face = blend(p.near, p.mid, 0.38)
  const stripe = blend(p.mid, p.rim, 0.24)
  const lean = rnd() > 0.5 ? 1 : -1
  const base = (x) => round(ground.surface(x))
  // A flared, fractured base is visible past either end of the ledge.
  for (let i = -round(r + 27); i <= r + 27; i++) {
    const x = round(center + i)
    const n = drift(x * 0.063, 8, p.seed)
    const spread = abs(i) - r * 0.72
    const crest = top + round(max(4, height * (0.49 + spread * 0.019) + 13 * n))
    const y = base(x)
    if (crest < y) {
      d(shadow, x, crest, 1, y - crest)
      d(p.near, x, crest, 1, (y - crest) * 0.62)
    }
    if (abs(i) > r) continue
    const v = top + 4
    const reach = round(min(1, (r - abs(i)) * 0.1 + 0.17) * max(0, y - v))
    d(shadow, x, v, 1, reach)
    const facet = max(0, 0.81 - abs(i / r + lean * 0.24) * 1.18)
    d(face, x, v, 1, min(reach, height * (0.11 + facet)))
    if (frozen && x % 7 === 0) d(stripe, x, v, 1, 3 + n * 8)
    if (!frozen && i % 11 === 0) d(p.far, x, v, 1, 5 + n * 9)
  }
  const corner = center + lean * r * 0.43
  hull(b, p.near, [
    [center - lean * r * 0.31, top + 6],
    [corner, top + 5],
    [center - lean * r * 0.41, top + 0.78 * height],
  ])
  hull(b, face, [
    [corner, top + 7],
    [center + r * lean * 0.88, top + 4],
    [corner - lean * 0.24 * r, top + 0.53 * height],
  ])
  if (!frozen) {
    // Narrow internal reflections follow the cut of the glass.
    const glint = blend(p.mid, p.rim, 0.39)
    const u = center - lean * r * 0.32
    const v = center - lean * r * 0.42
    const h = min(height * 0.72, base(v) - top - 5)
    b.line(stripe, u, top + 4, v, top + h)
    for (const t of [0.31, 0.44]) {
      const x = round(u * (1 - t) + v * t)
      const y = round(top + h * t)
      b.line(glint, x - 4, y + 2, x + 7, y - 3)
    }
    hull(b, blend(stripe, face, 0.68), [
      [center - lean * r * 0.6, top + 4],
      [center - lean * r * 0.28, top + 5],
      [center - lean * r * 0.58, top + 0.52 * height],
    ])
  }
  for (let x = w.left; x <= w.right; x++) {
    const y = round(drift(x * 0.13, 3, p.seed) * 4)
    d(stripe, x, top, 1, 5 + y)
    d(p.rim, x, top, 1, frozen ? 3 + round(y * 0.48) : 2)
    if (frozen) d(p.light, x, top)
  }
}

function branch(b, p, w) {
  const x = (w.left + w.right) / 2
  const radius = x - w.left
  const depth = (u) => 5 + 8 * (1 - ((u - x) / radius) ** 2)
  if (w.support.below || w.left - w.site.left > 1920) {
    // Below the crown these shelves grow from exposed roots in the bank.
    const c = cedar(p)
    const y = round(w.top)
    const root = w.right - 6
    const floor = round(w.support.surface(root))
    const bend = round((floor + y) / 2)
    // Split the root at the foot and let the bank cover its toes.
    for (const side of [-1, 1]) {
      const toe = root + side * 24
      const knots = [
        [toe, round(w.support.surface(toe)) - 1, 2],
        [root + side * 9, floor - 6, 6],
        [root - 6, floor - 17, 8],
        [root - 12, bend, 6],
        [x, y + 12, 6],
        [x + side * (radius - 4), y + 4, 2],
      ]
      limb(b, dark, knots, 2)
      limb(b, c.shade, knots)
      limb(
        b,
        c.wood,
        knots.map(([u, v, r]) => [u - 2, v, r * 0.42]),
      )
      limb(
        b,
        c.grain,
        knots.map(([u, v]) => [u + 1, v, 0.8]),
      )
    }
    for (let u = root - 29; u <= root + 29; u++) {
      const v = round(w.support.surface(u))
      b.d(p.rim, u, v, 1, 2)
      b.d(p.mid, u, v + 2, 1, 4)
    }
  }
  const side = p.id === 'whispering-pines' ? 1 : -1
  if (drift(w.left, 48) > 0.39)
    sprig(b, cedar(p), x + side * 5, round(w.top) + 7, side, 0.44 + b.rnd() * 0.3)
  bark(b, p, w.left, w.right, () => round(w.top), depth, w.left)
}

function scaffold(b, p, w, ground) {
  const { d, line } = b
  const top = round(w.top)
  const size = w.right - w.left
  const r = round(min(size * 0.23, 14))
  const foot = (x) => round(ground.surface(x))
  const edge = blend(p.mid, p.rim, 0.36)
  if (p.id === 'observatory') {
    // A graduated rim and a brass cradle repeat the meridian ring.
    const x = round((w.left + w.right) / 2)
    const r = min(round(size * 0.36), 22)
    for (let i = -4; i <= 4; i++) {
      const u = x + i,
        y = foot(u)
      d(i === -2 ? p.mid : dark, u, top + 4, 1, y - top - 4)
      if (overWater(w, u)) d(dark, u, y + 8, 1, w.site.depth - y)
    }
    let prev = top + 5
    for (let i = -r; i <= r; i++) {
      const v = top + 5 + round(Math.sqrt(r * r - i * i))
      line(dark, x + i - 1, prev, x + i, v, 3)
      line(edge, x + i - 1, prev, x + i, v)
      prev = v
    }
    d(dark, w.left, top, size + 1, 7)
    d(p.rim, w.left, top, size + 1, 2)
    d(p.mid, w.left, top + 2, size + 1, 3)
    for (let i = 2; i < size; i += 5) d(edge, w.left + i, top + 3, 1, i % 15 === 2 ? 3 : 1)
    return
  }
  if (p.id === 'clockwork' || p.id === 'waterworks') {
    riser(b, p, w, foot)
    decking(b, p, w.left, w.right + 1, () => top, false, true)
    return
  }
  const timber = ['shore', 'marsh', 'amber', 'coast'].includes(p.id)
  const paper = p.country === 'paper'
  const shade = blend(p.near, dark, 0.47)
  const a = w.left + r,
    c = w.right - r
  if (paper) {
    const low = min(foot(a), foot(c))
    line(shade, a, top + 4, c, low, 3)
    line(p.mid, a, top + 4, c, low)
    line(shade, c, top + 5, a, low, 3)
    for (let x = a; x < c; x += 12) d(p.mid, x, top + 9, 1, 4)
  }
  for (const x of [a, c]) {
    const y = foot(x)
    const dir = x === a ? 1 : -1
    const post = timber ? 4 : 3
    for (let i = -post; i <= post; i++)
      d(i === 1 ? p.mid : i === -1 ? shade : dark, x + i, top + 3, 1, foot(x + i) - top - 3)
    if (p.id !== 'deadair') {
      const joint = min(y - 3, top + min(24, size * 0.44))
      line(dark, x, joint, x + dir * r * 1.4, top + 5, 3)
      line(p.near, x, joint, x + dir * r * 1.4, top + 5)
    }
    if (overWater(w, x)) {
      d(dark, x - 4, y + 8, 9, w.site.depth - y)
      d(p.near, x - 2, y + 8, 3, w.site.depth - y)
    }
    if (timber) {
      d(shade, x - 5, y - 13, 11, 7)
      d(p.mid, x - 4, y - 12, 8, 2)
    }
  }
  if (p.id === 'deadair') {
    // A tensioned cross member between the two radio tower legs.
    const end = min(foot(a), foot(c)) - 4
    const sections = max(1, round((end - top) / (c - a)))
    for (let j = 0; j < sections; j++) {
      const y = top + 9 + round(((end - top - 9) * j) / sections)
      const v = top + 9 + round(((end - top - 9) * (j + 1)) / sections)
      line(shade, a, y, c, v, 2)
      line(shade, c, y, a, v, 2)
      d(p.mid, a - 3, y, 7, 2)
      d(p.mid, c - 3, y, 7, 2)
    }
    decking(b, p, w.left, w.right + 1, () => top, false, true)
    return
  }
  if (p.id === 'shore') {
    const depth = round((size - 2 * r) * 0.21)
    // Drying nets are lashed to the underside of the pier.
    for (let x = a; x <= c; x++) {
      const u = (x - a) / (c - a)
      const v = round(4 * depth * u * (1 - u))
      d(shade, x, top + 6 + v)
      if ((x - a) % 7 === 0)
        for (let i = 0; i < v; i += 5) {
          line(shade, x, top + 6 + i, x + 3, top + 9 + i)
          line(shade, x + 3, top + 9 + i, x + 6, top + 6 + i)
        }
    }
  } else if (p.id === 'amber') {
    line(shade, a, top + 12, c, foot(c), 4)
    line(p.mid, a, top + 12, c, foot(c))
    for (const u of [a, c]) d(p.mid, u - 6, top + 6, 12, 4)
  } else if (p.id === 'frames') {
    d(dark, w.left, top + 7, size + 1, 8)
    for (let i = 3; i < size - 6; i += 12) d(p.far, w.left + i, top + 8, 7, 4)
  } else if (p.id === 'unfinished') {
    d(shade, w.left, top + 5, size + 1, 6)
    for (let i = 4; i < size - 2; i += 6) d(p.rim, w.left + i, top + 4, 1, i % 24 === 4 ? 6 : 3)
  }
  for (let x = w.left; x <= w.right; x++) {
    d(dark, x, top, 1, 7)
    d(p.rim, x, top, 1, 2)
    d((x - w.left) % 13 ? edge : dark, x, top + 2, 1, 2)
  }
}

// Near the end of the wharf, gantries hang from the headland.
// Keep the last stretch of the pier and the view to sea unobstructed.
function gantry(b, p, w, ceiling) {
  const { d, line } = b
  const { left, right } = w
  const top = round(w.top)
  const shade = blend(dark, p.near, 0.5)
  const edge = blend(p.mid, p.rim, 0.3)
  const pole = (x) => round(ceiling.surface(x)) + 8
  for (const [x, dir] of [
    [left + 8, 1],
    [right - 8, -1],
  ]) {
    const y = pole(x)
    const brace = x + dir * 15
    line(dark, x, y + 34, brace, pole(brace), 3)
    line(p.near, x, y + 34, brace, pole(brace))
    d(dark, x - 3, y, 7, top - y)
    d(p.mid, x - 2, y, 2, top - y)
    d(shade, x, y, 2, top - y)
    for (const v of [y + 4, top - 13]) {
      d(dark, x - 4, v, 9, 6)
      d(edge, x - 4, v + 1, 6)
      d(p.mid, x - 3, v + 2, 4, 2)
    }
  }
  decking(b, p, left, right + 1, () => top, false, true)
}

function stone(b, p, w, ground) {
  const { d } = b
  const y = round(w.top)
  const band = blend(p.near, dark, 0.5)
  const width = w.right - w.left
  const r = round(width * 0.12)
  for (let x = w.left + r; x <= w.right - r; x++) {
    const h = round(ground.surface(x)) - y
    const u = (x - w.left - r) / (width - 2 * r)
    d(band, x, y, 1, h)
    if (u < 0.38) d(p.near, x, y, 1, h)
    if (u < 0.11) d(p.mid, x, y, 1, h)
    for (let i = 7; i < h; i += 12) d(dark, x, y + i)
    d(dark, x, y + h - 9, 1, 8)
    d(p.near, x, y + h - 8, 1, 5)
    if (overWater(w, x)) {
      d(band, x, y + h + 8, 1, w.site.depth - y - h)
      if (u < 0.08) d(p.near, x, y + h + 8, 1, w.site.depth - y - h)
    }
  }
  d(dark, w.left, y, width + 1, 9)
  d(p.mid, w.left + 1, y + 2, width - 1, 4)
  d(p.near, w.left + 3, y + 7, width - 5, 4)
  d(p.rim, w.left, y, width + 1, 2)
  for (let i = 8; i < width; i += 11) d(band, w.left + i, y + 2, 1, 4)
}

// Stacks of timber freight stand at the loading end of the train.
function luggage(b, p, w, ground) {
  const { d, line } = b
  const x = w.left,
    y = round(w.top)
  const width = w.right - w.left
  const base = round(ground.surface(x + width / 2))
  const shade = blend(p.near, dark, 0.46)
  const count = Math.max(1, round((base - y) / 37))
  for (let u = x; u <= w.right; u++) {
    const h = round(ground.surface(u)) - y
    d(dark, u, y, 1, h)
    if (overWater(w, u)) d(shade, u, y + h + 8, 1, w.site.depth - y - h)
    if (u > x + 2 && u < w.right - 2) d(shade, u, y + 2, 1, h - 2)
    if ((u - x) % 8 === 4) d(p.near, u, y + 3, 1, h - 3)
  }
  for (let i = 0; i < count; i++) {
    const v = round(y + ((base - y) * i) / count)
    const end = round(y + ((base - y) * (i + 1)) / count)
    d(dark, x, v, width + 1, 4)
    d(p.mid, x + 2, v + 2, width - 3, 2)
    line(p.near, x + 3, v + 5, x + width - 6, end - 5, 3)
    line(p.near, x + 3, end - 5, x + width - 6, v + 5, 3)
    d(p.mid, x + 4, v + 7, 2, 2)
    d(p.mid, x + width - 5, v + 7, 2, 2)
  }
  d(p.rim, x, y, width + 1, 2)
}

export function rooftop(b, p, ground, x, width, top) {
  const { d } = b
  const shade = blend(p.near, dark, 0.66)
  const eaves = blend(p.mid, p.near, 0.45)
  const underwater = p.id === 'drowned'
  const interval = underwater ? 24 : 27
  const pitch = width > 80 ? 17 : 14
  const count = Math.max(1, Math.floor((width - 8) / pitch))
  const margin = round((width - count * pitch) / 2)
  const phase = abs(round(x / 23)) % 4
  const floor = (u) => round(ground.surface(u))
  for (let i = 0; i < width; i++) {
    const u = x + i,
      h = floor(u) - top
    d(i < width * 0.73 ? p.near : shade, u, top + 3, 1, h - 3)
    if (i < 2 || i === width - 2) d(p.mid, u, top + 4, 1, h - 4)
    if (overWater(ground, u)) {
      d(shade, u, floor(u) + 8, 1, ground.site.depth - floor(u))
      if (i % 12 < 6) for (let v = floor(u) + 18; v < ground.site.depth; v += 20) d(dark, u, v, 1, 8)
    }
    // Slit windows alternate with blocked storeys. Keep the floor in
    // front legible where the lower street passes through their shadow.
    const column = Math.floor((i - margin) / pitch)
    const dx = abs(((i - margin) % pitch) - Math.floor(pitch / 2))
    for (let y = top + 19, row = 0; y < floor(u) - 15; y += interval, row++) {
      if ((row + phase) % 3 === 1) {
        d(shade, u, y - 6, 1, 4)
        d(eaves, u, y - 3)
      }
      if (column < 0 || column >= count || dx > 4 || (column + row * 3 + phase) % 7 === 0) continue
      const lintel = underwater ? y - 4 + round((dx / 4) ** 2 * 4) : y
      const dim = (row + column + phase) % 4 === 1
      d(dim ? dark : shade, u, lintel, 1, y + 11 - lintel)
      if (i < width * 0.73) d(eaves, u, lintel - 1, 1, 2)
      if (dx === 0) d(p.near, u, lintel + 1, 1, y + 10 - lintel)
      d(shade, u, y + 11, 1, 2)
      if (!dim && row % 2 === 1) d(eaves, u, y + 11)
    }
  }
  d(dark, x - 3, top, width + 6, 9)
  d(p.mid, x - 2, top + 3, width + 4, 2)
  d(p.rim, x - 3, top, width + 6, 2)
  if (underwater)
    for (let k = 0; k < 4; k++) {
      const u = x + 4 + round(b.rnd() * (width - 8))
      trailing(b, u, top + 6, Math.min(12 + b.rnd() * 26, floor(u) - top - 8), shade, eaves)
    }
}

// These cross sections follow the real bank one column at a time. They
// carry both the climbable steps and the solid walls at the bottom.
function spines(b, p, x, y, base, k, width, edge) {
  const { d } = b
  if (k < 7 || k > width - 8) {
    d(k === 4 || k === width - 6 ? edge : p.near, x, y + 5, 1, base - y - 5)
    return
  }
  for (let row = y + 23; row < base - 1; row += 23) {
    const size = 5 + (((row % 4) + 4) % 4)
    const index = Math.floor((k - 7) / size)
    const offset = (k - 7) % size
    const h = 11 + (Math.abs(5 * index + row) % 8)
    const color = (index + row) % 3 ? p.mid : p.far
    if (offset < size - 1) {
      d(color, x, row - h, 1, h)
      d(p.near, x, row - h + 2)
      d(edge, x, row - 4)
      if (offset === 1) d(edge, x, row - h + 5, 1, 2)
    }
    d(p.mid, x, row)
    d(dark, x, row + 1, 1, 3)
  }
}

function pages(b, p, x, y, base, k, width, edge) {
  const { d } = b
  const flip = width - 4 - k
  const fold = Math.min(13, Math.floor(width / 4))
  for (let row = y + 6; row < base; row += 18) {
    const depth = Math.min(17, base - row)
    // Sheets slip a little in alternating directions. The upper right
    // corner is folded back to reveal the darker sheet underneath.
    const shift = round((1 + Math.sin(row)) * 1.5)
    if (k < 3 + shift || flip < 3 - shift) continue
    d(p.mid, x, row, 1, depth)
    if (depth > 4) d(p.near, x, row + 3, 1, depth - 3)
    if ((k === 10 || flip === 10) && depth > 9) d(dark, x, row + 7, 3, 3)
    if (flip < fold) {
      const h = Math.min(depth, fold - flip)
      d(dark, x, row, 1, h)
      d(edge, x, row + h - 1)
      if (h > 3) d(p.mid, x, row + h - 3, 1, 2)
    }
    for (let j = 12; j < depth; j += 3) d(p.mid, x, row + j)
  }
}

function drawing(b, p, x, y, base, k, edge) {
  const { d } = b
  for (let row = y + 6; row < base; row += 16) {
    const h = Math.min(16, base - row)
    if (k % 16 === 6) d(p.mid, x, row, 1, h)
    d(p.mid, x, row)
    if (k % 16 === 6 || k % 16 === 5) d(edge, x, row, 1, 2)
    if (k % 16 < h) d(p.mid, x, row + (k % 16))
  }
  if (k % 5 === 0) d(edge, x, y + 4, 1, k % 20 ? 4 : 9)
}

// The coarse pixels in the west get finer on the descent into the
// little town. Carry the same change of scale down through the masonry.
function mosaic(b, p, x, y, base, k, width, edge, size) {
  const col = Math.floor((k - 3) / size)
  const colors = [p.near, p.mid, edge, p.far]
  for (let row = y + 6; row < base; row += size) {
    const h = Math.min(size, base - row)
    const noise = drift(col * 0.52, Math.floor(row / size) * 0.57, 13)
    const light = 1 - (k - 3) / (width - 6)
    const tone = Math.min(3, Math.floor(noise * light * 4 + 0.36))
    b.d(colors[tone], x, row, 1, h)
    if (tone > 0) b.d(p.near, x, row + h - 1)
  }
}

export function block(b, p, w, ground, cap = true) {
  const { d } = b
  const y = round(w.top)
  const { left, right } = w
  const width = right - left + 1
  const shade = blend(p.near, dark, 0.6)
  const edge = blend(p.mid, p.rim, p.id === 'blank' ? 0.34 : 0.21)
  const size = Math.max(4, 16 - 2 * Math.floor((left - w.site.left - 290) / 142))
  for (let x = left + 3; x <= right - 3; x++) {
    const base = round(ground.surface(x))
    const k = x - left
    d(shade, x, y + 4, 1, base - y - 4)
    if (overWater(w, x)) d(shade, x, base + 8, 1, w.site.depth - base)
    if (p.id === 'seam') spines(b, p, x, y, base, k, width, edge)
    else if (p.id === 'blank' || p.id === 'edge') pages(b, p, x, y, base, k, width, edge)
    else if (p.id === 'unfinished') drawing(b, p, x, y, base, k, edge)
    else mosaic(b, p, x, y, base, k, width, edge, size)
  }
  if (!cap) return
  d(dark, left, y, width, 8)
  d(edge, left + 1, y + 2, width - 2, 4)
  d(p.rim, left, y, width, 2)
}

// In Blank, a sheet folds back on itself. The open sides distinguish
// the paper ledges from the solid stack the player has to jump over.
function fold(b, p, w, ground) {
  const { left, right } = w
  const top = round(w.top)
  const down = round(ground.surface((left + right) / 2))
  const edge = blend(p.mid, p.rim, 0.48)
  const shade = blend(p.near, dark, 0.55)
  const crease = top + round((down - top) * 0.42)
  const a = left + 13
  const z = right - 10
  // End each folded corner on the sloped page underneath.
  const foot = Array.from({ length: z - a - 18 }, (_, i) => {
    const x = z - 13 - i
    return [x, round(ground.surface(x))]
  })
  hull(b, shade, [[a, crease], [z, crease], ...foot])
  hull(b, p.mid, [[a, crease], [z, crease], foot.at(-1)])
  hull(b, p.near, [
    [left, top],
    [right, top],
    [z, crease],
    [a, crease],
  ])
  hull(b, edge, [
    [left, top],
    [right, top],
    [a, crease],
  ])
  b.d(dark, left, top, right - left + 1, 5)
  b.d(p.light, left, top, right - left + 1, 2)
}

// Keep the landing, but carry its weight from above when a passage
// runs beneath it. A stack of crates or trestle legs would seal the way.
function suspendedLoad(b, p, w, ground) {
  const { d, line } = b
  const y = round(w.top)
  const width = w.right - w.left
  const cargo = p.id === 'harbour'
  const bottom = y + (cargo ? 23 : 8)
  for (const x of [w.left + 3, w.right - 4]) {
    const roof = round(ground.support.surface(x)) + 8
    d(dark, x - 1, roof, 3, y - roof)
    d(p.mid, x, roof, 1, y - roof)
  }
  d(dark, w.left, y, width + 1, bottom - y)
  d(p.near, w.left + 2, y + 3, width - 3, bottom - y - 5)
  if (cargo) {
    for (let i = 0; i < 2; i++) {
      const x = w.left + 3 + i * round(width / 2)
      const z = x + round(width / 2) - 6
      line(dark, x, y + 4, z, bottom - 5, 2)
      line(dark, x, bottom - 5, z, y + 4, 2)
    }
  }
  d(p.mid, w.left + 1, y + 2, width - 1, 2)
  d(p.rim, w.left, y, width + 1, 2)
}

export function outcrop(b, p, w, ground) {
  if (
    ground.below &&
    (p.id === 'burrows' || p.id === 'harbour') &&
    ground.site.apertures.some(
      (gate) => gate.outside === ground && gate.at >= w.left && gate.at <= w.right,
    )
  )
    return suspendedLoad(b, p, w, ground)
  if (ground.understreet && p.id === 'burrows') rock(b, p, w, ground)
  else if (p.country === 'forest') branch(b, p, w)
  else if (
    (['root', 'rainwell', 'mines'].includes(p.id) && w.left - ground.site.left > 1920) ||
    (p.id === 'mines' && ground.below)
  )
    rock(b, p, w, ground)
  else if (['moonlit-heights', 'frost', 'glass'].includes(p.id)) rock(b, p, w, ground)
  else if (p.id === 'coast' && ground.bay && w.right > ground.bay.x - 260)
    gantry(b, p, w, ground.support)
  else if (p.id === 'drowned' && ground.below) stone(b, p, w, ground)
  else if (['twilight-ruins', 'silent', 'overflow'].includes(p.id)) stone(b, p, w, ground)
  else if (['sleeper', 'harbour'].includes(p.id)) luggage(b, p, w, ground)
  else if (p.id === 'blank') fold(b, p, w, ground)
  else if (['thumbnail', 'seam', 'edge'].includes(p.id)) block(b, p, w, ground)
  else if (p.id === 'drowned' || p.id === 'undercroft')
    rooftop(b, p, ground, w.left + 3, w.right - w.left - 5, round(w.top))
  else scaffold(b, p, w, ground)
}
