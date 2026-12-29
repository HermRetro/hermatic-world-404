import { limb, rippled, trailing } from '../../../lands/kit/behind/marks.js'
import { cable, crown, tree } from '../craft.js'
import { blend } from '../palettes.js'
import { fir } from '../pinewood.js'
import { woodcut } from '../woodcut.js'
import { footing, motes } from './strip.js'
import { cottage, lamp, mill, pennant, stain, timber } from './workshop.js'

const { sin, round } = Math

function leaves(b, p, x, y, r) {
  for (let i = 0; i < 11; i++) {
    const u = i / 5 - 1
    crown(
      b,
      p,
      x + round(u * r * 0.69),
      y + round(u * u * r * 0.23 + b.rnd() * r * 0.25),
      round(r * (0.18 + b.rnd() * 0.16)),
      round(r * 0.22),
    )
  }
  for (let i = 0; i < 5; i++) {
    crown(
      b,
      p,
      x + round((i - 2) * r * 0.27),
      y + round(b.rnd() * r * 0.2),
      round(r * 0.29),
      round(r * 0.24),
    )
  }
}

// Only the clumps carried by an outer twig move. Keep the trunk, fork and
// roots on the bank. The two sides of a bough catch the gust in succession.
function bough(b, p, move, at, x, y, r) {
  const z = r + 10
  const cut = woodcut(2 * z, 2 * z, 1, z, z)
  leaves({ ...cut.b, rnd: b.rnd }, p, 0, 0, r)
  const image = cut.finish()
  const phase = (at + x) * 0.012 + y * 0.006
  move(({ ctx }, t) => {
    const wind = sin(1.41 * t - phase)
    const flutter = sin(2.3 * t + phase)
    const sway = (wind * 2.4 + flutter * 0.9) * Math.min(1, -y / 185)
    const lift = 1.6 * sin(phase - 1.41 * t + 0.9)
    rippled(ctx, image, x - z + round(sway), y - z, (i) => lift * (i / z - 1))
  })
}

function hedgerow(b, p, move, ground, radius, length, grain = false) {
  const { dark, trim, face } = stain(p)
  const head = blend(p.mid, p.rim, 0.54)
  const stems = []
  for (let i = -radius; i < radius; i += 1 + b.rnd() * 2) {
    const y = ground(i)
    const h = length * (1 - (i / radius) ** 2) * (0.56 + b.rnd() * 0.49)
    const x = i + round(0.21 * h)
    b.line(dark, i, y + 3, x, y - h, 2)
    b.line(p.mid, i + 1, y, x + 1, y - h * 0.83)
    if (b.rnd() < 0.45) b.line(face, i, y, x - 6, y - h * 0.61)
    if (h > 13 && b.rnd() < (grain ? 0.66 : 0.19)) stems.push([x, y - h, h])
  }
  move((b, t) => {
    for (const [x, y, h] of stems) {
      const dx = sin(t * 1.41 - x * 0.033) * h * 0.077 + sin(t * 2.3 + x * 0.043)
      b.line(face, x, y + 2, x + dx, y - 5)
      b.line(trim, x + dx, y - 4, x + dx + 2, y - 12, 2)
      if (grain) {
        b.d(head, x + dx + 1, y - 11, 2, 4)
        b.line(head, x + dx + 2, y - 11, x + dx + 4, y - 16)
      }
    }
  })
}

function clearing(add, p, x, r, h, grain = false) {
  add(x, r, h + 54, (b, move, ground) => {
    const top = footing(b, p, r, ground, 6)
    hedgerow(b, p, move, top, round(r * 0.62), h, grain)
    if (grain) motes(move, p, 0, -36, r, 66, false, 9)
  })
}

function lake(add, p) {
  add(221, 152, 292, (b, move, ground) => {
    fir(b, p, -46, ground(-46) + 5, 247, 12, -7)
    fir(b, p, 7, ground(7) + 6, 165, 8, 12)
    footing(b, p, 140, ground, 4)
    motes(move, p, 0, -11, 144, 123)
  })
  clearing(add, p, 795, 84, 32)
  clearing(add, p, 1269, 96, 27)
  add(1408, 126, 232, (b, move, ground) => {
    fir(b, p, 12, ground(12) + 7, 208, 10, 8)
    footing(b, p, 110, ground, 1)
    motes(move, p, -33, -14, 91, 123)
  })
  // Look out past the trees into a wide, still pool. Leave the heart of
  // the inlet open for the bird and its reflection.
  add(2024, 152, 268, (b, move, ground) => {
    fir(b, p, -39, ground(-39) + 7, 154, 9, -9)
    fir(b, p, 16, ground(16) + 9, 231, 11, 7)
    const top = footing(b, p, 135, ground, 5)
    hedgerow(b, p, move, top, 102, 27)
  })
  clearing(add, p, 2408, 117, 37)
  clearing(add, p, 3284, 138, 26)
  add(3556, 146, 238, (b, move, ground) => {
    willow(b, p, move, 3556)
    const top = footing(b, p, 121, ground, 10)
    hedgerow(b, p, move, top, 84, 28)
  })
  // The grain below the mill gives way to the stony eastern bank.
  clearing(add, p, 4460, 145, 33, true)
  clearing(add, p, 4719, 104, 26, true)
  add(5360, 129, 191, (b, move, ground) => {
    const top = footing(b, p, 120, ground, 8, true)
    fir(b, p, -16, top(-16) + 7, 136, 8, 12)
    hedgerow(b, p, move, top, 60, 17)
    motes(move, p, -43, -14, 92, 50, false, 9)
  })
}

function samehill(add, p) {
  for (const x of [228, 863, 1498]) {
    add(x, 129, 217, (b, move, ground) => {
      const { dark, shadow, face } = stain(p)
      const bed = footing(b, p, 124, ground, 7)
      // Each crest has the very same crook, the same broken fence,
      // and its own echo of the lamps in the valley below.
      limb(b, dark, [
        [-10, 4, 12],
        [-5, -58, 7],
        [-18, -110, 6],
        [-5, -129, 5],
        [20, -133, 4],
        [37, -126, 2],
        [41, -117, 1],
      ])
      limb(b, face, [
        [-7, -16, 2],
        [-2, -58, 2],
        [-15, -108, 1],
        [-2, -130, 1],
        [17, -133, 1],
      ])
      limb(b, shadow, [
        [-12, -79, 4],
        [-45, -112, 3],
        [-56, -139, 2],
      ])
      bough(b, p, move, x, -34, -147, 59)
      lamp(move, p, 35, -127, 22, 6, 0.18)
      for (let j = -79; j < 77; j += 29) {
        const y = bed(j)
        timber(b, p, j, y - 23, y + 6, 3)
        if (j + 29 < 77) cable(b, dark, j, y - 18, j + 29, bed(j + 29) - 18, 4)
      }
      motes(move, p, 23, -17, 134, 94, false, 8)
    })
  }
  for (const x of [650, 1285]) clearing(add, p, x, 143, 24, true)
  clearing(add, p, 1756, 103, 32)
}

function willow(b, p, move, at) {
  const { dark, shadow, face } = stain(p)
  const moss = { ...p, mid: blend(p.mid, p.far, 0.39), far: blend(p.far, p.rim, 0.17) }
  const path = [
    [2, 12, 29],
    [-18, -49, 16],
    [-11, -91, 14],
    [26, -132, 10],
    [19, -172, 4],
  ]
  limb(b, dark, path)
  limb(
    b,
    shadow,
    path.map(([x, y, w]) => [x + w * 0.36, y, w * 0.64]),
  )
  limb(
    b,
    face,
    path.map(([x, y, w]) => [x + w * 0.68, y, w * 0.18]),
  )
  for (const side of [-1, 1]) {
    limb(b, shadow, [
      [-7, -27, 9],
      [side * 31, -13, 5],
      [side * 58, 6, 1],
    ])
    limb(b, dark, [
      [-10, -78, 8],
      [side * 55, -122, 6],
      [side * 84, -137, 2],
    ])
  }
  const tips = []
  for (const [x, y, w] of [
    [-62, -144, 47],
    [64, -144, 50],
    [0, -173, 75],
  ]) {
    for (let i = -w + 7; i < w - 7; i += 3 + b.rnd() * 4) {
      const h = round(23 + b.rnd() * 53 + 16 * sin(i * 0.11))
      const sway = b.rnd() > 0.4 && h > 32
      const length = sway ? round(h * 0.5) : h + 6
      trailing(b, x + i, y, length, shadow, moss.mid)
      if (sway) tips.push([x + i, y + length - 2, h - length + 11])
    }
    bough(b, moss, move, at, x, y, w)
  }
  move((b, t) => {
    for (const [x, y, h] of tips) {
      const phase = t * 1.41 - at * 0.012 - x * 0.027
      let prev = x
      for (let j = 1; j <= 4; j++) {
        const u = j / 4
        const v = y + h * u
        const next = x + u * h * 0.22 * sin(phase - u)
        b.line(shadow, prev, v - h / 4, next, v)
        b.d(j % 2 ? moss.mid : face, next + (j % 2 ? 0 : -1), v - 1, 2, 3)
        prev = next
      }
    }
  })
  motes(move, p, 1, -18, 160, 124, false, 23)
}

function marsh(add, p) {
  for (const x of [230, 778, 1672]) {
    add(x, 146, 238, (b, move, ground) => {
      willow(b, p, move, x)
      const bed = footing(b, p, 120, ground, 11)
      hedgerow(b, p, move, bed, 64, 29)
    })
  }
  add(1342, 126, 219, (b, move, ground) => {
    const { dark, trim } = stain(p)
    for (const x of [-39, -11, 38]) timber(b, p, x, -82, 164)
    for (const side of [-1, 1]) b.line(dark, side * 39, -32, side * 5, -79, 4)
    cottage(b, p, move, -6, -84, 83, 41, false)
    b.d(dark, -63, -84, 128, 9)
    b.d(trim, -63, -84, 115)
    lamp(move, p, 55, -78, 24)
    const top = footing(b, p, 118, ground, 5)
    hedgerow(b, p, move, top, 67, 33)
    motes(move, p, -19, -22, 128, 96)
  })
  clearing(add, p, 471, 96, 48)
  clearing(add, p, 1021, 69, 19)
}

function canopy(add, p) {
  const moss = { ...p, near: blend(p.near, '#103031', 0.36) }
  for (const [x, w, lean, h, y] of [
    [222, 33, -7, 418, -240],
    [557, 23, 17, 349, -157],
    [1117, 31, -21, 526, -324],
    [1564, 38, 4, 402, -176],
  ]) {
    add(x, 161, h + 57, (b, move, ground) => {
      const fork = tree(b, moss, ground, h, w, lean)
      for (const side of [-1, 1]) {
        const v = side === 1 ? y : y - 82
        if (side === 1 && (x === 557 || x === 1564)) {
          fork(96, v + 9, 61, 12)
          b.d(moss.near, 26, v + 7, 102, 8)
          b.d(p.mid, 26, v + 7, 102, 2)
          cottage(b, p, move, 75, v + 7, 68, 36, false)
          lamp(move, p, 87, v + 14, 23)
          for (const u of [29, 36, 105, 107, 114, 121])
            trailing(b, u, v + 13, 12 + b.rnd() * 39, p.near, p.mid)
        } else {
          fork(side * 83, v, 71, 12)
          for (let i = 0; i < 19; i++)
            trailing(b, side * (50 + i * 4), v + 7, 12 + b.rnd() * 57, p.near, p.mid)
          bough(b, moss, move, x, side * 83, v, 66)
        }
      }
      for (const side of [-1, 1]) fork(lean + side * 67, -h + 11, 62, 8)
      bough(b, moss, move, x, lean, -h, 126)
      const top = footing(b, p, 143, ground, 4)
      for (const u of [-54, 37]) leaves(b, moss, u, top(u) - 6, 43)
      motes(move, p, 31, y - 92, 173, 206, true, 17)
    })
  }
  clearing(add, p, 1813, 75, 25)
}

function ember(add, p) {
  const autumn = {
    ...p,
    near: blend(p.near, p.mid, 0.4),
    mid: blend(p.mid, p.far, 0.48),
    far: blend(p.far, p.rim, 0.41),
  }
  for (const [x, h, w, side] of [
    [190, 206, 19, -1],
    [372, 312, 27, 1],
    [988, 184, 14, -1],
    [1260, 316, 23, -1],
    [1682, 259, 27, 1],
  ]) {
    add(x, 142, h + 82, (b, move, ground) => {
      const fork = tree(b, p, ground, h, w, side * 22)
      for (const [u, f, r] of [
        [side * 69, 0.63, 60],
        [-side * 69, 0.8, 64],
      ]) {
        const v = round(-h * f)
        fork(u, v, round(h * 0.33), w * 0.43)
        bough(b, autumn, move, x, u, v, r)
      }
      bough(b, autumn, move, x, side * 22, -h, 96)
      const top = footing(b, p, 128, ground, 6)
      for (let j = -61; j <= 65; j += 3) {
        const v = top(j)
        b.d(b.rnd() > 0.6 ? p.far : p.mid, j, v - b.rnd() * 4, 4, 2)
      }
      motes(move, p, 14, round(-h * 0.84), 183, h * 0.77, true, 21)
    })
  }
}

function amber(add, p) {
  for (const [x, w, h] of [
    [170, 113, 47],
    [439, 132, 63],
    [850, 143, 42],
    [1140, 118, 52],
    [1538, 106, 43],
    [1789, 95, 60],
  ]) {
    clearing(add, p, x, w, h, true)
  }
  add(1025, 81, 203, (b, move, ground) => {
    const v = -158
    timber(b, p, 0, v, 98, 5)
    pennant(move, p, 0, v + 3, 47, 14)
    b.d(p.near, -3, v - 6, 7, 9)
    footing(b, p, 80, ground, 10)
  })
  add(1630, 141, 247, (b, move, ground) => {
    mill(b, p, move, 0, -4, 134)
    const bed = footing(b, p, 140, ground, 12)
    hedgerow(b, p, move, bed, 82, 32, true)
  })
}

export const woodland = { samehill, marsh, 'sunset-lake': lake, canopy, ember, amber }
