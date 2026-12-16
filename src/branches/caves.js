import { ink, peach, cream, rose } from '../brush.js'
import { upright, beam } from './builders.js'

const S = Math.sin,
  R = Math.round
const aqua = '#75dad5',
  mint = '#c6fff1',
  teal = '#42778a',
  lilac = '#b791e3'

function ceiling({ floor, left, right }, x) {
  const edge = Math.max(0, 50 - Math.min(x - left, right - x))
  return floor(x) - R(165 + 13 * S(x * 0.036) + 6 * S(x * 0.11) - edge * 1.6)
}

export function cavern(b) {
  const { d, floor, style, left, right, bottom, rnd } = b
  const root = style === 'root-hollow',
    deep = style === 'crystal-deep'
  const far = root ? '#44293e' : deep ? '#2f2751' : '#213855'
  const ridge = root ? '#69374a' : deep ? '#443667' : '#2a5069'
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
    d(far, x, roof - 9, 1, 18 + S(x * 0.17) * 5)
    d(ridge, x, roof, 1, 7 + S(x * 0.17) * 4)
    d(root ? rose : '#5982a1', x, roof + 2, 1, 2)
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
  const { d, disk, line, live, site, left, right, floor, rnd } = b
  for (let x = left + 18; x < right - 15; x += 72 + R(28 * rnd())) {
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
  for (let x = left + 22; x < right - 26; x += 43) {
    const y = floor(x) + 10
    const h = R(36 + rnd() * 34)
    line('#763c4c', x, y, x - 13, y + 35, 4)
    line('#763c4c', x - 12, y + 33, x + 2, y + h, 3)
    line(rose, x - 9, y + 26, x + 12, y + 38)
    line('#9e5452', x - 10, y + 34, x - 21, y + h - 4)
  }
  const x = site('path-spores'),
    y = floor(x)
  cap(b, x, y, 46, 23, '#e44848')
  live(x, y - 56, 39, ({ d, disk }, t, done) => {
    if (done.has('path-spores')) {
      disk('#994055', x, y - 46, 19, 10)
      return
    }
    for (let j = 0; j < 7; j++) {
      const v = (j * 7 + t * 8) % 31
      d(peach, x + 14 * S(j * 5 + t), y - 54 - v, 2, 2)
    }
  })
  const u = site('path-log'),
    v = floor(u)
  for (let i = -36; i < 37; i++) {
    d('#301e35', u + i, v - 24, 1, floor(u + i) - v + 24)
    d(i % 11 ? '#89484a' : '#623249', u + i, v - 22, 1, 9)
    d('#d17955', u + i, v - 21, 1, 2)
  }
  disk('#cd7656', u + 30, v - 13, 8, 11)
  disk('#6d3446', u + 30, v - 13, 5, 8)
  disk('#e09962', u + 30, v - 13, 3, 5)
  live(u, v - 27, 45, (art, t, done) => {
    if (!done.has('path-log')) return
    for (const i of [-24, -8, 9, 21]) {
      const n = R(18 + 7 * S(i))
      art.disk('#ffb25b28', u + i, v - 24 - n, 14 + S(t + i) * 3)
      cap(art, u + i, v - 24, n, 8, '#ffb24d')
    }
  })
}

function pool(b) {
  const { d, floor, left, right, rnd, live } = b
  for (let x = left; x <= right; x++) {
    const y = floor(x)
    d('#203e60', x, y - 22, 1, 95)
    d('#326684', x, y - 22, 1, 8)
    d('#6ea8b9', x, y - 22)
    d('#182d50', x, y + 50 + 9 * S(x * 0.03), 1, 26)
    if (rnd() < 0.28) d('#4a7794', x, y + 16 + rnd() * 43, 3 + rnd() * 13)
  }
  for (let x = left + 26; x < right - 19; x += 55) {
    const y = floor(x)
    for (let i = -7; i <= 7; i++) {
      d(ink, x + i, floor(x + i), 1, 82)
      d('#344267', x + i, y + 14, 1, 39 + R(3 * S(i)))
      if (i < -5) d(teal, x + i, y + 15, 1, 34)
    }
    live(x, y + 30, 45, ({ d }, t) => {
      for (let j = 0; j < 4; j++)
        d(j % 2 ? teal : '#98e7de', x - 10 + 9 * S(t + j + x), y + 19 + j * 9, 9 + 6 * S(x - j + t))
    })
  }
}

export function mirrors(b) {
  const { d, disk, left, site, live, floor } = b
  pool(b)
  // Successive phases of the moon appear above their rippled reflections.
  for (const [offset, phase] of [
    [91, 4],
    [258, 10],
    [374, 23],
    [537, 42],
    [700, -21],
    [827, -8],
  ]) {
    const x = left + offset
    const y = floor(x) - 39
    for (let i = -40; i <= 40; i++) {
      const h = R(48 + 46 * Math.sqrt(1 - (i / 40) ** 2))
      d(ink, x + i, y - h, 1, h + 17)
      d('#365276', x + i, y - h + 4, 1, h + 12)
      d('#4f83a1', x + i, y - h + 4, 1, 4)
      if (i % 14 === 0) d('#243354', x + i, y - h + 3, 2, h + 14)
    }
    disk('#96d5da', x, y - 46, 21)
    if (phase !== 42) disk('#365276', x + phase, y - 50, 20)
    for (let j = 0; j < 8; j++) {
      const u = x + Math.sign(S(j * 7)) * R(24 + 7 * S(j * 5))
      d('#93bcc7', u, y - 67 + j * 7, 2)
    }
    live(x, y + 28, 38, ({ d }, t) => {
      for (let j = 0; j < 6; j++)
        d('#7eb8ce', x - 15 + 6 * S(j + t * 1.5 + x), y + 20 + j * 3, 29 - j * 3)
    })
    for (const i of [-39, 39]) upright(b, x + i, y - 57, 5, teal, '#283959')
  }
  const x = site('path-mirror'),
    y = floor(x) - 49
  upright(b, x, y, 5, peach, teal)
  disk(ink, x, y, 22, 29)
  disk(peach, x, y, 20, 27)
  disk('#355877', x, y, 17, 24)
  live(x, y, 30, ({ line, disk }, t, done) => {
    const side = done.has('path-mirror') ? 1 : -1
    disk(side === 1 ? aqua : teal, x, y, 15, 22)
    for (let j = -1; j <= 1; j++)
      line(mint, x - 9, y + side * 11 + j * 4, x + 9, y - side * 11 + j * 4, 2)
  })
  const u = site('path-moon'),
    v = floor(u) - 32
  upright(b, u, v, 7, aqua, teal)
  disk(ink, u, v, 26, 9)
  disk(teal, u, v - 1, 24, 7)
  beam(b, u - 25, v - 6, 51, aqua)
  live(u, v - 18, 34, ({ disk, d }, t, done) => {
    if (done.has('path-mirror')) d(mint, u - 19, v - 7, 38, 2)
    if (done.has('path-moon')) {
      disk('#95fef62b', u, v - 20, 22 + S(t) * 2)
      disk(mint, u, v - 19, 13)
      disk(cream, u - 3, v - 21, 8)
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
  const { left, right, floor, d, site, live, rnd } = b
  for (let x = left + 45; x < right - 32; x += 63 + R(53 * rnd())) {
    const y = floor(x)
    for (const side of [-1, 0, 1]) {
      const u = x + side * 12
      prism(
        b,
        u,
        floor(u) + 11,
        side ? 53 + R(31 * rnd()) : 89 + R(34 * rnd()),
        12,
        side,
        side ? '#635896' : '#4768a0',
      )
    }
    for (let j = 0; j < 5; j++) {
      const a = x + R(rnd() * 45) - 23
      prism(b, a, floor(a) + 4, 10 + R(rnd() * 21), 4, (j % 3) - 1, j % 2 ? lilac : aqua)
    }
    const h = R(14 + 42 * rnd())
    prism(b, x, ceiling(b, x) - 9, -h, 9, 1, lilac)
    const tip = ceiling(b, x) - 10 + h
    live(x, tip, 32, ({ d }, t) => {
      const r = R(3 * S(t * 2 + x))
      if (r > 0) {
        const u = x + R(h * 0.26)
        d(cream, u - r, tip, r * 2 + 1)
        d(mint, u, tip - r, 1, r * 2 + 1)
      }
    })
    prism(b, x - 17, y + 11, -28, 6, -1, teal)
    prism(b, x - 5, y + 8, -53, 8, 0, lilac)
    prism(b, x + 7, y + 9, -37, 7, 1, aqua)
  }
  const x = site('path-fork'),
    y = floor(x) - 24
  upright(b, x, y, 4, mint, teal)
  beam(b, x - 15, y - 3, 31, aqua)
  for (const s of [-1, 1]) {
    d(ink, x + s * 11 - 4, y - 36, 9, 34)
    d(aqua, x + s * 11 - 3, y - 35, 6, 32)
    d(mint, x + s * 11 - 2, y - 34, 2, 31)
  }
  live(x, y - 28, 32, ({ disk, d }, t, done) => {
    if (!done.has('path-fork')) return
    for (const side of [-1, 1]) {
      disk(cream, x + side * 11, y - 35, 4)
      d(mint, x + side * (17 + 4 * S(7 * t)), y - 33, 1, 18)
    }
  })
  const u = site('path-organ'),
    v = floor(u)
  upright(b, u, v - 27, 35, lilac, '#4d385b')
  for (let j = -3; j <= 3; j++) {
    const a = u + j * 10
    prism(b, a, v - 23, 61 - Math.abs(j) * 11, 4, 0, j % 2 ? aqua : lilac)
    d(cream, a - 4, v - 19, 8, 12)
    if (j % 3) d(ink, a - 6, v - 19, 4, 8)
  }
  live(u, v - 45, 53, ({ d, disk }, t, done) => {
    if (!done.has('path-organ')) return
    for (let j = -3; j <= 3; j++) {
      const a = u + j * 10
      const h = 56 - Math.abs(j) * 11
      if (S(t * 3 + j) > 0) {
        d(mint, a - 1, v - 23 - h, 3, h)
        disk(cream, a, v - 24 - h, 3)
      }
    }
  })
}
