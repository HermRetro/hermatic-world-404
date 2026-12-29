import { woodcut } from '../scenery/woodcut.js'
import { contour } from '@hermretro/hermatic-engine/physics/collision'
import { souvenir } from './souvenirs.js'
import { halo } from '../scenery/light.js'
import { lamp, note, lineOf } from './craft.js'
import { hull } from '../../lands/kit/behind/marks.js'
const { cos, sin, abs, round } = Math

// The first number is the local trigger. Points for a whole walk can
// describe a bowed wire, the spine of a leaf, or an uneven mineral vein.
/** @type {[string,number,string,string,number[][],number][]} */
const crossings = [
  [
    'unfinished',
    1639,
    'The Unsent Line',
    'Original sketch',
    [
      [1546, 1623, -151],
      [1657, 1716, -192],
      [1587, 1635, -237],
      [1442, 1556, -274],
      [1590, 1715, -321],
      [1754, 1818, -359],
      [1851, 2070, -384, 1910, -352],
    ],
    6,
  ],
  [
    'canopy',
    1977,
    'The Orchid Crown',
    'Orchid mantis',
    [
      [1855, 1927, -206],
      [1951, 2031, -249],
      [1873, 1929, -292],
      [1801, 1851, -334],
      [1892, 2066, -377, 1988, -391],
      [2095, 2160, -414],
      [2193, 2292, -456],
      [2334, 2411, -417],
      [2444, 2511, -366],
      [2539, 2603, -324],
    ],
    6,
  ],
  [
    'deadair',
    320,
    'The Long Wave',
    'Weather report',
    [
      [208, 290, 35],
      [321, 384, -10],
      [230, 284, -54],
      [131, 197, -101],
      [220, 301, -145],
      [333, 430, -190],
      [463, 677, -223, 570, -177],
      [723, 781, -225],
      [814, 884, -268],
    ],
    5,
  ],
  [
    'crystal-caverns',
    2987,
    'The Singing Vein',
    'Quartz heart',
    [
      [2647, 2710, 22],
      [2538, 2612, -25],
      [2428, 2503, -72],
      [2317, 2391, -34],
      [2205, 2287, -77],
      [2105, 2172, -116],
      [1977, 2066, -158],
      [2112, 2185, -201],
      [2218, 2422, -243, 2342, -250],
    ],
    8,
  ],
  [
    'still',
    1143,
    'Afterimage',
    'Second shadow',
    [
      [1217, 1306, 124],
      [1345, 1437, 81],
      [1224, 1313, 39],
      [1107, 1179, 3],
      [1206, 1274, -41],
      [1315, 1537, -86],
      [1582, 1643, -40],
      [1686, 1780, 0],
    ],
    5,
  ],
  [
    'blank',
    1056,
    'The First Page',
    'Letter to tomorrow',
    [
      [1097, 1156, 21],
      [1186, 1286, -26],
      [1317, 1402, -71],
      [1443, 1518, -115],
      [1543, 1659, -165],
      [1697, 1779, -208],
      [1807, 1891, -251],
      [1704, 1777, -293],
      [1562, 1660, -332],
      [1280, 1526, -370],
    ],
    9,
  ],
]

export const ways = []
export function connectSecrets(districts) {
  for (const [id, x, name, prize, steps, goal] of crossings) {
    const site = districts.get(id)
    const key = 'work-' + id + '-' + x
    const way = { site, name, prize, key, mark: 'path-' + id, signal: site.left + x, steps: [] }
    for (const [i, [a, z, y, b, v]] of steps.entries()) {
      const points = [[site.left + a, y]]
      if (b) points.push([site.left + b, v])
      points.push([site.left + z, y])
      const foot = contour(points, {
        site,
        trail: name,
        id: 'crossing-' + i,
        support: site.floor,
        secret: key,
      })
      way.steps.push(foot)
      site.path.geometry.push(foot)
    }
    way.goal = way.steps[goal]
    site.hidden = way
    ways.push(way)
  }
}

export function dormant(g, way) {
  if (!way || g.finds.has(way.key)) return false
  return g.finds.has(way.key + '-waiting')
}
export function illuminate(g) {
  const way = g.site.hidden
  if (!dormant(g, way) || g.room) return
  const { hero, beam } = g
  if (!beam || beam.at !== g.time || (beam.x - way.signal) * (beam.end - way.signal) > 0) return
  if (abs(hero.y - g.site.floor.surface(way.signal)) < 30) return way.key
}
export function secretAt(site, save, x) {
  const way = site?.hidden
  if (!way || !Array.isArray(save.finds) || !save.finds.includes(way.key)) return
  return way.steps.find(
    (w) => w.id === save.foot && w.trail === save.trail && x >= w.left && x <= w.right,
  )
}
function stalkX(w, y) {
  // Bend the crown under the left shoulder of the highest leaf.
  const u = Math.max(0, Math.min(1, 1 - (y - w.goal.top) / 65))
  const x = w.signal + 198 + 17 * sin(y * 0.03)
  return round(x + (w.goal.left + 11 - x) * u * u * (3 - 2 * u))
}

function orchid(b, c, x, y, t) {
  const { line, disk } = b
  const sway = round(1.6 * sin(t * 1.4))
  line(c.pine, x - 6, y, x + sway, y - 19, 3)
  for (const q of [-1, 1]) {
    disk(c.pine, x + q * 5, y - 4 + q, 7, 3)
    disk(c.sage, x + q * 6, y - 5 + q, 6, 2)
    disk('#673862', x + sway + q * 6, y - 20 + q, 6, 5)
    disk('#dc789a', x + sway + q * 6, y - 21 + q, 5, 4)
    disk('#ffb49f', x + sway + q * 3, y - 24, 3, 5)
  }
  disk('#b94668', x + sway, y - 18, 5)
  disk('#ffdb92', x + sway, y - 20, 3, 2)
}

export function byways(b, c, g, s, t, left, width) {
  const w = s.hidden
  if (!w) return
  const { d, disk, line } = b
  const lit = g.finds.has(w.key)
  const x = w.signal
  if (dormant(g, w)) {
    const y = s.floor.surface(x) - 20
    halo(b.ctx, x, y, 39, c.ice)
    hull(b, c.ice, [
      [x, y - 9],
      [x + 8, y + 7],
      [x - 8, y + 7],
    ])
    hull(b, c.iron, [
      [x, y - 5],
      [x + 5, y + 5],
      [x - 3, y + 5],
    ])
  }
  if (!lit) return
  const age = g.reduced ? 30 : g.time - (g.foundAt[w.key] ?? -30)
  const ground = (u) => s.floor.surface(u)
  const tree = s.id === 'canopy',
    wave = s.id === 'deadair'
  if (tree) {
    const root = x + 198
    const y = round(ground(root))
    // Carry the stem into the bank, including on its downhill side.
    for (let i = y + 36; i >= w.goal.top + 3; i--) {
      const v = stalkX(w, i)
      const r = round(4 + 7 * Math.min(1, (i - w.goal.top) / (y - w.goal.top)))
      d(c.ink, v - r - 1, i, 2 * r + 3)
      d(c.pine, v - r, i, 2 * r + 1)
      d(c.sage, v - r + 2, i, 2)
      d(c.iron, v + r - 2, i, 2)
    }
  }
  for (const [index, r] of w.steps.entries()) {
    const a = r.left,
      z = r.right,
      v = r.top
    const mid = round((a + z) / 2)
    if (a > left + width + 440 || z < left - 440) continue
    if (wave) {
      if (index % 2 || index === 6) {
        d(c.dark, mid - 3, v, 7, ground(mid) - v)
        d(c.iron, mid - 1, v, 2, ground(mid) - v)
      }
      if (index < 8) {
        const next = w.steps[index + 1]
        lineOf(b, c.iron, z, v, next.left, next.top, 17, 2)
      }
      disk(c.ink, mid, v, 5)
      disk(c.red, mid, v - 2, 3)
      if (cos(t * 5 - index) > 0.6) halo(b.ctx, mid, v - 5, 21, c.red)
    } else if (tree) {
      const root = x + 198
      const base = Math.min(ground(mid), v + 101)
      const tip = mid < root ? z - 7 : a + 7
      const u = mid < root ? 1 : -1
      const stem = index < 4 ? tip + u * 23 : stalkX(w, base)
      const y = index < 4 ? ground(stem) + 8 : base
      const joint = r.surface(tip) + 4
      const sag = Math.min(24, abs(tip - stem) * 0.18)
      lineOf(b, c.ink, tip - 3, joint, stem - 3, y, sag, 8)
      lineOf(b, c.pine, tip - 2, joint, stem - 2, y, sag, 6)
      lineOf(b, c.sage, tip - 1, joint, stem - 1, y, sag)
      disk(c.pine, stem, y, 5, 4)
      for (let j = a; j <= z; j++) {
        const level = r.surface(j)
        const l = (j - a) / (z - a)
        const depth = round(4 + sin(l * Math.PI) * 14 + sin(l * 34) * 1.4)
        d(c.ink, j, level, 1, depth + 1)
        d(j % 17 === 0 ? c.sage : c.pine, j, level, 1, depth - 2)
        if (depth > 7 && j % 5 < 3) d(c.steel, j, level + 5)
      }
      for (let i = 0; i < 5; i++) {
        const j = round(mid + (i - 2) * (z - a) * 0.13)
        line(c.iron, j, r.surface(j) + 12, j + u * 11, r.surface(j + u * 11) + 3, 2)
      }
      if (r === w.goal) orchid(b, c, mid + 31, r.surface(mid + 31), t)
    } else if (s.id === 'crystal-caverns') {
      const u = mid + sin(index * 11) * 24,
        y = ground(u)
      hull(b, c.iron, [
        [a, v],
        [z, v],
        [u + 24, y + 20],
        [u - 18, y + 20],
      ])
      hull(b, c.steel, [
        [a, v],
        [mid - 9, v],
        [u, y],
      ])
      line(c.ice, mid, v, u, y)
      for (let i = 0; i < 6; i++)
        disk(c.ice, u - 9 + sin(t + i) * 6, v + (y - v) * ((t * 0.26 + i / 6) % 1), 1)
    } else if (s.id === 'still') {
      d(c.ink, a, v, z - a, 32)
      d(c.steel, a + 3, v + 6, z - a - 6, 19)
      for (let j = a + 4; j < z - 2; j += 7) d(c.ice, j, v + 27, 4, 2)
      for (let j = a + 10; j < z - 8; j += 32) disk(c.iron, j, v + 14, 6)
    } else if (s.id === 'blank') {
      d(c.ink, a, v, z - a, 16)
      d(c.cloth, a, v + 3, z - a, 11)
      for (let i = 0; i < 4; i++) d(c.shade, a + 4 * i, v + 5 + i * 2, z - a - 7 * i)
      if (index === 9)
        for (let k = 0; k < 7; k++) note(b, c, mid + 77 * cos(t * 0.4 + k), v - 60 + 21 * sin(t + k))
    } else {
      line(c.steel, a, v + 38, z, v + 12)
      for (let j = a; j < z; j += 9) line(c.iron, j, v + 1, j - 8, v + 11)
      if (index === 6) {
        line(c.ice, a, v, a, v - 57)
        line(c.ice, z, v, z, v - 57)
        line(c.ice, a, v - 57, mid, v - 107)
        line(c.ice, z, v - 57, mid, v - 107)
        for (let j = -1; j < 2; j++) d(c.grain, mid + j * 22, v - 54, 13, 24)
      }
    }
    for (let j = a; j <= z; j++) {
      const y = r.surface(j)
      d(c.ink, j, y, 1, wave ? 6 : 5)
      d(age < index * 0.13 ? c.ice : c.rim, j, y, 1, 2)
    }
    if (w.goal === r) {
      const y = r.surface(mid)
      const claimed = g.finds.has(w.mark)
      const rise = claimed ? 66 : 19
      for (let j = -2; j <= 2; j++) {
        const u = mid + sin(t + j) * 28
        disk(c.light, u, y - rise + 12 * cos(j * 4 + t), 2)
      }
      if (!claimed) {
        halo(b.ctx, mid, y - 15, 38, c.light)
        souvenir(b, c, w.prize, mid, y - 16, t)
      }
    }
  }
}

const sewn = new WeakMap()
function envelope(c) {
  if (sewn.has(c)) return sewn.get(c)
  const plate = woodcut(141, 169, 94, 70, 81)
  const { b } = plate
  const { d, disk } = b
  const x = 0,
    cy = 0
  for (let j = -78; j < 78; j++) {
    const r = round(64 * Math.sqrt(1 - (j / 78) ** 2) * (1 - Math.max(0, j / 144) ** 2))
    const row = cy + j
    d(c.ink, x - r - 2, row, 2 * r + 5)
    for (let i = -r; i <= r; i++) {
      const f = i / (r || 1)
      const q = Math.asin(f) * 4
      const panel = round(q * 1.45)
      const seam = abs(q * 1.45 - panel) > 0.439
      const shadow = f < -0.39 || j > 35
      const cloth = panel % 2 === 0
      const color = cloth ? (shadow ? c.wood : c.red) : shadow ? c.grain : c.cloth
      d(seam ? c.shade : color, x + i, row)
    }
  }
  for (let i = -4; i < 4; i++) {
    lineOf(b, c.ink, x + i * 14, cy + 8, x + (i + 1) * 14, cy + 8, 8, 2)
    disk(c.rope, x + i * 14, cy + 8, 2)
  }
  d(c.ink, x - 17, cy + 69, 35, 10)
  d(c.wood, x - 16, cy + 71, 33, 4)

  const stamp = plate.finish()
  sewn.set(c, stamp)
  return stamp
}
export function skyway(b, c, g, left, width, t, bank) {
  const end = bank + 1200
  if (!g.finds.has('signal') || left > end || left + width < 4156) return
  const { line, disk, d } = b
  for (let x = 4180; x < end; x += 113) {
    if (x < left - 98 || x > left + width + 98) continue
    const u = x + 49 * sin(t * 0.7 + x * 0.03),
      v = -519 + 12 * sin(t + x * 0.2)
    const flap = sin(t * 4 + x) * 5
    for (const q of [-1, 1]) line(c.cloth, u, v, u + 8 * q, v - 3 + flap, 2)
  }
  if (left > 6500 || left + width < 6050) return
  // Two stitched envelopes suspend a mail scow. Every cable runs
  // through a real eye on the hull, above the top of the grain mill.
  const y = -458
  for (const side of [-1, 1]) {
    const x = 6260 + side * 115
    const cy = round(-595 + 4 * sin(t + side * 2))
    for (const k of [-1, 1]) {
      line(c.ink, x + k * 49, cy + 31, x + k * 31, y + 4, 3)
      line(c.rope, x + k * 49, cy + 31, x + k * 31, y + 4)
    }
    b.ctx.drawImage(envelope(c), x - 70, cy - 81)
    for (const k of [-1, 1]) line(c.shade, x + k * 14, cy + 75, x + k * 14, y, 3)
    lamp(b, c, x, cy + 96)
  }
  for (let i = -169; i <= 169; i++) {
    const x = 6261 + i,
      h = round(6 + 34 * (1 - (i / 169) ** 4))
    d(c.ink, x, y, 1, h)
    for (let j = 3; j < h - 3; j++)
      d((j + round(abs(i) ** 3 / 210000)) % 6 === 0 ? c.dark : c.shade, x, y + j)
    d(c.rim, x, y, 1, 2)
    if (i % 16 === 0) d(c.rope, x, y + 3, 2, 2)
  }
  for (let i = -4; i <= 4; i++) {
    const x = 6260 + i * 31
    disk(c.ink, x, y + 18, 7)
    disk(c.grain, x, y + 18, 5)
    disk(c.iron, x, y + 18, 4)
    d(c.ice, x - 2, y + 15, 3, 2)
  }
  for (const q of [-1, 1]) {
    lineOf(b, c.wood, 6260 + q * 157, y - 23, 6260 + q * 42, y - 23, 9, 2)
    d(c.dark, 6260 + q * 157, y - 28, 4, 28)
    lamp(b, c, 6260 + q * 157, y - 29)
  }
  disk(c.ink, 6260, y - 43, 22, 17)
  disk(c.red, 6260, y - 43, 19, 15)
  d(c.ink, 6238, y - 43, 45, 43)
  d(c.red, 6241, y - 43, 39, 40)
  d(c.rope, 6245, y - 47, 31, 3)
  d(c.ink, 6245, y - 42, 31, 6)
  note(b, c, 6260, y - 23)
  if (g.finds.has('flight'))
    for (let i = 0; i < 13; i++) {
      const a = (i * 0.071 + t * 0.115) % 1
      const u = 6260 + 373 * sin(2.9 * a) * (i % 2 ? 1 : -1),
        v = y - 48 - 172 * a
      note(b, c, u, v)
      for (const q of [-1, 1]) line(c.cloth, u + q * 7, v, u + q * 19, v + sin(i + t * 6) * 10, 3)
    }
}
