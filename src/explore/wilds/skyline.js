import { branch as staticBranch } from '../scenery/cache.js'
import { hull, limb } from '../../lands/kit/behind/marks.js'
import { lineOf } from '../life/craft.js'
import { bark, cedar } from '../scenery/boughs.js'
import { palette } from '../scenery/palettes.js'
import { halo } from '../scenery/light.js'

import { awake } from './heights.js'
import { paper } from './vaults.js'

const { sin, cos, abs, round, PI } = Math

// The orchard grows clear of the campsite and the apiary. The first two
// pairs are forks of the same trees, anchored on the banks of the gullies.
const orchard = {
  928: [
    [1116, 66, 25],
    [1098, -63, 17],
    [1084, -133, 13],
    [1028, -170, 8],
  ],
  1169: [
    [1098, -63, 15],
    [1120, -138, 13],
    [1166, -188, 10],
    [1201, -217, 9],
  ],
  1343: [
    [1532, 45, 38],
    [1501, -70, 25],
    [1523, -184, 19],
    [1509, -256, 16],
    [1474, -290, 9],
  ],
  1648: [
    [1523, -184, 16],
    [1575, -206, 12],
    [1645, -214, 10],
    [1698, -228, 8],
  ],
  1820: [
    [2018, 5, 25],
    [2009, -88, 18],
    [1990, -121, 14],
    [1942, -145, 9],
  ],
}
function lanterns(b, c, w, t) {
  const p = palette(w.site, c.night)
  const wood = cedar(p)
  const at = w.left - w.site.left
  const stem = orchard[at].map(([x, y, r]) => [w.site.left + x, y, r])
  const fork = stem.at(-1)[0]
  const depth = (x) => {
    const u = x < fork ? (x - w.left) / (fork - w.left) : (w.right - x) / (w.right - fork)
    return 5 + 9 * u + 14 * u ** 4 + 2 * sin(x * 0.09)
  }
  staticBranch(b, c.ink, stem, 2)
  staticBranch(b, wood.shade, stem)
  for (const f of [-0.43, 0.12, 0.67])
    staticBranch(
      b,
      f > 0.5 ? wood.grain : wood.wood,
      stem.map(([x, y, r]) => [x + f * r, y, r * 0.13]),
    )
  bark(b, p, w.left, w.right - 1, w.surface, depth, at)
  // Flame-shaped seed pods swing on the windward tips. Keep their light
  // away from the spring markings and from the people tending the hives.
  const dir = fork - w.left > w.right - fork ? -1 : 1
  const x = dir === 1 ? w.right - 25 : w.left + 25
  const y = w.surface(x) + depth(x) - 2
  const sway = 2 * sin(t + x)
  b.line(wood.wood, x, y, x + sway, y + 10, 2)
  for (const side of [-1, 1]) {
    b.line(wood.moss, x + sway, y + 6, x + side * 8 + sway, y + 4, 2)
    b.line(wood.tips, x + side * 4 + sway, y + 5, x + side * 8 + sway, y + 4)
  }
  b.disk(wood.shade, x + sway, y + 14, 6, 8)
  b.disk(c.grain, x + sway, y + 14, 4, 6)
  b.disk(c.light, x + sway, y + 13, 2, 4)
  halo(b.ctx, x + sway, y + 14, 19, c.grain)
}

function grove(b, c, w, t) {
  const { line, d, disk } = b
  const a = w.left,
    z = w.right,
    m = round((a + z) / 2),
    y = w.surface(m),
    h = w.site.floor.surface(m)
  const leaf = w.style === 'leaf'
  // A branch narrows from the fork to its tip. Occluded boles belong
  // behind the road and houses, never over another traversable edge.
  const bark = leaf ? c.pine : c.dark
  const bend = 17 * sin(a)
  const r = leaf ? 8 : Math.min(24, (z - a) * 0.13)
  const bole = [
    [m, h + 38, r + 9],
    [m + bend, y + 0.48 * (h - y), r * 0.78],
    [m, y + 19, r * 0.54],
  ]
  staticBranch(b, c.ink, bole, 2)
  staticBranch(b, bark, bole)
  staticBranch(
    b,
    leaf ? c.sage : c.shade,
    bole.map(([x, v, R]) => [x - R * 0.6, v, R * 0.16]),
  )
  for (const dir of [-1, 1]) {
    const e = dir < 0 ? a : z
    const branch = [
      [m, y + 62, 8],
      [m + (e - m) * 0.27, y + 26, 7],
      [m + (e - m) * 0.65, w.surface(m + (e - m) * 0.65) + 9, 5],
      [e, w.surface(e) + 2, 1],
    ]
    staticBranch(b, c.ink, branch, 2)
    staticBranch(b, bark, branch)
    const x = m + (e - m) * 0.4,
      v = w.surface(x)
    line(c.shade, x, v + 9, x + 22 * dir, v + 29, 2)
    for (let j = 0; j < 4; j++) disk(c.pine, x + dir * (17 + 4 * j), v + 26 + 3 * sin(j + t), 6, 3)
  }
  for (let x = a + 8; x < z; x += 11) {
    const v = w.surface(x) + 5
    disk(c.ink, x, v + 3, 9, 7)
    disk(c.pine, x, v + 1, 9, 5)
    d(c.sage, x, v - 2, 4)
    if (x % 4 === 0) {
      const h = 9 + abs(sin(x) * 27)
      for (let i = 0; i < h; i += 3)
        d(i % 2 ? c.sage : c.pine, x + 2 * sin(0.15 * i + t), v + 5 + i, 3, 4)
    }
  }
  if (leaf)
    for (let i = 0; i < 6; i++) {
      const x = m + 14 * sin(i * 4.3),
        Y = y + 29 + 19 * i
      disk(c.grain, x, Y, 6, 9)
      disk(c.light, x - 1, Y, 3, 6)
    }
}
function crown(b, c, w, t) {
  const { d, line, disk } = b,
    a = w.left,
    z = w.right
  const ice = w.style === 'snow'
  const base = ice ? c.iron : c.steel
  if (ice) {
    const m = round((a + z) / 2)
    const floor = w.site.floor.surface(m)
    hull(b, c.dark, [
      [a, w.surface(a)],
      [z, w.surface(z)],
      [m + 46, floor + 70],
      [m - 41, floor + 90],
    ])
    hull(b, c.iron, [
      [a + 23, w.surface(a + 23)],
      [m, w.surface(m)],
      [m - 5, floor + 13],
    ])
    for (let i = 0; i < 6; i++)
      line(c.steel, m + i * 6, w.surface(m + i * 6) + 20, m - 17 + i * 6, floor - 32, 1)
  }
  for (let x = a; x < z; x++) {
    const y = w.surface(x)
    const u = (x - a) / (z - a)
    const len =
      9 +
      Math.round(
        (ice ? 50 : 77) * Math.sin(u * PI) * (0.65 + 0.19 * cos(x * 0.092) + 0.12 * sin(x * 0.27)),
      )
    d(c.dark, x, y, 1, len + 4)
    d(base, x, y, 1, len * (0.8 + 0.1 * cos(x * 0.06)))
    d(c.ice, x, y, 1, 8 + cos(x * 0.18) * 4)
  }
  if (!ice) {
    const m = (a + z) / 2,
      y = w.surface(m)
    for (let k = 0; k < 6; k++) {
      const x = m + 22 * sin(k * 9),
        Y = y + 64 + ((t * 23 + 19 * k) % 68)
      d(c.ice + '99', x, Y, 2, 7)
    }
    for (let x = a + 7; x < z - 6; x += 14) disk(c.ice, x, w.surface(x) + 1, 11, 5 + 3 * sin(x))
  }
}

function wind(b, c, s, v, t) {
  const x = s.left + v.x
  for (let i = 0; i < 16; i++) {
    const u = (i * 0.382 + t * 0.35) % 1
    const y = v.bottom + (v.top - v.bottom) * u
    const X = x + 0.83 * v.r * sin(u * 8 + i * 0.4)
    b.d(c.ice + '99', X, y, 1, 4)
    if (i % 3 === 0) b.line(c.light, X - 3, y + 2, X + 1, y - 1, 1)
  }
}

function platform(b, c, w, t, g) {
  const { line, d, disk } = b,
    a = w.left,
    z = w.right
  const m = round((z + a) / 2),
    y = w.surface(m)
  switch (w.style) {
    case 'orchard':
      lanterns(b, c, w, t)
      break
    case 'fir':
    case 'leaf':
      grove(b, c, w, t)
      break
    case 'snow':
    case 'isle':
      crown(b, c, w, t)
      break
    case 'shell': {
      // The three joined contours are a single dome. Keep the animal
      // clear of the bank even when looking back from below the shell.
      const x = w.site.left + 5823
      if (a === x - 127) {
        // The feet push into a pool behind the path.
        disk(c.iron, x + 39, 90, 151, 22)
        for (let i = 0; i < 13; i++) {
          const u = x - 65 + i * 16,
            v = 86 + 7 * cos(t + i)
          d(c.steel, u, v, 9 + 5 * sin(i + t), 1)
        }
        limb(b, c.ink, [
          [x - 76, -7, 21],
          [x - 105, -2, 14],
          [x - 140, -14, 2],
        ])
        limb(b, c.pine, [
          [x - 76, -7, 18],
          [x - 105, -2, 11],
          [x - 140, -14, 1],
        ])
        disk(c.ink, x, 4, 97, 37)
        disk(c.iron, x, 6, 92, 31)
        for (let i = 0; i < 9; i++) disk(c.pine, x - 69 + 17 * i, 9 + 17 * sin(i * 0.38), 11, 8)
        const Y = -13 + 2 * sin(t * 0.8)
        limb(b, c.ink, [
          [x + 62, -16, 20],
          [x + 113, 2, 19],
          [x + 148, Y, 14],
        ])
        limb(b, c.pine, [
          [x + 62, -16, 17],
          [x + 113, 2, 16],
          [x + 148, Y, 11],
        ])
        disk(c.ink, x + 154, Y, 26, 20)
        disk(c.pine, x + 154, Y, 24, 18)
        disk(c.sage, x + 163, Y + 6, 16, 8)
        disk(c.ink, x + 157, Y - 5, 8)
        disk(c.light, x + 157, Y - 5, 5, t % 5 > 4.67 ? 1 : 5)
        disk(c.ink, x + 158, Y - 4, 3)
        line(c.ink, x + 165, Y + 8, x + 178, Y + 5)
        for (const direction of [-1, 1]) {
          const u = x + direction * 57
          const toe = u + direction * 46 + 3 * sin(t)
          limb(b, c.dark, [
            [u, -13, 27],
            [u + direction * 34, 26, 26],
            [toe - direction * 8, 70, 19],
            [toe + direction * 6, 86, 13],
          ])
          limb(b, c.pine, [
            [u, -13, 24],
            [u + direction * 34, 26, 23],
            [toe - direction * 8, 70, 16],
            [toe + direction * 6, 85, 11],
          ])
          for (let j = 0; j < 4; j++)
            for (let k = 0; k < 3; k++) {
              const X = u + direction * (29 + 5 * j) + 8 * k - 9
              disk(c.iron, X, 22 + j * 14 + (k % 2) * 6, 4, 4)
              d(c.steel, X - 1, 20 + j * 14 + (k % 2) * 6, 3)
            }
          disk(c.steel, toe, 89, 23, 3)
          disk(c.iron, toe, 89, 17, 2)
          b.d(c.sage, toe, 89, 2, 1)
          for (let i = -1; i <= 1; i++) line(c.sage, toe + i * 4, 85, toe + i * 4 + 3 * direction, 90)
        }
      }
      for (let i = a; i < z; i++) {
        const u = w.surface(i)
        const h =
          6 +
          (0.5 + 0.5 * cos((PI * (i - x)) / 128)) * 18 +
          55 * Math.sqrt(Math.max(0, 1 - ((i - x) / 128) ** 2))
        const j = (i - x + 132) % 44
        const top = u + 8 + abs(j - 22) * 0.29
        d(c.ink, i, u, 1, h + 4)
        d(c.pine, i, u, 1, h)
        d(c.sage, i, u, 1, 4)
        if (j > 2 && h > 23) {
          const len = Math.max(1, Math.min(u + h - top - 4, 34 - abs(j - 22) * 0.64))
          d(c.dark, i, top, 1, len)
          d(c.iron, i, top, 1, len * 0.68)
          d(c.steel, i, top, 1, 2)
        }
        if (sin(i * 0.73) > 0.12) d(c.pine, i, u - 2, 1, 2)
      }
      break
    }
    case 'reed':
      for (const x of [a + 17, z - 19]) {
        const y = w.surface(x),
          floor = w.site.floor.surface(x)
        line(c.dark, x, y, x - 7, floor + 6, 5)
        line(c.pine, x + 1, y, x - 6, floor + 6, 2)
        for (let k = 0; k < 4; k++) {
          const v = y + (floor - y) * (0.16 + k * 0.21)
          d(c.sage, x - k - 2, v, 6, 2)
          line(c.pine, x - k, v, x - k + 18 * sin(x + k), v - 22, 2)
        }
      }
      lineOf(b, c.dark, a, w.surface(a) + 4, z, w.surface(z) + 4, 27, 2)
      for (let i = a; i < z; i += 7) d(c.pine, i, w.surface(i), 6, 6 + 6 * abs(sin(i)))
      break
    case 'paper':
      for (let x = a; x < z; x += 22) {
        const q = Math.min(x + 22, z),
          p = w.surface(x),
          h = w.surface(q)
        hull(b, c.ice, [
          [x, p],
          [q, h],
          [q - 9, h + 21],
        ])
        hull(b, c.steel, [
          [x, p],
          [q - 9, h + 21],
          [q - 10, h + 6],
        ])
      }
      break
    case 'star': {
      const X = w.site.left
      const Y = w.site.highways.find((q) => q.left > z)
      if (Y) lineOf(b, c.steel + '99', z, w.surface(z), Y.left, Y.surface(Y.left), 9)
      const s = w.site.id === 'deadair'
      if (s) line(c.pine, m, y, m, w.site.floor.surface(m), 2)
      disk(c.dark, m, y + 8, 14, 12)
      disk(c.steel, m, y + 7, 11)
      disk(c.iron, m, y + 7, 9)
      disk(c.light, m, y + 7, 4)
      lineOf(b, c.ice, a, w.surface(a), z, w.surface(z), 12)
      halo(b.ctx, m, y + 7, 34, c.light)
      for (let i = 0; i < 6; i++) {
        const u = a + ((z - a) * i) / 6
        d(c.light, u, w.surface(u) + 5 + 8 * sin(t + i + X), 1, 2)
      }
      break
    }
    case 'glass':
      for (let u = a; u < z - 6; u += 12) {
        const y = w.surface(u)
        const height = 13 + 42 * abs(sin(u * 0.033))
        hull(b, c.iron, [
          [u, y],
          [u + 6, y + height],
          [u + 12, y],
        ])
        hull(b, c.steel, [
          [u, y],
          [u + 6, y + height],
          [u + 4, y],
        ])
        d(c.ice, u + 4, y + 4 + (height - 4) * (0.5 + 0.46 * sin(t + u * 0.1)), 2, 2)
      }
      break
    case 'velvet':
      for (let i = a; i < z; i++) {
        const u = i - a,
          h = w.surface(i)
        d(c.shade, i, h, 1, 35)
        if (u % 32 < 21 && z - i > 8) d(c.grain, i, h + 9, 1, 17)
        d(c.dark, i, h + 32, 1, 6)
        if (u % 42 < 15) d(c.ink, i, h + 38, 1, 4)
      }
      lineOf(b, c.iron, a, w.surface(a) + 41, z, w.surface(z) + 41, 0, 4)
      break
    case 'film':
      d(c.ink, a, y, z - a, 22)
      for (let i = a + 5; i < z - 9; i += 12) {
        d(c.ice, i, y + 3, 6, 3)
        d(c.ice, i, y + 16, 6, 3)
      }
      d(c.iron, a, y + 7, z - a, 8)
      break
    case 'net':
      for (const x of [a + 9, z - 8]) {
        line(c.dark, x, w.surface(x) - 74, x, w.site.floor.surface(x), 4)
        line(c.rope, x, w.surface(x) - 74, m, y, 1)
        disk(c.wood, x + 1, w.surface(x) - 74, 5)
      }
      for (let x = a + 9; x < z - 9; x += 9) line(c.grain, x - 8, w.surface(x), x + 6, w.surface(x) + 19)
      lineOf(b, c.wood, a, w.surface(a) + 4, z, w.surface(z) + 4, 23, 2)
      break
    default:
      for (const x of [a + 9, z - 15]) {
        const h = w.surface(x)
        line(c.ink, x, h, x + (x < m ? 25 : -25), h + 26, 4)
        if (w.style === 'iron' || w.trail !== 'The Missing House' || x < w.site.left + 5530) {
          const v = w.site.floor.surface(x)
          d(c.dark, x, h, 7, v - h)
          d(c.iron, x + 1, h, 3, v - h)
        }
      }
      for (let i = a + 5; i < z - 4; i += 9) d(c.steel, i, w.surface(i) + 5, 4, 3)
  }
  const spring =
    g.flex?.w === w && !g.reduced
      ? Math.exp(-8 * (g.time - g.flex.at)) * sin((g.time - g.flex.at) * 30) * 6
      : 0
  for (let i = a; i < z; i++) {
    const y = w.surface(i) + spring * sin((PI * (i - a)) / (z - a))
    d(c.ink, i, y - 1, 1, 6)
    d(w.spring ? c.sage : c.rim, i, y, 1, 2)
    if (w.spring && (i - a) % 12 < 4) d(c.light, i, y, 1, 3)
  }
  if (w.spring)
    for (let i = -1; i <= 1; i++) {
      const x = m + i * 13
      line(c.grain, x - 4, y + 10, x, y + 6, 2)
      line(c.grain, x, y + 6, x + 4, y + 10, 2)
    }
}

function missing(b, c, s, t, g) {
  const { d, disk } = b
  const l = s.left,
    a = l + 5537,
    z = l + 5886
  const back = g.finds.has('house')
  if (back) {
    d(c.dark, a, -423, z - a, 412)
    d(c.iron, a + 24, -396, z - a - 45, 360)
    for (let k = 0; k < 4; k++)
      for (let i = 0; i < 4; i++) {
        const x = a + 50 + i * 70,
          y = -367 + 72 * k
        d(c.dark, x - 5, y - 8, 49, 56)
        d(c.ink, x, y, 40, 43)
        const lit = (k + i) % 3 === 1 || (g.finds.has('homecoming') && i === 2)
        if (lit) {
          d(c.grain, x + 3, y + 4, 34, 35)
          if (i === 1) {
            const X = x + 19 + 9 * sin(t * 0.6)
            disk(c.shade, X, y + 21, 7)
            disk(c.shade, X, y + 35, 9, 10)
          }
        }
        d(c.dark, x + 17, y, 4, 40)
        d(c.dark, x, y + 19, 40, 3)
        d(c.iron, x - 3, y + 43, 47, 4)
      }
    for (const u of [a + 22, a + 189, z - 45]) {
      d(c.dark, u, -469, 22, 48)
      d(c.iron, u - 3, -470, 28, 7)
    }
    hull(b, c.dark, [
      [a - 9, -419],
      [a + 176, -468],
      [z + 12, -418],
    ])
    d(c.ink, l + 5720, -165, 64, 128)
    disk(c.ink, l + 5752, -165, 32)
    if (g.finds.has('homecoming')) {
      const X = l + 5753
      for (const dir of [-1, 1]) {
        b.d(c.wood, X + 22 * dir - 7, -161, 15, 51)
        b.d(c.light, X + 22 * dir - 4, -153, 9, 22)
      }
      b.disk(c.light, X, -159, 7)
      halo(b.ctx, X, -154, 58, c.light)
    }
    halo(b.ctx, l + 5750, -144, 53, c.grain)
  }
  // Clothes stay dry inside the absent wall. A pair of socks only
  // appears once there is someone home to hang them out.
  const from = l + 5838
  const across = 75
  const lineY = (dx) => -347 + 22 * (dx / across) + 31 * (dx / across) * (1 - dx / across)
  lineOf(b, c.steel, from, lineY(0), from + across, lineY(across), 7.75)
  for (const dx of [5, 23]) {
    const x = from + dx
    for (let j = 0; j < 14; j++) {
      const color = dx < 18 ? c.steel : c.shade
      d(color, x + j, lineY(dx + j), 1, 17 + 2 * sin(j * 0.4 + t * 2 + dx))
    }
    for (const j of [1, 11]) d(c.wood, x + j, lineY(dx + j) - 2, 2, 5)
  }
  if (g.finds.has('homecoming')) {
    for (const dx of [42, 56]) {
      const X = from + dx,
        Y = lineY(dx),
        toe = 3 * sin(t * 2 + dx * 0.03)
      b.line(c.red, X, Y, X + toe, Y + 11, 6)
      d(c.red, X + toe, Y + 10, 10, 5)
      d(c.cloth, X, Y + 1, 6, 2)
      d(c.wood, X + 1, Y - 3, 2, 5)
    }
  }
  for (let i = 0; i < 111; i++) {
    const x = a - 36 + ((i * 157) % 428)
    const roof = -468 + abs(x - a - 176) * 0.28
    const y = -660 + ((i * 77 + t * 169) % 619)
    const v = x >= a && x <= z ? roof : s.floor.surface(x)
    if (y < v) b.line(c.ice + '90', x, y, x, y + 6)
    if (x >= a && x <= z) d(c.steel, x, roof, 3, 1)
  }
  if (!back)
    for (const w of s.highways) {
      if (w.secret !== 'house' || w.left < a) continue
      const u = (w.right - w.left - 19) * (0.5 + 0.44 * sin(w.left))
      const x = w.left + u,
        y = w.surface(x)
      for (let j = 0; j < 6; j++) {
        const h = (j * 17 + t * 122 + w.left) % 89
        d(c.ice + 'bb', x + 4 * j, y - h, 1, Math.min(6, h))
        if (h < 13) d(c.ice, x + j * 4 + h * 0.5, y - h * (13 - h) * 0.09)
      }
      b.line(c.steel, x - 6, y, x + 25, y)
      d(c.ice, x + 2, y + 1, 3, 1)
    }
  for (const x of [a - 7, z + 7]) {
    const y = s.floor.surface(x)
    for (let k = 0; k < 19; k++)
      d(c.ice + 'af', x + 2 * sin(k), y - ((t * 160 + 21 * k) % (y + 413)), 1, 9)
  }
}
function strip(b, c, s, t, g) {
  const x = s.left + 2586
  const on = g.finds.has('splice')

  const a = x + 282,
    v = -60
  for (let i = 0; i < 24; i++) {
    const u = (((Math.floor(t * 6) + i) % 24) * PI) / 12
    if (i % 6 === 0) continue
    b.line(
      c.iron,
      a + 108 * cos(u),
      v + 108 * sin(u),
      a + 108 * cos(u + 0.23),
      v + 108 * sin(u + 0.23),
      7,
    )
    if (i % 3 === 0) b.line(c.iron, a, v, a + 108 * cos(u), v + 108 * sin(u), 4)
  }
  b.disk(c.steel, a, v, 22)
  b.disk(c.dark, a, v, 14)
  if (!on)
    for (const w of s.highways) for (let i = w.left; i < w.right; i += 13) b.d(c.steel, i, w.top, 7)
}
function fox(b, c, w, t, g) {
  const d = b.d
  const { ctx } = b
  const offset = g.fox?.offset ?? 47
  const pace = !g.reduced && g.fox?.running ? offset * 0.24 : 0
  const dir = g.fox?.dir ?? 1
  const x = w.left + offset,
    y = round(w.surface(x))
  ctx.save()
  ctx.translate(round(x), y)
  ctx.scale(dir, 1)
  ctx.translate(-x, -y - round(2 * abs(sin(pace))))
  const red = '#bd5244'
  limb(b, red, [
    [x - 4, y - 9, 3],
    [x - 17, y - 8, 5],
    [x - 25, y - 14 + sin(t) * 2, 2],
  ])
  b.disk(c.cloth, x - 25, y - 14 + 2 * sin(t), 3)
  for (const side of [-1, 1]) {
    const u = x + side * 6
    b.line(c.ink, u, y - 9, u + side * 4 * sin(pace), y - 2 + 2 * abs(sin(pace)), 3)
  }
  b.disk(red, x, y - 10, 11, 6)
  b.disk(red, x + 9, y - 17, 7, 6)
  hull(b, red, [
    [x + 3, y - 17],
    [x + 4, y - 29],
    [x + 11, y - 21],
    [x + 14, y - 27],
    [x + 16, y - 13],
  ])
  d(c.cloth, x + 8, y - 16, 12, 4)
  d(c.ink, x + 19, y - 16, 2, 2)
  d(c.ink, x + 11, y - 20, 2, t % 4 > 3.83 ? 1 : 3)
  ctx.restore()
}

export function skyline(b, c, s, g, t, ox, W) {
  const inView = (x, r) => x >= ox - r && x < ox + W + r
  if (s.id === 'cloud' && inView(s.left + 2386, 695)) {
    // A distant, inverted counterpart of the street under the city.
    const lit = g.finds.has('return-light') || g.finds.has('zero')
    for (let i = 0; i < 23; i++) {
      const x = s.left + 1802 + 51 * i,
        y = -651 - 65 * cos(0.29 * i) - 24 * sin(i * 13)
      const L = 50 + round(127 * sin((PI * i) / 22))
      b.d(c.iron + 'b3', x, y - L, 52, L)
      hull(b, c.iron + 'b3', [
        [x, y],
        [x + 26, y + 31],
        [x + 51, y],
      ])
      if (i % 3 === 2) b.d(c.iron, x + 25, y + 14, 2, 42)
      for (let j = 0; j < 3; j++)
        for (let k = 1; k * 19 < L; k++) {
          b.d(
            lit && sin(i * 11 + j + k) > 0.1 ? c.light : c.dark + 'aa',
            x + 7 + j * 14,
            y - 19 * k,
            6,
            9,
          )
        }
    }
    for (let i = 0; i < 7; i++)
      b.disk(c.ice + '89', s.left + 1790 + 174 * i, -774 + 24 * sin(i + t * 0.3), 172, 54)
  }
  if (s.id === 'silent' && inView(s.left + 5750, 480)) missing(b, c, s, t, g)
  if (s.id === 'frames' && inView(s.left + 2850, 442)) strip(b, c, s, t, g)
  if (s.id === 'unfinished' && inView(s.left + 5830, 525)) {
    for (let i = 0; i < 3; i++)
      paper(
        b,
        { face: c.steel, glow: c.ice, lamp: c.light },
        s.left + 6237 - ((i * 318 + t * 70) % 950),
        -210 - i * 25 + 39 * sin(i + t),
        23 - 4 * i,
        t + i,
      )
  }
  for (const w of s.highways) {
    const pad = w.style === 'shell' ? 321 : w.style === 'orchard' ? 148 : 50
    if (w.left > ox + W + pad || w.right < ox - pad || (w.secret && !g.finds.has(w.secret))) continue
    platform(b, c, w, t, g)
  }
  for (const p of s.ropes)
    if (awake(g, p) && inView(p.x, 236)) {
      const held = g.swing?.p === p
      const x = held ? g.hero.x : p.x,
        y = held ? g.hero.y - 31 : p.y + p.r
      lineOf(b, c.ink, p.x - 126, p.y - 38, p.x + 126, p.y - 38, 38, 4)
      lineOf(b, c.wood, p.x - 126, p.y - 38, p.x + 126, p.y - 38, 38, 2)
      for (const dx of [-126, 126]) {
        const x = p.x + dx
        const end = s.highways.find((w) => w.left <= x && w.right >= x).surface(x)
        b.line(c.dark, x, p.y - 38, x, end - 1, 5)
        b.d(c.iron, x - 1, p.y - 38, 1, end - p.y + 37)
        for (const y of [p.y - 38, end - 9]) b.d(c.wood, x - 3, y, 7, 3)
      }
      b.disk(c.ink, p.x, p.y, 8)
      b.disk(c.grain, p.x, p.y, 5)
      b.line(c.ink, p.x - 1, p.y, x - 1, y, 4)
      b.line(c.rope, p.x, p.y, x, y, 2)
      b.disk(c.ink, x, y, 6)
      b.disk(c.light, x, y, 4)
      halo(b.ctx, x, y, 21, c.light)
    }
  if (s.foxBranch && inView(s.foxBranch.left + 98, 146)) fox(b, c, s.foxBranch, t, g)
  for (const v of s.breezes) if (awake(g, v) && inView(s.left + v.x, 105)) wind(b, c, s, v, t)
}
