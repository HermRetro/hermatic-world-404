import { flash } from '../signal.js'

const S = Math.sin
const C = Math.cos
const R = Math.round

// These events belong to the distant shoreline. They move behind the
// silhouette of every tree, cliff, building and working part of a puzzle.
// The visits on opposite sides of the ring remember one another.
function gulls({ d, line }, x, y, t, night, count = 3) {
  const wing = night ? '#9ba9c5' : '#4e4059'
  for (let i = 0; i < count; i++) {
    const a = x - i * 15,
      h = y + 8 * S(t * 0.84 + i) + i * 2
    const flap = R(Math.min(2, S(t * 5 + i * 0.5) * 5))
    for (const dir of [-1, 1]) {
      line(wing, a, h, a + dir * 3, h - 2)
      line(wing, a + dir * 3, h - 2, a + dir * 6, h - 2 + flap)
    }
    d(wing, a - 1, h, 3)
  }
}

function sea(b, { t, night, partner, lights }) {
  const { d, disk, line } = b
  // A pair of porpoises rise one after the other just beyond the wreck.
  // The young one surfaces closer as the pots are emptied.
  const count = lights.filter(Boolean).length
  for (let i = 0; i < 2; i++) {
    const age = (t * 0.12 + 0.28 - i * 0.045) % 1
    const p = age * 3.3
    if (p >= 1) continue
    const y = 198 + i * (4 + count * 2),
      h = i ? 13 : 21
    const x = R(225 + 132 * p - i * 23)
    const shade = night ? '#1f2b47' : '#423755'
    for (let j = -15; j < 15; j++) {
      const u = x + j
      const v = R(y + 4 - h * S(Math.PI * p) - 0.43 * j * C(Math.PI * p) + (j * j) / 43)
      const r = R((i ? 2 : 3) * Math.max(0, 1 - ((j - 3) / 14) ** 2))
      if (v - r >= y) continue
      d(shade, u, v - r, 1, Math.min(r * 2 + 1, y - v + r))
      if (v + r < y && j > -9 && j < 9) d('#e7b39d', u, v + r)
      if (j > -6 && j < 1) line(shade, u, v - r, u - 2, v - r - (1 - j * 0.62))
      if (j === 9) d('#bba9bc', u, v - 1)
      if (j === -14) line(shade, u, v, u - 4, Math.min(y, v + 3))
    }
    const w = 10 + R(7 * (1 - S(Math.PI * p)))
    d('#b2e4ed83', x - w, y, w + 3)
    d('#b2e4ed63', x - w - 7, y + 2, 8)
    for (let j = 0; j < 6; j++) d('#b2e4ed73', x - w + j * 5, y + 3 + S(j + 3 * p) * 2, 3)
  }
  gulls(b, ((t * 15 + 402) % 990) - 34, 99, t, night, partner ? 5 : 3)
  if (!partner) return
  // The valley train moves along the headland beyond the stacks.
  const x = R(253 + S(t * 0.12) * 116)
  const bridge = night ? '#232942' : '#583b56'
  d(bridge, 121, 171, 300, 3)
  for (let j = 0; j <= 12; j++) d(bridge, 121 + j * 24, 173, 4, 6)
  for (let i = 0; i < 3; i++) {
    d('#362b46', x + i * 17, 166, 16, 5)
    for (let j = 0; j < 4; j++) d('#e5a476', x + i * 17 + 2 + j * 3, 167, 2, 2)
  }
  for (let j = 0; j < 6; j++) disk('#fcc7a33e', x - j * 4, 164 - j * 2, 1 + j * 0.54)
}

function ridge(b, { t, night, partner }) {
  const { d, disk, line } = b
  // A distant crossing above the ravine. Light comes from its actual
  // lantern and answers on the second half of the bay's signal.
  const x = 476,
    base = 136
  const wall = night ? '#32365d' : '#794a67'
  const rim = night ? '#827698' : '#da8f78'
  for (let i = 0; i < 26; i++) d(wall, x - 4 - i * 0.09, base - 25 + i, 9 + i * 0.19)
  d(rim, x - 3, base - 21, 2, 19)
  for (let i = 0; i < 3; i++) d(rim, x - 4, base - 18 + i * 7, 9, 2)
  d(wall, x - 6, base - 29, 13, 3)
  disk(wall, x, base - 30, 4, 4)
  d(wall, x, base - 37, 1, 8)
  d(wall, x - 6, base - 25, 13, 8)
  d(partner ? '#ffc788' : '#a17b81', x - 4, base - 25, 9, 5)
  if (partner && flash(t, true)) {
    disk('#ffdf8d38', x, base - 23, 10)
    d('#fff2d3', x - 2, base - 24, 5, 3)
    line('#ffda8359', x, base - 23, x - 42, base - 21)
  }
  gulls(b, ((t * 11 + 298) % 1000) - 26, 88, t, night)
}

// Once there is a link, the same mail sail that leaves the fish market
// can be seen riding the upper current behind the islands.
function sail(b, { t, night, partner, id }) {
  const { d, line, disk } = b
  const cloud = id === 'cloud'
  const x = R((t * 8 + 418) % 1030) - 30
  const y = (cloud ? 139 : 94) + R(8 * S(0.53 * t))
  const shadow = night ? '#5a577e' : '#874956'
  if (!partner) {
    if (!cloud) gulls(b, x, y + 15, t, night, 4)
    return
  }
  for (const side of [-1, 1]) {
    line(shadow, x + side * 15, y, x + side * 4, y + 12)
    line(shadow, x + side * 5, y + 1, x + side * 3, y + 12)
  }
  disk(shadow, x, y, 21, 8)
  disk(night ? '#a58287' : '#cc7867', x - 1, y - 1, 19, 6)
  d('#ffd796', x - 16, y - 4, 31)
  for (let j = -2; j <= 2; j++) d(shadow, x + j * 6, y - 7 + Math.abs(j), 1, 14 - 2 * Math.abs(j))
  d(shadow, x - 6, y + 11, 13, 4)
  d('#f5c87f', x - 3, y + 12, 2, 2)
  d('#f5c87f', x + 1, y + 12, 2, 2)
  d(shadow, x - 20, y - 4, 2, 7)
  d(shadow, x - 25, y - 4, 6, 2)
}

function watch({ d, disk }, { t, lights, partner }) {
  // A window for each clock. They are luminous and occupied only at
  // noon. When the cabin has a fire, its moths find the windows too.
  for (let i = 0; i < 3; i++) {
    if (!lights[i]) continue
    const x = 476 + (i - 1) * 11
    const y = 104
    d('#e2a36c96', x - 1, y, 3, 13)
    d('#f8c884', x - 1, y, 1, 10)
    d('#ffedc6', x - 1, y, 2, 3)
    disk('#f0916442', x, y + 4, 6)
    if (!partner) continue
    for (let j = 0; j < 3; j++) {
      const a = t * 1.8 + i * 3 + j
      const u = x + C(a) * 11,
        v = y - 1 + S(a) * 8
      d('#f5b974', u, v, 2)
      d('#e4c59c', u + 1, v - 1 + S(t * 12))
    }
  }
}

function mirage({ d, disk, line }, { t, night, partner }) {
  if (!partner) return
  // The silhouette on the table rock turns with the mill in the valley.
  const c = night ? '#45466a' : '#94525e',
    edge = night ? '#9983a4' : '#e39770'
  const x = 308,
    y = 87
  for (let i = 0; i < 21; i++) d(c, x - 4 - i * 0.18, y - 2 + i, 9 + i * 0.36)
  d(edge, x - 3, y + 4, 2, 15)
  d('#ffd993', x + 1, y + 11, 2, 3)
  for (let j = 0; j < 4; j++) {
    const a = t * 0.38 + (j * Math.PI) / 2
    line(c, x, y, x + C(a) * 18, y + S(a) * 18)
    line(c, x + C(a) * 8 - 1, y + S(a) * 8 - 1, x + C(a) * 15 - 1, y + S(a) * 15 - 1, 3)
    line(edge, x + C(a) * 9, y + S(a) * 9, x + C(a) * 15, y + S(a) * 15)
  }
  disk(c, x, y, 3)
  disk('#ffdb91', x, y, 1)
}

function prism({ d, line, disk }, { t, night, partner }) {
  if (!partner) return
  // Fine fans of light, reflected by the lenses above the eastern fields.
  const x = 375,
    y = 128
  const c = night ? '#45466a' : '#754663'
  line(c, x - 1, y - 1, x - 7, y + 48, 4)
  line(c, x, y, x + 6, y + 46, 4)
  disk(c, x, y, 6)
  disk('#ce9873', x, y, 4)
  for (let i = 0; i < 3; i++) {
    const v = y - 34 + i * 5 + S(0.9 * t) * 17
    const u = x - 43 - 22 * C(0.8 * t)
    line(['#ada8d5a1', '#efe3a5ad', '#f7b19a94'][i], x, y, u, v)
  }
  d('#fad58c', x - 2, y - 1, 4, 3)
}

function underLake({ d, disk }, { t, partner, lights }) {
  // The roots cast their light across a different plane of water.
  // A little procession of cave rays traces the quiet side of the lake.
  const count = lights.filter(Boolean).length
  for (let j = 0; j < 2 + count; j++) {
    const x = ((t * 17 + 401 - j * 29 + 1300) % 1200) - 74,
      y = 159 + S(t + j * 3) * 9 - j * 4
    const wing = 4 + 4 * (1 + S(3 * t + j))
    const c = partner ? '#62dfc5' : '#53a5ad'
    for (let u = -10; u <= 9; u++) {
      const h = R((1 - Math.abs(u) / 11) * wing)
      d('#143e5b', x + u, y - h * 0.6, 1, h + 2)
      d(c, x + u, y - h * 0.6, 1, 1)
      if (u > 3) d('#265975', x + u, y, 1, h / 2)
    }
    for (let i = 0; i < 17; i++) d('#337492', x - 6 - i, y + S(t * 4 - i * 0.3) * 2)
    d('#aae6d7', x + 6, y - 1, 1, 1)
    disk('#6cfff22b', x, 202 + j * 3, 9, 1)
  }
}

function brook({ d, line, disk }, { t, partner, lights }) {
  // Deer pass on the far bank, reappearing in the gaps between trunks.
  const near = lights.every(Boolean)
  const night = partner ? '#83475c' : '#37213e'
  for (let i = 0; i < (near ? 2 : 1); i++) {
    const x = ((t * 8 + 461 - i * 38) % 1090) - 48
    const bank = (u) => R(203 + S(u / 73 + 3) * 11 + S(u / 31) * 6)
    const y = bank(x) - 6 + i * 2
    const r = i ? 6 : 9
    for (const rear of [-1, 1]) {
      for (const s of [-1, 1]) {
        const u = x + rear * (r - 2)
        const stride = S(t * 3.8 + rear) * 3 * s
        const foot = bank(u + stride) - 2
        line(night, u, y - 9, u + stride, foot, 2)
        d('#4c2e47', u + stride - 1, foot, 3)
      }
    }
    disk(night, x, y - 10, r, i ? 3 : 4)
    line(night, x + r - 3, y - 11, x + r + 1, y - 19, 4)
    disk(night, x + r + 5, y - 17, 5, 3)
    d(night, x + r + 3, y - 21, 2, 4)
    d(partner ? '#fac085' : '#a37474', x + r + 6, y - 18)
    if (!i)
      for (const s of [-1, 1]) {
        line(night, x + r + 3, y - 19, x + r + s * 6, y - 26, 2)
        line(night, x + r + s * 4, y - 24, x + r + s * 3, y - 28)
      }
  }
}

function starfall({ d, line }, { t, partner }) {
  // The green tail comes from the light of the country under the lake.
  if (!partner) return
  for (let j = 0; j < 4; j++) {
    const p = (t * 0.088 + j * 0.065 + 0.14) % 1
    if (p > 0.38) continue
    const x = 500 - p * 290 + j * 19,
      y = 36 + p * 271 - j * 3
    line('#7de3dd52', x, y, x + 19, y - 17)
    line('#abffec96', x, y, x + 7, y - 6)
    d('#95e4d9', x, y, 2, 2)
  }
}

// This layer shares the quarter-speed camera of the cached panorama.
const sights = {
  coast: sea,
  rail: ridge,
  shore: sail,
  cloud: sail,
  root: underLake,
  basin: starfall,
  amber: prism,
  glass: mirage,
  ember: brook,
  silent: watch,
}
export function horizon(b, f) {
  const draw = sights[f.id]
  if (!draw) return
  b.ctx.save()
  b.ctx.translate(-Math.round(f.ox / 4), 0)
  draw(b, f)
  b.ctx.restore()
}
