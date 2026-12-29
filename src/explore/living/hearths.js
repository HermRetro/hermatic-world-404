import { limb } from '../../lands/kit/behind/marks.js'
import { woodcut } from '../scenery/woodcut.js'
import { halo } from '../scenery/light.js'
import { lineOf } from '../life/craft.js'

const { round, abs, sin, cos, sqrt, min, max } = Math
const ink = '#18152a',
  shade = '#342038',
  brick = '#71354a',
  clay = '#995354',
  rim = '#cf815d',
  amber = '#ffb954',
  light = '#ffebac',
  leaf = '#719055',
  moss = '#434c4c'

// A family of field moles. The youngest follows the sound through loose
// clay. The older ones have brass miners' lamps and apron clasps.
export function kit(b, x, y, dir, t, moving, adult = false) {
  const { d, disk } = b
  const bob = moving ? round(abs(sin(10 * t)) * 2) : 0
  const step = moving ? round(sin(10 * t) * 3) : 0
  const h = y - 9 - bob - (adult ? 4 : 0)
  const coat = adult ? '#684054' : '#a86658'
  for (const i of [-1, 1]) {
    const foot = x + 5 * i + step * i
    disk(ink, foot, y - 2, 5, 2)
    disk(clay, foot + dir, y - 3, 3, 1)
  }
  disk(ink, x, h, 14, adult ? 12 : 9)
  disk(coat, x, h - 1, 12, adult ? 10 : 7)
  disk('#c38268', x + 3 * dir, h + 2, 7, 4)
  const head = h - (adult ? 10 : 4)
  disk(ink, x + 3 * dir, head, 11, 9)
  disk(coat, x + 3 * dir, head - 1, 9, 7)
  disk(ink, x + 13 * dir, head + 2, 5, 3)
  disk('#d58279', x + 14 * dir, head + 1, 3, 2)
  disk(ink, x + 7 * dir, head - 1, 2, 2)
  if (cos(t * 2 + x * 0.003) < 0.985) d(light, x + 7 * dir, head - 2, 1, 2)
  const paw = x - 3 * dir - step
  disk(ink, paw, h + 1, 5, 4)
  disk('#c38564', paw, h, 4, 3)
  for (let j = 0; j < 3; j++) d('#e5ad79', paw - 2 + j * 2, h + 1, 1, 2)
  if (adult) {
    d(brick, x - 9, head + 7, 21, 3)
    disk(ink, x + dir, head - 8, 10, 6)
    disk('#696549', x + dir, head - 8, 9, 4)
    d('#b38c54', x - 10, head - 8, 24, 2)
    disk(ink, x + 7 * dir, head - 10, 4)
    disk(amber, x + 7 * dir, head - 10, 2)
    d(light, x + 7 * dir, head - 11, 1, 2)
  }
}

export function basket(b, x, y, t) {
  const { d, disk } = b
  const u = x + round(sin(t) * 2)
  b.line(ink, x, y, u, y + 13, 2)
  disk(ink, u, y + 23, 9, 13)
  disk(moss, u, y + 21, 7, 10)
  disk(leaf, u, y + 22, 6, 9)
  disk(amber, u, y + 24, 5, 7)
  disk(light, u - 1, y + 23, 2, 4)
  d(ink, u - 8, y + 13, 17, 3)
  d(rim, u - 7, y + 13, 13, 1)
  halo(b.ctx, u, y + 24, 36, amber)
}

function vent(b, x, y, r, on) {
  const { d, disk } = b
  disk(ink, x, y, r + 5)
  disk(clay, x, y, r + 3)
  disk(shade, x, y, r)
  disk(on ? amber : '#634454', x, y, r - 2)
  if (on) disk(light, x - 1, y - 3, r - 5)
  d(ink, x - 1, y - r, 3, r * 2)
  d(ink, x - r, y - 1, r * 2, 3)
  d(ink, x - r - 3, y + r, r * 2 + 7, 5)
  d(rim, x - r - 1, y + r, r * 2 + 2, 1)
}

// Rooms are open sections through clay. A separate shell of packed loam
// follows the curve of each vault and runs into the supports below.
function alcove(b, x, y, r, h, on) {
  const { d } = b
  for (let i = -r; i <= r; i++) {
    const z = round(h * (0.23 + 0.77 * sqrt(1 - (i / r) ** 2)))
    d(ink, x + i, y - z - 6, 1, z + 9)
    d(brick, x + i, y - z - 2, 1, z + 3)
    d(clay, x + i, y - z, 1, 6)
    if (i % 17 !== 0) d('#b37362', x + i, y - z, 1, 2)
    if (abs(i) > r - 10) continue
    const v = round((h - 12) * (0.21 + 0.79 * sqrt(1 - (i / (r - 9)) ** 2)))
    d(ink, x + i, y - v - 3, 1, v + 4)
    d(on ? '#582d3c' : '#2e1d35', x + i, y - v, 1, v)
    for (let j = 12; j < v; j += 12) {
      d(shade, x + i, y - j, 1, 2)
      if ((i + (round(j / 12) % 2) * 12) % 25 === 0 && j + 12 < v) d(shade, x + i, y - j - 12, 1, 12)
    }
    if (abs(i) > r - 16) d(ink, x + i, y - v, 1, v)
  }
}

function oven(b, x, y, on) {
  const { d, disk } = b
  d(ink, x - 22, y - 39, 44, 39)
  d(brick, x - 19, y - 37, 38, 36)
  for (let k = 0; k < 4; k++) d(shade, x - 19, y - 6 - 8 * k, 38, 2)
  disk(ink, x, y - 10, 12, 14)
  d(ink, x - 12, y - 10, 25, 10)
  disk(on ? clay : shade, x, y - 9, 9, 9)
  d(ink, x - 25, y - 41, 50, 6)
  d(rim, x - 23, y - 40, 45)
  disk(ink, x, y - 49, 16, 10)
  disk(moss, x, y - 50, 14, 8)
  d(ink, x - 17, y - 58, 35, 5)
  d(leaf, x - 15, y - 57, 31)
  disk(ink, x, y - 59, 4)
}

function root(b, points) {
  limb(b, ink, points, 3)
  limb(b, '#412237', points)
  limb(
    b,
    '#653447',
    points.map(([x, y, r]) => [x - r * 0.48, y, r * 0.22]),
  )
}

function shelf(b, x, y, w) {
  for (let i = 0; i < w; i += 15) {
    const u = x + i
    const h = round(8 + 4 * sin(i))
    b.d(ink, u - 1, y - h - 3, 13, h + 3)
    b.d(i % 2 ? clay : moss, u + 1, y - h, 9, h)
    b.d(rim, u, y - h - 3, 11, 3)
  }
  b.d(ink, x - 5, y, w + 9, 5)
  b.d(clay, x - 3, y, w + 5, 2)
}

function buried(b, c) {
  // Ragged clay conceals the high ledges. No flat lit tread until
  // collision is present. The one crack in the bank runs to the bell.
  const { d, line, disk } = b
  for (let i = 2080; i < 2724; i++) {
    const y =
      -238 -
      max(0, (2182 - i) * 1.6, (i - 2621) * 1.6) +
      round(14 * sin(i * 0.03) + 7 * cos(i * 0.11) + sin(i * 0.84))
    const edge = y + max(0, 68 - abs(i - 2536) * 0.63)
    d(c.ink, i, -422, 1, 422 + edge)
    d(c.stone, i, edge, 1, 8)
    if (i % 16 < 6) d(c.face, i, edge + 2, 1, 5)
    d(c.deep, i, edge - 33 - 7 * sin(i * 0.15), 1, 13)
  }
  for (const dir of [-1, 1]) {
    let x = 2536
    for (let i = 0; i < 7; i++) {
      const u = x + dir * (4 + 6 * cos(i * 8))
      line(c.stone, x, -176 - i * 11, u, -187 - i * 11, 3)
      x = u
    }
  }
  for (let i = 0; i < 5; i++) disk(c.stone, 2511 + i * 13, -166 - 4 * cos(i), 6, 4)
}

function foundations(b, c, opened, lit) {
  const { d, line } = b
  // The original ledges are the three permanent lower sills.
  for (const [x, z, y] of [
    [2008, 2150, -42],
    [2188, 2380, -83],
    [2412, 2611, -125],
    [2642, 2804, -92],
  ]) {
    for (const [u, s] of [
      [x + 13, 1],
      [z - 13, -1],
    ]) {
      d(ink, u - 5, y, 11, 316)
      d(shade, u - 2, y, 5, 316)
      line(ink, u - 3, y + 38, u + 32 * s, y, 7)
      line(shade, u - 2, y + 37, u + 32 * s, y, 4)
    }
  }
  root(b, [
    [2660, -395, 20],
    [2678, -258, 13],
    [2667, -179, 21],
    [2680, -41, 33],
    [2633, 146, 49],
  ])
  root(b, [
    [2106, -409, 18],
    [2122, -267, 12],
    [2114, -201, 23],
    [2140, -43, 35],
    [2094, 112, 36],
  ])
  if (opened)
    root(b, [
      [2457, -383, 11],
      [2470, -320, 8],
      [2450, -226, 28],
      [2474, -116, 31],
      [2457, 176, 41],
    ])
  // The cold seed larder runs down into the floor.
  alcove(b, 2338, 135, 93, 172, lit)
  vent(b, 2303, 16, 14, lit)
  // A pair of drying racks follows the slope above the larder.
  for (let j = 0; j < 2; j++) {
    const x = 2340 + j * 28,
      y = 12 + j * 23
    d(ink, x, y, 28, 4)
    d(rim, x + 2, y, 24, 1)
    for (let i = 0; i < 3; i++) {
      const a = x + 4 + i * 9
      d(ink, a, y + 4, 2, 9)
      b.disk(brick, a, y + 15, 4, 7)
      b.disk(i === j ? leaf : clay, a - 1, y + 14, 2, 6)
    }
  }
  alcove(b, 2578, 164, 96, 122, lit)
  for (const u of [-36, 0, 36]) vent(b, 2578 + u, 86 + abs(u) * 0.38, 12, lit)
  // The nursery under the street. A pair of clay planters cradles
  // the same small lamps as the finished baskets above ground.
  for (const u of [2517, 2626]) {
    d(ink, u - 16, 153, 32, 11)
    d(brick, u - 13, 154, 26, 10)
    d(rim, u - 15, 153, 30, 2)
    for (let i = -1; i <= 1; i++) {
      const x = u + i * 9,
        y = 128 + abs(i) * 8
      line(ink, x, y, u + 3 * i, 152, 3)
      line(moss, x, y, u + 3 * i, 152, 1)
      b.disk(moss, x, y, 5, 8)
      b.disk(lit ? amber : leaf, x, y, 3, 6)
      if (lit) b.disk(light, x - 1, y - 1, 1, 3)
    }
  }
  alcove(b, 2292, -83, 80, 92, lit)
  shelf(b, 2245, -122, 48)
  vent(b, 2329, -134, 12, lit)
  alcove(b, 2731, -92, 68, 85, lit)
  oven(b, 2754, -92, lit)
  vent(b, 2700, -133, 11, lit)
  if (!opened) {
    buried(b, c)
    return
  }
  // The kitchen opposite a lampwright's bench. The ceramic flue also
  // supports the lip of the opposite balcony.
  d(ink, 2561, -170, 48, 45)
  d(brick, 2565, -167, 40, 43)
  for (let i = 0; i < 4; i++) {
    d(shade, 2565, -164 + i * 10, 40, 2)
    d(shade, 2576 + (i % 2) * 16, -164 + i * 10, 2, 10)
  }
  line(ink, 2606, -138, 2632, -169, 7)
  line(brick, 2606, -139, 2632, -169, 3)
  alcove(b, 2617, -169, 57, 82, lit)
  // A row of cut glass bulbs on the lampwright's bench.
  d(ink, 2576, -190, 69, 5)
  d(brick, 2578, -190, 65, 2)
  for (const u of [2584, 2606, 2628]) {
    d(ink, u - 4, -196, 9, 6)
    b.disk(ink, u, -203, 7, 10)
    b.disk(lit ? amber : moss, u, -204, 5, 7)
    b.disk(lit ? light : leaf, u - 1, -205, 2, 3)
  }
  for (const u of [2580, 2636]) d(ink, u, -185, 5, 17)
  alcove(b, 2466, -214, 48, 100, lit)
  vent(b, 2466, -266, 16, lit)
  alcove(b, 2135, -214, 86, 110, lit)
  // Hood and chimney follow the kitchen vault. A line of small
  // terracotta tiles also separates its load-bearing arch from the soil.
  d(ink, 2084, -303, 13, 20)
  d(brick, 2087, -302, 7, 19)
  for (let i = 0; i < 11; i++) {
    d(ink, 2082 - i, -286 + i, 17 + 2 * i, 1)
    d(brick, 2086 - i, -286 + i, 9 + 2 * i, 1)
  }
  d(clay, 2071, -276, 39, 2)
  for (let i = 0; i < 6; i++) {
    const a = 0.58 + i * 0.25
    b.disk(brick, 2135 + 81 * cos(a), -239 - 82 * sin(a), 4, 4)
  }
  oven(b, 2090, -214, lit)
  vent(b, 2154, -283, 16, lit)
  for (const [x, edge] of [
    [2073, -42],
    [2203, -83],
    [2450, -125],
    [2490, -125],
  ]) {
    d(ink, x - 5, -212, 11, edge + 212)
    d(shade, x - 3, -211, 7, edge + 211)
    d(brick, x - 2, -210, 2, edge + 210)
  }
  for (const [x, sign] of [
    [2224, -1],
    [2430, 1],
  ]) {
    d(ink, x - 5, -250, 11, 43)
    d(brick, x - 2, -248, 5, 40)
    line(ink, x - 3, -191, x + sign * 21, -214, 7)
    line(shade, x - 1, -191, x + sign * 21, -214, 4)
  }
}

const stamps = new Map()
export function colony(b, c, g, t, opened, joined, lit) {
  const key = +opened + 2 * Number(lit)
  if (!stamps.has(key)) {
    const image = woodcut(902, 622, 456, -1940, 428)
    foundations(image.b, c, opened, lit)
    stamps.set(key, image.finish())
  }
  b.ctx.drawImage(stamps.get(key), 1940, -428)
  kit(b, 2270 + round(18 * sin(t * 0.7)), -83, cos(t * 0.7) < 0 ? -1 : 1, t, true, true)
  kit(b, 2681, -92, 1, t, false)
  if (!opened) return
  if (joined) {
    lineOf(b, shade, 2224, -243, 2430, -243, 15, 2)
    lineOf(b, clay, 2224, -245, 2430, -245, 15)
  }
  if (lit) {
    for (const [x, y] of [
      [2090, -214],
      [2754, -92],
    ]) {
      for (let i = -1; i <= 1; i++)
        b.disk(i ? amber : light, x + i * 5, y - 6, 3, 6 + round(2 * sin(t * 5 + 2 * i)))
      halo(b.ctx, x, y - 17, 57, amber)
      for (let j = 0; j < 3; j++) {
        const u = (t * 0.45 + j / 3) % 1
        b.disk('#e9a07b30', x + sin(5 * u + t) * 5, y - 62 - u * 27, 2 + round(4 * u))
      }
    }
    const p = (t * 0.085) % 1
    const phase = min(1, max(0, (p < 0.5 ? p : 1 - p) * 2.8 - 0.18))
    const x = round(2131 + (2468 - 2131) * phase)
    const dir = p < 0.5 ? 1 : -1
    kit(b, x, -214, dir, t, phase > 0 && phase < 1, true)
    if (dir > 0) {
      const grip = x - 4 - (phase > 0 && phase < 1 ? round(sin(t * 10) * 3) : 0)
      b.line(ink, grip, -226, grip - 9, -225, 2)
      b.disk(ink, grip - 10, -220, 6, 6)
      b.disk(moss, grip - 10, -220, 5, 5)
      b.disk(amber, grip - 10, -220, 3, 4)
      b.disk(light, grip - 10, -221, 1, 2)
      halo(b.ctx, grip - 10, -220, 19, amber)
    }
    kit(b, 2620 + round(9 * sin(t)), -169, -1, t, false)
    for (const x of [2110, 2166, 2475, 2601]) {
      const y = x < 2240 ? -312 : x < 2500 ? -302 : -240
      halo(b.ctx, x, y, 36, amber)
    }
  } else {
    kit(b, 2126, -214, 1, t, false, true)
    kit(b, 2489, -214, -1, t, false)
  }
  if (!g.reduced) {
    const age = g.time - (g.foundAt['market-lamps'] ?? -12)
    if (age < 3) {
      const x = 2096 + age * 66
      for (let j = 0; j < 6; j++) b.disk(light, x + sin(j) * 10, -245 - age * 61 + j * 4, 1)
    }
  }
}

export function passage(b, c, a, z, y, bridge) {
  const { d } = b
  const w = z - a
  d(ink, a, y, w, bridge ? 7 : 13)
  d(bridge ? clay : brick, a, y + 2, w, bridge ? 3 : 6)
  d(c.lamp, a, y, w, 2)
  for (let u = a + 6; u < z - 3; u += bridge ? 11 : 18) {
    d(shade, u, y + 2, 2, 4)
    d(rim, u + 2, y + 3, 4)
  }
}
