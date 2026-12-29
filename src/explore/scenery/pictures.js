import { hull, smooth } from '../../lands/kit/behind/marks.js'
import { lineOf, ranges, treeAt } from '../../lands/thumbnail/look/scene.js'
import { sails } from '../../lands/thumbnail/look/clear.js'
import { signPieces } from '../../lands/blank/look/nought.js'
import { speck } from '../../lands/kit/paint/raster.js'
import { blend } from './palettes.js'
import { cable, glow } from './craft.js'
import { halo } from './light.js'

const { sin, cos, round, abs, max, min, PI } = Math

// The flock gains resolution as it crosses the valley. The same jointed
// wings that are barely four squares at the west end glide over the mill.
function flight(b, p, t) {
  for (let i = 0; i < 3; i++) {
    const u = (t * 0.054 + 0.34 - i * 0.056) % 1
    const x = u * 784 - 392
    const y = 45 + 13 * sin(10 * u) + (i === 1 ? 15 : i === 2 ? -8 : 0)
    const grain = x < -200 ? 6 : x < -107 ? 4 : x < 70 ? 2 : 1
    const flap = sin(t * 5.2 - i) * smooth(0.65 + sin(t * 1.17 + i))
    const rise = flap * 11
    const bend = 0.43 * rise - 4
    const tone = blend(p.far, p.rim, 0.44 - 0.1 * i)
    b.ctx.globalAlpha = smooth(min(u, 1 - u) * 14)
    for (let j = -18; j <= 18; j += grain) {
      const a = abs(j) / 18
      const dy = a < 0.5 ? 2 * bend * a : bend + (rise - bend) * (2 * a - 1)
      b.d(tone, x + j, y + round(dy / grain) * grain, grain, max(grain, 3 - 2 * a))
    }
    if (grain < 4) b.d(tone, x - 3, y, 9, 4)
  }
  b.ctx.globalAlpha = 1
}

// The view once seen in the Thumbnail's little frame now fills the
// valley. Walking east resolves the chunky tiles into individual trees.
export function thumbnail(b, p, move) {
  const { d } = b
  const at = (x) => (x + 69) * 1.4 - 2125
  const ridge = (x, range) => round((range === ranges.far ? 132 : 180) + lineOf(range, at(x)) * 0.53)
  const tones = { dark: p.near, mid: p.mid, rim: p.light }
  for (const range of [ranges.far, ranges.mid]) {
    const far = range === ranges.far
    const colors = [0, 0.14, 0.27, 0.42, 0.57, 0.68].map((u) =>
      blend(far ? p.far : p.mid, far ? p.mid : p.near, u),
    )
    for (let x = -432; x < 426;) {
      const size = x < -218 ? 13 : x < -141 ? 8 : x < -60 ? 4 : x < 119 ? 2 : 1
      const top = round(ridge(x, range) / size) * size
      // Carry the coarse blocks down into the valley on the west approach.
      const end = max(0, (x - 265) / 161, (-366 - x) / 81)
      const y = top + round(118 * end ** 1.65)
      for (let j = 0; j < 6; j++) {
        const v = y + j * 12
        if (v > 228) break
        d(colors[j], x, v, size, j === 5 ? 232 - v : 12)
      }
      if (size > 1 && speck(x, 7) > 0.83) d(p.light + '44', x + 1, y + 2, 2, 2)
      x += size
    }
    for (let i = -264; i < -61; i++) {
      const tree = treeAt(range, i)
      if (!tree) continue
      const x = round((tree.x + 2125) / 1.4 - 69)
      if (x < -369 || x > 295 || (!far && abs(x + 69) < 47)) continue
      const y = ridge(x, range) + 5
      const h = round(tree.high * 0.7)
      const c = far ? p.mid : p.near
      if (x < -143) {
        const z = x < -218 ? 13 : 8
        d(c, x, y - h + 4, z, h + z)
        d(c, x - z, y - h + z, 3 * z, z)
      } else if (tree.pine) b.pine(x, y, h, c)
      else {
        d(c, x - 1, y - h, 2, h + 7)
        b.disk(c, x - 2, y - h * 0.71, round(h * 0.35))
        d(far ? p.far : p.mid, x - h * 0.23, y - h, 3)
      }
    }
  }
  const x = -69,
    y = Math.max(ridge(-93, ranges.mid), ridge(-45, ranges.mid), ridge(-69, ranges.mid)) + 5
  for (let i = -24; i <= 24; i++) {
    const v = ridge(i + x, ranges.mid)
    d(p.mid, x + i, Math.min(v, y) - 2, 1, Math.abs(v - y) + 5)
  }
  // Keep the mill's exact silhouette, including the sail tips which
  // reach beyond the original cel when the vanes turn past vertical.
  move((b, t) => {
    flight(b, p, t)
    b.ctx.save()
    b.ctx.translate(x - 50, y - 124)
    sails((t * 1.42) % 4)(b, tones)
    b.ctx.restore()
  })
  for (const x of [104, 181]) {
    const y = ridge(x, ranges.mid) + 6
    d(p.near, x - 14, y - 26, 28, 29)
    hull(b, p.near, [
      [x - 20, y - 25],
      [x, y - 41],
      [x + 19, y - 25],
    ])
    for (let i = 0; i < 4; i++) d(p.mid, x - 13, y - 5 - i * 5, 26)
    d(p.light, x - 4, y - 21, 9, 6)
    d(p.near, x, y - 21, 1, 6)
  }
  move((b, t) => {
    for (let i = 0; i < 5; i++) {
      const x = -291 + i * 39
      const n = round(10 + 5 * sin(t * 1.32 + i))
      const y = ridge(x, ranges.mid) - n - 24
      b.d(p.mid, x, y, n, n)
      b.d(p.rim, x + 1, y + 1, n - 2, 2)
    }
  })
}

// In the hole in the zero it's still sunset. The mast, reflection and
// setting sun all fit in the recess behind the wooden bevel.
function postcard(b, p, move) {
  const sky = p.night ? '#293361' : '#723f69'
  const dusk = p.night ? '#997baa' : '#ee936e'
  const light = p.night ? '#c2ecff' : '#fff2ae'
  const water = blend(sky, p.near, 0.43)
  const ink = '#171830'
  for (let j = 0; j < 12; j++) b.d(blend(sky, dusk, j / 11), -25, 59 + 3 * j, 44, 3)
  b.disk(light, 4, 88, 9)
  for (let x = -25; x <= 18; x++) {
    const h = round(3 + 2 * sin(x * 0.29) + 6 * max(0, (-14 - x) / 11))
    b.d(p.mid, x, 95 - h, 1, h)
  }
  for (const [x, h] of [
    [-23, 11],
    [-20, 15],
    [-16, 10],
  ]) {
    hull(b, ink, [
      [x - 2, 94],
      [x, 94 - h],
      [x + 2, 94],
    ])
  }
  b.d(water, -25, 95, 44, 31)
  b.d(dusk, -25, 95, 44)
  move((b, t) => {
    for (let i = 0; i < 13; i++) {
      const x = 4 + sin(t * 1.4 + i * 2.3) * (1 + i * 0.27)
      const w = 6 - i * 0.3 + sin(t * 2.1 + i)
      b.d(i % 3 ? dusk : light, x - w, 96 + 2 * i, w * 2)
    }
    const x = round(-4 + 13 * sin(t * 0.31))
    const y = round(107 + sin(t * 2))
    b.d(ink, x - 7, y, 15, 2)
    b.d(ink, x - 5, y + 2, 11, 2)
    b.d(ink, x, y - 14, 1, 14)
    hull(b, light, [
      [x - 1, y - 13],
      [x - 6, y - 2],
      [x - 1, y - 2],
    ])
    hull(b, dusk, [
      [x + 1, y - 9],
      [x + 5, y - 2],
      [x + 1, y - 2],
    ])
    for (let j = 0; j < 4; j++) b.d(ink, x - 4 + 2 * sin(t * 2 + j), y + 5 + j * 2, 8 - j)
  })
}

// Folded paper running behind the actual sign from Blank. Along its
// torn edge, print and unprinted silhouettes exchange places.
export function blank(b, p, move) {
  const { d, line } = b
  const page = p.night ? '#abb6ce' : '#dddacf'
  const edge = p.night ? '#d6e1f4' : '#fff4db'
  const blue = '#13172e'
  for (let y = -88; y < 236; y++) {
    const a = -154 + round(y * 0.13 + sin(y * 0.048) * 4 + speck(34, y) * 4)
    const z = 284 - round(y * 0.22) + round(sin(y * 0.039) * 16 + speck(14, y) * 4)
    d(edge, a - 3, y, z - a + 7)
    d(page, a, y, z - a)
    d('#79789245', a + 7, y, 2)
    d('#57516b34', z - 4, y, 4)
    for (let j = 0; j < 6; j++) d('#4d425425', a + 8 + speck(y, j) * (z - a - 18), y)
    if (y % 16 === 0) {
      d(blue, a - 5, y, 10, 3)
      d(p.sky, z - 7, y, 12, 3)
    }
  }
  // A face and its negative. The empty houses sit on a folded strip of paper.
  for (const side of [-1, 1]) {
    const x = side * 288
    const y = 129
    const ink = side > 0 ? blue : page
    const wall = side > 0 ? page : blue
    d(ink, x - 42, y - 56, 85, 61)
    d(wall, x - 39, y - 54, 79, 59)
    hull(b, ink, [
      [x - 53, y - 55],
      [x, y - 102],
      [x + 53, y - 55],
    ])
    d(ink, x + 18, y - 93, 13, 28)
    d(ink, x - 10, y - 36, 21, 40)
    d(wall, x + 4, y - 19, 3, 3)
    d(ink, x - 31, y - 41, 13, 15)
    d(wall, x - 30, y - 40, 11, 13)
    line(ink, x - 25, y - 41, x - 25, y - 27)
    line(ink, x - 31, y - 34, x - 18, y - 34)
    d(ink, x - 73, y, 146, 6)
    d(ink, x - 42, y, 85, 109)
  }
  const y = 172
  const { nearFour, gilded, strut, stilts } = signPieces
  for (const x of [-141, 135]) {
    stilts(b.ctx, x, y + 292)
    nearFour(b.ctx, x, y)
  }
  strut(b.ctx, -3, y + 292)
  gilded(b.ctx, -3, y)
  postcard(b, p, move)
  move((b, t) => {
    for (const side of [-1, 1]) {
      // Bank into the turn. The far wing closes to a sliver, then
      // opens on the other side as the glider comes back towards us.
      const a = t * 0.53 + side
      const x = side * (287 + 72 * sin(a))
      const y = 34 + 17 * cos(a) + 8 * sin(2 * a)
      const wing = 15 * sin(a)
      const tip = [x + side * 28 * cos(a), y - 5 * cos(2 * a)]
      const fold = [x - side * 13 * cos(a), y + 3]
      hull(b, p.far, [[x - wing, y - 8], tip, fold])
      hull(b, edge, [[x + wing, y + 9], tip, fold])
      b.line(p.near, ...fold, ...tip)
      b.line(p.rim, x + wing, y + 9, ...tip)
    }
  })
}

// The receiver briefly resolves a call from the strait. The carrier
// reveals one scan line at a time and the tail follows the rising back.
function transmission(b, p, t) {
  const u = ((t + 2) % 13) / 8
  if (u >= 1) return
  const x = -207 + u * 258
  const y = 78 - 33 * sin(u * PI) + 7 * sin(11 * u)
  const wave = t * 2.5
  const tail = sin(wave - 2) * 14
  const ink = blend(p.light, p.rim, 0.53)
  b.ctx.globalAlpha = 0.87 * smooth(u * 4) * smooth((1 - u) * 4)
  for (let i = -56; i <= 46; i++) {
    const bend = max(0, -i / 56)
    const axis = sin(wave - bend * 2) * 14 * bend ** 2 + i * 0.17 * cos(11 * u)
    const r = 2 + 14 * sin(PI * ((i + 56) / 102) ** 1.65) ** 0.62
    b.d(ink, x + i, y + axis - r)
    if (i > -23 && i % 3 !== 0) b.d(p.rim, x + i, y + axis + r)
    for (let j = 3 * Math.ceil((axis - r) / 3); j <= axis + r; j += 3) {
      const slip = sin(j * 2.3 + t * 4) * (1 + 5 * (2 * u - 1) ** 4)
      const flare = (j + 32 + t * 21) % 27 < 4
      b.d(flare || j < axis - r + 3 ? ink : p.rim + '85', x + i + slip, y + j)
    }
  }
  const fin = sin(wave + 1.3)
  const joint = [x - 55, y + tail - 9 * cos(11 * u)]
  for (const side of [-1, 1]) {
    const end = [x - 69 + side * 8, joint[1] + side * 12 + 7 * sin(wave - 3)]
    b.line(ink, ...joint, ...end)
    b.line(ink, x - 68, joint[1] + 4, ...end)
  }
  b.line(ink, x + 13, y + 8, x - 9, y + 23 + fin * 5)
  b.line(ink, x - 9, y + 23 + fin * 5, x + 3, y + 12)
  const eye = y + 5 * cos(11 * u)
  b.disk(p.near, x + 30, eye, 3)
  b.d(p.light, x + 29, eye - 1, 3, 2)
  b.ctx.globalAlpha = 1
}

export function deadAir(b, p, move) {
  const { d, line, disk } = b
  const ink = blend(p.near, '#080d1c', 0.42)
  const steel = blend(p.mid, p.rim, 0.43)
  // A valley of broadcast masts with one enormous listening dish.
  for (const [x, y] of [
    [-268, 83],
    [-127, 42],
    [288, 92],
  ]) {
    for (const side of [-1, 1]) {
      line(ink, x, y, x + side * 16, 220, 2)
      line(p.mid, x, y + 18, x + side * 51, 220)
      d(ink, x - 19, y + 14, 39, 2)
      for (let v = y + 12; v < 213; v += 12) {
        const w = (((v - y) * 15) / (220 - y)) * side
        line(p.mid, x + w, v, x - w, v + 13)
      }
    }
    for (let j = 1; j <= 4; j++) d(p.near, x - 7, y + j * 6, 15, 2)
    move((b, t) => {
      const signal = (t * 0.36 + x * 0.019 + 9) % 1
      if (signal < 0.54) glow(b, x, y, 12, p.light)
      for (let j = -25; j < 26; j++) {
        const a = j * 0.04
        for (const dir of [-1, 1])
          b.d(
            p.light + (signal > 0.68 ? '2a' : '6a'),
            x + dir * cos(a) * signal * 73,
            y + sin(a) * signal * 45,
          )
      }
    })
  }
  // High above the valley the aerial picks up a second, broken signal.
  for (const x of [-177, 156]) {
    const top = x < 0 ? -83 : -196
    for (const dir of [-1, 1]) {
      line(ink, x, top, x + dir * 36, 187, 4)
      line(p.mid, x, top + 23, x + dir * 122, 184)
      for (let j = 1; j < 21; j++) {
        const v = (187 - top) / 21
        line(
          p.mid,
          x + (dir * j * 36) / 21,
          top + j * v,
          x - (dir * (j + 1) * 36) / 21,
          top + (j + 1) * v,
        )
      }
    }
    for (let i = 0; i < 6; i++) d(ink, x - 31 + i * 4, top + 9 + i * 8, 63 - 8 * i, 3)
    move((b, t) => {
      if (sin(t * 2 + x) > 0.1) glow(b, x, top, 13, p.light)
      const phase = (t * 0.65 + x + 232) % 1
      const radius = round(phase * 82)
      for (let j = 0; j < 150; j++) {
        const a = j / 24
        b.d(p.light + (phase < 0.7 ? '7b' : '31'), x + cos(a) * radius, top + sin(a) * radius, 2)
      }
    })
  }
  cable(b, p.mid, -177, -20, 156, -123, 45)
  // The two high aerials send the shape of a footfall across the gap.
  // A quieter carrier is visible from below before the player jumps.
  move((b, t, touch) => {
    const start = -177,
      end = 156
    const tap = touch ? Math.min(end, Math.max(start, touch.x)) : 0
    const age = touch?.age ?? 5
    const pulse = (x) => {
      const u = age - Math.abs(x - tap) / 176
      return u > 0 && u < 0.91 ? sin((u * PI) / 0.91) ** 2 : 0
    }
    let previous = -15
    for (let x = start; x < end; x += 2) {
      const f = (x - start) / (end - start)
      const baseline = -20 - f * 103 + 180 * f * (1 - f)
      const strength = pulse(x)
      const h = sin(f * PI) * (3 + sin(t * 2 - 6 * f) * 2 + 35 * strength)
      const wave = sin(f * 74 + t * 4) * 0.57 + sin(f * 146 - t * 5) * 0.43
      const y = baseline + 5 + h * wave
      b.line(strength > 0.25 ? p.light : p.rim + '9b', x - 2, previous, x, y)
      previous = y
    }
    for (const [x, y] of [
      [start, -83],
      [end, -196],
    ]) {
      const light = pulse(x)
      if (light < 0.08) continue
      halo(b.ctx, x, y, round(58 * light), p.light)
      b.d(p.light, x - 6, y - 1, 13, 2)
    }
  })
  const pivot = 89
  hull(b, ink, [
    [pivot - 40, 223],
    [pivot - 11, 118],
    [pivot + 11, 118],
    [pivot + 40, 223],
  ])
  for (let j = 0; j < 6; j++) d(p.mid, pivot - 10, 143 + j * 7, 21, 2)
  move((b, t) => {
    const phase = sin(t * 0.34) * 0.26 - 0.58
    const mark = (x, y) => [
      pivot + x * cos(phase) - y * sin(phase),
      118 + x * sin(phase) + y * cos(phase),
    ]
    const arc = []
    for (let i = -1; i <= 1.01; i += 0.025) arc.push(mark(92 * i, -8 - i * i * 64))
    hull(b, p.mid, arc)
    for (let i = 0; i < arc.length; i++) {
      if (i % 8 === 0) b.line(ink, ...arc[i], ...mark(0, -74), 2)
      if (i > 0) b.line(i % 5 === 0 ? steel : ink, ...arc[i - 1], ...arc[i], 5)
    }
    const [a, v] = mark(0, -101)
    for (const i of [-1, 1]) b.line(p.rim, ...mark(i * 78, -72), a, v)
    b.line(ink, pivot, 115, a, v, 3)
    b.line(steel, ...mark(-92, -72), ...mark(92, -72), 2)
    b.disk(ink, pivot, 118, 14)
    b.disk(p.mid, pivot, 118, 9)
    b.disk(p.rim, pivot, 118, 3)
    glow(b, a, v, 9, p.light)
    transmission(b, p, t)
    const pulse = max(0, cos(((t + 2) * 2 * PI) / 13) - 0.69)
    for (let i = 0; i < 40; i++) {
      const x = speck(i, 4) * 620 - 310
      const y = round(speck(i, 7) * 156)
      b.d(
        i % 3 ? p.rim + '49' : p.light + '52',
        x + sin(t + i) * 6,
        y,
        1 + min(87, pulse * speck(i, 24) * 224),
      )
    }
  })
  // Slats on the round relay housings are unmistakable even with motion off.
  for (const x of [-293, -229, 217]) {
    const y = 151
    d(p.mid, x - 26, y - 18, 52, 80)
    disk(ink, x, y, 22)
    disk(steel, x, y, 19)
    disk(p.near, x, y, 17)
    for (let j = -2; j <= 2; j++) d(p.mid, x + 6 * j, y - 14, 3, 29)
    d(steel, x - 20, y, 41, 3)
  }
}
