import { drift, speck } from '../../lands/kit/paint/raster.js'
import { hull, trailing } from '../../lands/kit/behind/marks.js'
import { cabin, rotor, smoke, waterfall } from './craft.js'
import { blend } from './palettes.js'
import { halo } from './light.js'

const { round, sin, cos, abs, max, min, PI } = Math

// A whole crossing has one coordinate frame. Keep the distance between
// islands in world pixels, even when a window is very wide or very tall.
function island(b, p, x, y, width, h, seed, trees) {
  const { d, pine } = b
  const edge = blend(p.mid, p.haze, 0.38)
  for (let i = -width; i <= width; i++) {
    const r = 1 - (i / width) ** 2
    const top = round(h * r * (0.77 + 0.49 * drift(i * 0.041, seed, 2)))
    if (trees && i % 9 === 0 && abs(i) > 22) {
      const size = 4 + r * (16 + speck(i, seed) * 41)
      pine(x + i, y - top + 5, size, p.mid, edge)
    }
    d(p.mid, x + i, y - top, 1, top + 1)
    d(p.near, x + i, y - top * 0.63, 1, top * 0.63 + 2)
    if (i % 17 === 0) d(edge, x + i, y - top + 2, 7)
  }
}

function lighthouse(b, p, x, y, t) {
  const { d, line } = b
  const base = y - 13
  const lens = base - 76
  const sweep = sin(t * 0.43 + 0.2)
  const warm = blend(p.light, '#ffcc76', 0.64)
  const chalk = blend(p.rim, p.far, 0.49)
  hull(b, warm + '2e', [
    [x, lens - 2],
    [x + 247 * sweep, lens - 23],
    [x + 247 * sweep, lens + 37],
    [x, lens + 2],
  ])
  island(b, p, x, y, 85, 18, 9, false)
  for (let i = 0; i < 74; i++) {
    const v = lens + 6 + i
    const w = 8 + (i >> 4)
    d(p.near, x - w, v, w * 2 + 1)
    d(p.mid, x - w + 2, v, w + 3)
    if (i % 36 < 18) d(chalk, x - w + 2, v, w)
    if (i % 23 < 6) d(p.near, x - 3, v, 3)
  }
  d(p.near, x - 14, lens + 4, 29, 6)
  d(p.rim, x - 14, lens + 4, 29)
  for (const side of [-1, 1]) line(p.near, x + side * 12, lens + 7, x + side * 7, lens + 15, 2)
  d(p.mid, x - 9, lens - 7, 19, 11)
  d(warm, x - 6, lens - 5, 13, 9)
  d(p.light, x - 2, lens - 5, 5, 9)
  hull(b, p.near, [
    [x - 13, lens - 6],
    [x, lens - 17],
    [x + 14, lens - 6],
  ])
  d(p.near, x, lens - 26, 2, 11)
  halo(b.ctx, x, lens, 24 + round(12 * (1 - sweep * sweep)), warm)
}

export function headlands(b, p, W, y, u, t, left = 0, right = W) {
  const { d } = b
  // The outer shore is one eroded ridge. A second, lower bank has
  // fingers of pine, with occasional clear water all the way to the sun.
  const origin = round(W / 2 - u * 496)
  const ridge = blend(p.mid, p.far, 0.68)
  const shore = blend(p.mid, p.far, 0.21)
  // Even the tallest pine is below the picture on the high road.
  const start = Math.max(0, left - 6) - origin
  const end = y - 48 < b.ctx.canvas.height ? Math.min(W, right + 6) - origin : start
  for (let i = start; i < end; i++) {
    const rock = drift(i * 0.007, 21, 745)
    const shoulder = drift(i * 0.022, 11, 748)
    const v = round(y - 3 - 19 * rock - 12 * shoulder - 6 * drift(i * 0.09, 2, 43))
    d(ridge, origin + i, v, 1, y - v + 1)
    const trees = 0.5 + 0.35 * sin(i * 0.014) + 0.22 * sin(i * 0.007 + 5)
    const height = round(15 * trees + 9 * drift(i * 0.038, 8, 14)) - 5
    if (height < 0) continue
    const top = y - height
    d(shore, origin + i, top, 1, height + 1)
    if (i % 4 || trees < 0.4) continue
    const h = round((8 + 15 * speck(i, 23)) * trees)
    for (let j = 0; j < h; j++) {
      const reach = round(j * 0.17 * (0.7 + (j % 6) / 13))
      d(shore, origin + i - reach, top - h + j + 2, 1 + 2 * reach)
    }
  }
  const x = round(W / 2 + (1 - u) * 1120 - 152)
  if (x >= -127 && x <= W + 127) {
    island(b, p, x, y, 116, 19, 18, true)
    const house = { ...p, mid: blend(p.near, p.mid, 0.51), light: '#ffcb72' }
    cabin(b, house, x, y - 12, 38, 24)
    smoke(b, p, x - 11, y - 46, t)
  }
  const beacon = round(W / 2 - 1330 * u - 155)
  if (beacon >= -280 && beacon <= W + 280) lighthouse(b, p, beacon, y, t)
}

function mill(b, p, x, level, t) {
  const { d, line } = b
  const y = level - 46
  const steel = blend(p.mid, p.rim, 0.27)
  d(p.near, x - 83, y - 78, 34, 139)
  d(p.mid, x - 72, y - 77, 19, 134)
  d(steel, x - 78, y - 66, 2, 124)
  for (let i = 0; i < 5; i++) d(p.near, x - 85, y - 71 + i * 24, 38, 4)
  d(p.near, x - 88, y - 74, 65, 9)
  d(steel, x - 88, y - 75, 65, 2)
  waterfall(b, p, x - 41, y - 65, level, 15, t)
  line(p.near, x - 29, level, x, y, 7)
  line(p.near, x + 22, level, x, y, 7)
  line(steel, x, y, x + 22, level, 2)
  rotor(b, p, x, y, 48, -t * 0.26, 15, true)
  for (let i = 0; i < 15; i++) {
    const a = -t * 0.26 + (i * PI * 2) / 15
    const dx = x + cos(a) * 48
    const dy = y + sin(a) * 48
    d(steel, dx - 4, dy - 1, 9, 4)
    if (sin(a) > 0.4 && cos(a) > 0) d(p.light + '82', dx, dy + ((i * 7 + t * 21) % 36), 1, 4)
  }
}

function canopy(b, p, x, top, level, t) {
  const { d, disk } = b
  const moss = blend('#49a977', p.mid, 0.57)
  for (let i = 0; i < 18; i++) {
    const a = x + 6 * i
    const v = top + 7 * sin(i * 0.34)
    disk(p.near, a, v, 11, 13)
    disk(moss, a, v + 3, 9, 7)
    const length = min(level - v - 34, 12 + speck(i, 87) * 54)
    if (length < 1) continue
    trailing(b, a, v + 6, length, p.mid, moss)
    if (i % 4) continue
    const age = (t * 0.27 + i * 0.43) % 1
    const tip = v + length + 7
    d(p.light + 'a5', a, tip + (level - tip) * age ** 2, 1, 1 + age * 3)
  }
}

// The broken feeder pipe still drives a paddle wheel. The larger fall
// in the middle of the chamber feeds the moss on the overflow side.
export function spillway(b, p, W, level, u, t) {
  const { d, line } = b
  const far = blend(p.far, p.sky, 0.44)
  const ceiling = round(level * 0.3)
  const distant = round(W / 2 - 451 * u)
  for (let j = -10; j <= 15; j++) {
    const x = distant + 103 * j
    if (x < -110 || x > W) continue
    const h = round(level * (0.42 + speck(j, 14) * 0.25))
    d(far, x, 0, 15, level)
    d(p.mid, x + 11, 0, 4, level)
    const edge = blend(far, p.rim, 0.18)
    for (let i = 14; i < 103; i++) {
      const v = 1 - ((i - 58) / 45) ** 2
      const arch = round(h - Math.sqrt(max(0, v)) * 37)
      d(far, x + i, 0, 1, arch)
      d(p.mid, x + i, arch - 7, 1, 7)
      if (i % 9) d(edge, x + i, arch - 6, 1, 5)
    }
    for (let v = 11; v < level; v += 21) d(p.mid, x, v, 15)
    d(p.mid, x - 3, h - 1, 22, 7)
    d(edge, x - 2, h, 19, 2)
    if (j % 3 === 0) waterfall(b, p, x + 14, h - 6, level, 4, t)
  }
  const main = round(W / 2 + (0.5 - u) * 1193)
  if (main > -205 && main < W + 205) {
    const lip = ceiling - 12
    d(p.mid, main - 101, 0, 204, lip)
    d(p.near, main - 104, lip - 6, 208, 12)
    for (let i = -4; i <= 4; i++) {
      const a = main + i * 19
      d(p.near, a - 8, lip - 27, 16, 22)
      d(p.far, a - 6, lip - 25, 12, 17)
      d(p.mid, a - 5, lip - 25, 10, 14)
      d(p.rim, a - 6, lip - 4, 12)
      d(p.far, a - 6, lip + 3, 12, 2)
    }
    for (const side of [-1, 1]) {
      const x = main + 101 * side
      d(p.near, x - 7, 0, 15, lip + 17)
      d(p.mid, x - 3, 0, 5, lip + 14)
      d(p.near, x - 10, lip - 4, 21, 9)
      d(p.far, x - 7, lip - 2, 15, 2)
      d(p.light, x - 2, lip + 9, 4, 4)
      halo(b.ctx, x, lip + 10, 20, p.light)
    }
    for (let i = 0; i < 9; i++) {
      const x = main - 83 + i * 19
      const w = round(6 + 12 * (1 - ((i - 4) / 4) ** 2))
      waterfall(b, p, x, lip + 2, level, w, t + i * 0.83)
    }
    halo(b.ctx, main, level, 93, p.rim)
    for (let j = 0; j < 43; j++) {
      const age = (t * 0.42 + j * 0.461) % 1
      const x = main + sin(j * 11.27) * 104 * (0.8 + age * 0.43)
      d(p.light + '96', x, level - 57 * age * (1 - age) * (1 + (j % 4)), 2)
    }
  }
  const wheel = round(W / 2 + (1 - u) * 1390 - 148)
  if (wheel > -116 && wheel < W + 121) mill(b, p, wheel, level, t)
  const garden = round(W / 2 - u * 1063)
  for (const j of [-1, 1]) {
    const x = garden + j * 191
    if (x < -172 || x > W + 149) continue
    const h = round(ceiling - 10 - j * 17)
    hull(b, p.near, [
      [x - 120, 0],
      [x + 146, 0],
      [x + 19, h + 9],
      [x - 53, h],
    ])
    line(p.mid, x - 78, h, x + 76, h - 4, 3)
    canopy(b, p, x - 64, h, level, t)
    waterfall(b, p, x + 45, h - 3, level, 13, t)
  }
}

export function floodplain(b, p, W, level, u, t) {
  const { d, line } = b
  const far = blend(p.far, p.sky, 0.46)
  const offset = round(W / 2 - u * 639)
  // Basalt columns give way to the roofs of the flooded quarter.
  for (let i = -32; i < 53; i++) {
    const x = offset + i * 29
    if (x < -36 || x > W) continue
    const h = round(14 + speck(i, 2) * 51 + 14 * sin(i * 0.51))
    const y = level - h
    d(far, x, y, 31, h)
    d(p.mid, x, y, 6, h)
    if (i < 10) {
      const length = 12 + 28 * speck(i, 8)
      d(p.mid, x, 0, 30, length)
      d(p.near, x, 0, 4, length)
      d(p.rim + '79', x, length, 25)
      if (i % 3 === 0) {
        const age = (t * 0.4 + i * 0.33 + 93) % 1
        d(p.light, x + 13, length + (level - length) * age * age, 1, 4)
      }
    } else {
      hull(b, far, [
        [x - 2, y],
        [x + 13, y - 17],
        [x + 32, y],
      ])
      for (let j = 5; j < h - 7; j += 9) {
        d(p.mid, x + 11, y + j, 4, 6)
        if (speck(i, j) > 0.54) d(p.light + '7a', x + 18, y + j, 4, 5)
      }
    }
  }
  const x = round(W / 2 + (1 - u) * 1215 + 154)
  if (x > W + 160 || x < -160) return
  const y = level - 93
  d(p.mid, x - 28, y - 33, 56, 138)
  d(p.near, x + 22, y - 33, 6, 137)
  for (const j of [-29, 26]) d(p.near, x + j, y - 45, 4, 146)
  for (const j of [-65, 57]) line(p.near, x + j, level, x, y + 13, 8)
  for (let i = 0; i < 4; i++) d(p.near, x - 20 + i * 11, y + 37, 7, 56)
  b.disk(p.near, x, y, 24)
  b.disk(p.far, x, y, 20)
  for (let i = 0; i < 12; i++) {
    const a = (i * PI) / 6
    d(p.light, x + cos(a) * 17, y + sin(a) * 17, 2, 2)
  }
  line(p.near, x, y, x - 7, y - 8, 2)
  line(p.light, x, y, x + 15 * cos(t * 0.09), y + 15 * sin(t * 0.09), 2)
  halo(b.ctx, x, y, 22, p.rim)
}
