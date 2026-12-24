import { ink, peach, cream, rose } from '../brush.js'
import { underside } from '../regions/lantern-hollow.js'
import { upright, pool } from './builders.js'

const S = Math.sin,
  R = Math.round
const aqua = '#75dad5',
  mint = '#c6fff1',
  teal = '#42778a',
  lilac = '#b791e3'

function ceiling({ floor, left, right, route }, x) {
  const edge = Math.max(0, 50 - Math.min(x - left, right - x))
  const y = floor(x) - R(165 + 13 * S(x * 0.036) + 6 * S(x * 0.11) - edge * 1.6)
  if (route[0].key !== 'sunken-wharf:0') return y
  // The rock under the Mistway presses down on the west end of the wharf.
  return Math.max(y, R(underside(x) + 33 + 6 * S(x * 0.07) + 2 * S(x * 0.19)))
}

function rockface(style) {
  if (style === 'root-hollow') return ['#44293e', '#69374a', rose]
  return [...(style === 'crystal-deep' ? ['#2f2751', '#443667'] : ['#213855', '#2a5069']), '#5982a1']
}

function overhang(b, x) {
  const { d, style } = b
  const [far, ridge, light] = rockface(style)
  const roof = ceiling(b, x)
  d(far, x, roof - 9, 1, 18 + S(x * 0.17) * 5)
  d(ridge, x, roof, 1, 7 + S(x * 0.17) * 4)
  d(light, x, roof + 2, 1, 2)
}

export function cavern(b) {
  const { d, floor, style, left, right, bottom, rnd } = b
  const root = style === 'root-hollow',
    deep = style === 'crystal-deep'
  const [far, ridge] = rockface(style)
  for (let x = left; x <= right; x++) {
    const y = floor(x),
      roof = ceiling(b, x)
    d(ink, x, roof - 16, 1, bottom - roof + 16)
    d('#1b1d3b', x, roof, 1, y - roof + 26)
    const n = R(105 + 14 * S(x * 0.016) + 10 * S(x * 0.09))
    d(far, x, Math.max(roof, y - n), 1, Math.min(y - roof, n))
    const h = R(44 + 27 * S(x * 0.037) + 6 * S(x * 0.22))
    d(ridge, x, y - h, 1, h)
    d('#1c2641', x, y - h * 0.53, 1, h * 0.54)
    overhang(b, x)
    if (root || deep) {
      d(far, x, y + 10, 1, 30 + R(S(x * 0.06) * 12))
      d(ridge, x, y + 10, 1, 10 + R(6 * rnd()))
    }
  }
  for (let x = left + 5; x < right; x += 12 + R(rnd() * 16)) {
    const y = ceiling(b, x),
      h = R(12 + rnd() * 35)
    for (let j = 0; j < h; j++) {
      const w = R((1 - j / h) * 8)
      d(far, x - w, y + j, w * 2 + 1)
      d(ridge, x - w, y + j, w)
    }
  }
}

// Fold the painted ceiling and pool into the cut rock at either end.
// Keep the walking surface and the return steps clear of the rock face.
export function caveEdges(b) {
  const { d, left, right, bottom, top, floor, style } = b
  const seam = style === 'root-hollow' ? '#533044' : style === 'crystal-deep' ? '#46426b' : '#29405b'
  for (const side of [-1, 1]) {
    const edge = side < 0 ? left : right
    const y = floor(edge)
    for (let v = top; v < bottom; v++) {
      const z = Math.abs(v - y)
      const ledge = R(2 * S(v * 0.15) + 2 * S(v * 0.38 + side))
      const w = Math.max(4, Math.min(65, 8 + Math.floor(z / 13) * 3 + ledge))
      const x = edge - side * w
      d(ink, Math.min(x, edge), v, w + 1)
      if (z < 130) {
        d('#1d233c', x + side * 3, v, 4)
        d(seam, x, v, side === 1 ? 3 : 2)
      }
    }
  }
}

function cap({ d, disk }, x, y, h, w, color) {
  d('#5b3748', x - 3, y - h, 7, h)
  d('#cb9071', x - 2, y - h, 3, h)
  disk('#672c46', x, y - h + 2, w + 1, w * 0.59)
  disk('#ffa276', x, y - h + 2, w, w * 0.43)
  disk(color, x, y - h - 1, w, w * 0.52)
  for (let i = -1; i < 2; i++)
    disk(cream, x + w * i * 0.53, y - h - w * (i ? 0.18 : 0.34), w * 0.12, w * 0.08)
}

export function roots(b) {
  const { d, disk, line, live, left, right, floor, rnd } = b
  for (let x = left + 18; x < right - 15; x += 91 + R(74 * rnd())) {
    const roof = ceiling(b, x) + 1
    for (let i = 0; i < 3; i++) {
      const side = (i % 2 ? 1 : -1) * (x % 2 ? -1 : 1)
      const n = i ? 70 + R(46 * rnd()) : floor(x) - roof + 17
      for (let j = 0; j < n; j++) {
        const w = R((1 - j / n) * (i ? 8 : 17)) + 1
        const u = x + R(side * (j * 0.18 + Math.min(1, j / 33) * 14 * S(j * 0.054 + x + i)))
        d('#261c33', u - w, roof + j, 2 * w + 1)
        d('#683446', u - w + 1, roof + j, w)
        d(i ? '#a85850' : '#93504d', u - w + 1, roof + j, 2)
      }
    }
    for (let j = -18; j <= 18; j += 4) {
      const u = x + j,
        y = ceiling(b, u) + R(4 * rnd())
      disk('#542b41', u, y, 7, 6)
      disk('#88434b', u, y + 2, 5, 3)
      if (rnd() > 0.5) d('#e79160', u, y + 5, 2, 2)
    }
    b.hanging(x + 12, ceiling(b, x + 12), 48)
    for (let j = 0; j < 3; j++) {
      const u = x + j * 10
      cap(b, u, floor(u), 11 + R(14 * rnd()), 5 + R(4 * rnd()), j ? '#a85158' : '#d87550')
    }
  }
  // The fine roots remain visible in the cut bank below the moss.
  for (let x = left + 22; x < right - 26; x += 19 + R(87 * rnd())) {
    const y = floor(x) + 10
    const h = R(36 + rnd() * 34)
    line('#763c4c', x, y, x - 13, y + 35, 4)
    line('#763c4c', x - 12, y + 33, x + 2, y + h, 3)
    line(rose, x - 9, y + 26, x + 12, y + 38)
    line('#9e5452', x - 10, y + 34, x - 21, y + h - 4)
  }
  const x = left + 203,
    y = floor(x)
  cap(b, x, y, 46, 23, '#e44848')
  live(x, y - 56, 39, ({ d }, t) => {
    for (let j = 0; j < 7; j++) {
      const v = (j * 7 + t * 8) % 31
      d(peach, x + 14 * S(j * 5 + t), y - 54 - v, 2, 2)
    }
  })
  const u = left + 386,
    v = floor(u)
  for (let i = -36; i < 37; i++) {
    d('#301e35', u + i, v - 24, 1, floor(u + i) - v + 24)
    d(i % 11 ? '#89484a' : '#623249', u + i, v - 22, 1, 9)
    d('#d17955', u + i, v - 21, 1, 2)
  }
  disk('#cd7656', u + 30, v - 13, 8, 11)
  disk('#6d3446', u + 30, v - 13, 5, 8)
  disk('#e09962', u + 30, v - 13, 3, 5)
  live(u, v - 27, 45, (art, t) => {
    for (const i of [-24, -8, 9, 21]) {
      const n = R(18 + 7 * S(i))
      art.disk('#ffb25b28', u + i, v - 24 - n, 14 + S(t + i) * 3)
      cap(art, u + i, v - 24, n, 8, '#ffb24d')
    }
  })
}

export function mirrors(b) {
  const { d, disk, site, live, floor } = b
  const water = pool(b)
  const x = site.x,
    y = floor(x) - 49
  // A split in the roof admits one shaft of light. Turning the glass sends
  // the reflection across the pool below the walkway.
  const roof = ceiling(b, x - 36)
  disk(ink, x - 36, roof, 17, 6)
  disk(aqua, x - 36, roof, 13, 3)
  disk(mint, x - 35, roof, 8, 2)
  for (let j = 0; j < y - roof; j++) {
    const u = x - 36 + (36 * j) / (y - roof)
    d('#88ebe926', u - 10, roof + j, 21)
    d('#c5fff54d', u - 4, roof + j, 5)
  }
  upright(b, x, y, 5, peach, teal)
  disk(ink, x, y, 22, 29)
  disk(peach, x, y, 20, 27)
  disk('#355877', x, y, 17, 24)
  live(x + 28, y + 49, 88, ({ d, line, disk }, t, elapsed) => {
    const turn = Math.min(1, elapsed / 0.72)
    const side = 2 * turn - 1
    disk(turn > 0.5 ? aqua : teal, x, y, 15, 22)
    for (let j = -1; j <= 1; j++)
      line(mint, x - 9, y + side * 11 + j * 4, x + 9, y - side * 11 + j * 4, 2)
    if (!turn) return
    const hit = x + R(59 * turn)
    for (let v = y; v <= water; v++) {
      const u = x + ((hit - x) * (v - y)) / (water - y)
      const deck = floor(R(u))
      if (v >= deck && v < deck + 15) continue
      d('#88ebe936', u - 7, v, 15)
      d('#adf8f49c', u - 2, v, 4)
    }
    disk('#95fef62b', hit, water + 6, 32, 13)
    for (let j = 0; j < 8; j++) {
      const r = R(3 + 12 * S(((j + 1) * Math.PI) / 9))
      d(j % 3 ? mint : aqua, hit - r + 4 * S(t * 2 + j), water + j * 2, 2 * r)
    }
  })
}

function prism({ d }, x, y, h, w, side, color) {
  const n = Math.abs(h)
  for (let j = 0; j < n; j++) {
    const r = R(w * Math.min(1, (j * 3) / n))
    const u = R(x + side * (n - j) * 0.26)
    const v = h > 0 ? y - n + j : y + n - j
    d('#1f254a', u - r - 1, v, 2 * r + 3)
    d('#395189', u - r, v, 2 * r + 1)
    d(color, u - r, v, r + 1)
    d(mint, u - r, v)
    if (n > 44 && j < n * 0.37) {
      const edge = R(r * (1 - j / (n * 0.37)))
      d('#768cc4', u, v, edge)
      d('#a596dd', u - edge, v, edge)
    }
    if (j > n * 0.5 && j < n * 0.55) d('#586baa', u - r + 1, v, r)
  }
}

export function crystals(b) {
  const { left, right, floor, live, rnd } = b
  for (let x = left + 45; x < right - 32; x += 65 + R(122 * rnd())) {
    const y = floor(x)
    const cluster = rnd()
    for (const side of cluster < 0.35 ? [-1] : cluster < 0.7 ? [0, 1] : [-1, 0, 1]) {
      const u = x + side * 12
      prism(
        b,
        u,
        floor(u) + 11,
        side ? 37 + R(41 * rnd()) : 59 + R(63 * rnd()),
        7 + R(rnd() * 7),
        side,
        side ? '#635896' : '#4768a0',
      )
    }
    for (let j = 0; j < 5; j++) {
      const a = x + R(rnd() * 45) - 23
      prism(b, a, floor(a) + 4, 10 + R(rnd() * 21), 4, (j % 3) - 1, j % 2 ? lilac : aqua)
    }
    if (rnd() < 0.45) continue
    const h = R(14 + 42 * rnd())
    prism(b, x, ceiling(b, x) - 9, -h, 9, 1, lilac)
    // The roof closes over the root of the crystal.
    for (let u = x - 10; u < x + R(h * 0.26) + 12; u++) {
      const roof = ceiling(b, u)
      b.d(ink, u, roof - 40, 1, 31)
      overhang(b, u)
    }
    const tip = ceiling(b, x) - 10 + h
    live(x, tip, 32, ({ d }, t) => {
      const r = R(3 * S(t * 2 + x))
      if (r > 0) {
        const u = x + R(h * 0.26)
        d(cream, u - r, tip, r * 2 + 1)
        d(mint, u, tip - r, 1, r * 2 + 1)
      }
    })
    prism(b, x - 5, y + 8, -R(23 + 33 * rnd()), 8, 0, lilac)
    if (cluster > 0.4) prism(b, x + 7, y + 9, -37, 7, 1, aqua)
  }
}
