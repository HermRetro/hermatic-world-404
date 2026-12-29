import { hull } from '../../lands/kit/behind/marks.js'
import { drift, speck } from '../../lands/kit/paint/raster.js'
import { blend } from './palettes.js'
import { halo } from './light.js'
import { spire, waterfall } from './craft.js'

const { sin, round, min, max, abs } = Math
const ink = '#10142d'

// Stagger two veins of differently sized prisms. The tip of one laps the
// broad shoulder of the next. All shelves tie back into the same fault.
function fault(y, side) {
  const n = (y + side * 17) / 71
  const i = Math.floor(n)
  const a = speck(i, side, 22)
  return round(155 + 23 * (a + (speck(i + 1, side, 22) - a) * (n - i)))
}

function ribs(b, r, at) {
  const landing = r.lookout.resting.top - r.cap.top
  for (const side of [-1, 1]) {
    const draw = (c, x, y, w) => b.d(c, side * x, y, side * w)
    // The innermost face breaks at the door to the lookout.
    for (let y = 0; y < r.height; y++) {
      const split = side === r.lookout.side && y <= landing
      if (split && y > landing - 90) continue
      const p = at(y)
      const spine = fault(y, side)
      const u = (y + side * 23) / 92
      const i = Math.floor(u)
      const phase = u - i
      const shoulder = min(phase * 3, (1 - phase) * 1.5)
      const base = max(0, 1 - (r.height - y) / 83)
      const broken = split ? min(1, (landing - y - 89) / 38) : 1
      const inside = max(141, spine - round((12 + shoulder * 13 + base * 8) * broken))
      const outside = min(201, spine + round((13 + 12 * drift(y / 29, side, 7) + 14 * base) * broken))
      const w = outside - inside + 1
      draw(ink, inside, y, w)
      if (w < 7) continue
      draw(p.near, inside + 2, y, w - 4)
      const face = round((w - 4) * (phase < 0.34 ? phase * 1.8 : (1 - phase) * 0.91))
      draw(p.mid, inside + 2, y, face)
      if (face > 5) draw(p.far, inside + 3, y, 1)
      if (phase < 0.72 && speck(i, side) > 0.21) {
        const crack = round((w - 4) * (1 - phase * 0.79))
        draw(ink, inside + crack + 1, y, 2)
        if (phase > 0.13) draw(p.mid, inside + crack + 3, y, 2)
      }
    }
  }
}

function shelf(b, p, a, z, y, height) {
  const center = (z + a) / 2
  const wide = z - a > 210
  const ice = blend(p.rim, p.light, 0.48)
  const powder = blend(p.rim, p.far, 0.33)
  const body = blend(p.mid, p.far, 0.41)
  const frost = max(0, 1 - (y / height) * 1.6)
  for (const s of wide ? [-1, 1] : [Math.sign(center)]) {
    const reach = wide ? 64 : center * s
    const root = fault(y + 29, s)
    const shoulder = (reach + root) * 0.5
    const facet = (color, points) =>
      hull(
        b,
        color,
        points.map(([x, h]) => [s * x, y + h]),
      )
    facet(ink, [
      [reach - 16, 6],
      [reach + 17, 5],
      [shoulder, 18],
      [root, 13],
      [root, 38],
      [shoulder, 28],
      [reach, 20],
    ])
    facet(p.near, [
      [reach - 8, 7],
      [reach + 16, 7],
      [shoulder, 19],
      [root, 15],
      [root, 33],
      [shoulder, 26],
      [reach, 18],
    ])
    facet(p.mid, [
      [reach, 8],
      [reach + 16, 8],
      [shoulder, 19],
      [root, 16],
      [shoulder, 23],
    ])
    facet(body, [
      [shoulder + 3, 19],
      [root, 15],
      [root - 11, 19],
    ])
  }
  // Fracture the underside into short, flat mineral faces. Keep the
  // bevel shallow so adjacent jumps retain a full silhouette of air.
  let depth = 12
  for (let i = a; i <= z;) {
    const end = min(z, i + round(17 + 19 * b.rnd()))
    const h = round((wide ? 14 : 11) + b.rnd() * 6)
    const shoulder = round(i + (end - i) * 0.44)
    hull(b, ink, [
      [i, y],
      [end, y],
      [end, y + h],
      [shoulder, y + h],
      [i, y + depth],
    ])
    hull(b, body, [
      [i, y],
      [end, y],
      [end, y + h - 3],
      [shoulder, y + h - 2],
      [i, y + depth - 2],
    ])
    hull(b, p.mid, [
      [i, y + depth - 2],
      [i, y + 4],
      [shoulder + 3, y + 4],
      [shoulder - 4, y + h - 3],
    ])
    b.line(p.far, shoulder - 2, y + h - 4, end, y + h - 4)
    if (end - i > 20) b.line(p.far, i + 3, y + depth - 4, shoulder - 1, y + 4)
    depth = h
    i = end + 1
  }
  // Snow collects in shallow pockets near the summit. Keep the
  // bright top a single pixel wide to avoid flashes on fast drops.
  for (let x = a; x <= z; x++) {
    const crust = round(1.25 + frost * 0.72 + drift(x / 15, y, 28) * 1.18)
    b.d(powder, x, y, 1, crust)
    b.d(ice, x, y)
    if (speck(x, y) > 0.82) b.d(p.light, x, y + crust - 1, 1, 2)
  }
}

// Recessed terraces collect snowmelt in the open cleft. Each stream
// has both a lip and a catch basin, offset to feed the next fall.
function scenery(b, r, height, at, animate) {
  const overlook = ((r.lookout.resting.top - r.cap.top) * height) / r.height
  for (const side of [-1, 1]) {
    let prev = null
    for (let i = 0; i < 6; i++) {
      const v = round((height - 314) * (0.13 + i * 0.15) + (side > 0 ? 0 : 53))
      const p = at((v * r.height) / height)
      const x = side * round(172 + 23 * sin(i * 1.7 + side))
      const tail = side * round(318 + 38 * sin(i))
      // Clear both the lower pool and the points hanging over the
      // lookout so they never crowd the end of the walk.
      const clearance = side === r.lookout.side ? abs(v - overlook) : height
      if (clearance < 148) {
        prev = null
        continue
      }
      const shade = blend(p.mid, p.far, 0.68)
      const lip = blend(p.far, p.rim, 0.42)
      const inner = x - 23 * side
      const tip = v + min(128, round(clearance * 0.4))
      hull(b, shade, [
        [inner, v],
        [tail, v - 49],
        [tail + 19 * side, v + 66],
        [x + 89 * side, tip],
        [x + 16 * side, v + 34],
      ])
      hull(b, p.mid, [
        [x + 33 * side, v + 17],
        [tail, v - 49],
        [x + 121 * side, v + 66],
        [x + 89 * side, tip],
      ])
      for (let j = 0; j < 4; j++) {
        const n = x + side * (48 + j * 32),
          h = 37 + round(77 * b.rnd())
        spire(
          b,
          { ...p, near: shade, mid: p.far, light: lip },
          n,
          v - 3 - j * 7,
          11 + b.rnd() * 19,
          h,
          side * (8 + j * 3),
        )
      }
      b.disk(shade, x + side * 29, v + 3, 58, 10)
      b.disk(lip, x + side * 29, v, 58, 6)
      b.disk(p.far, x + side * 29, v, 53, 4)
      if (prev) {
        const { u, y } = prev
        const w = side < 0 ? 13 : 21
        const spray = { ...p, light: blend(lip, p.light, 0.42) }
        animate((b, t) => waterfall(b, spray, u - w / 2, y, v, w, t), y - 6, v + 18)
      }
      prev = { u: x + side * 28, y: v }
    }
  }
}

// A split in the ridge admits one shaft of light. The buried face acts
// as a prism: bands spread apart across the spray at different angles.
function overlook(b, p, move) {
  const x = 521,
    y = -72
  const stone = blend(p.near, p.mid, 0.55)
  // Broken quartz points fold beneath the pools, so the suspended
  // ledge still has a silhouette from the path below.
  hull(b, stone, [
    [392, 75],
    [461, 48],
    [543, 5],
    [610, -34],
    [650, -77],
    [716, -74],
    [754, -30],
    [757, 48],
    [729, 98],
    [643, 110],
    [589, 88],
    [519, 112],
    [486, 89],
    [432, 98],
  ])
  for (const [a, v, w, h, k] of [
    [678, 5, 50, 165, 18],
    [574, 35, 27, 114, 34],
    [521, 46, 58, 211, -12],
    [456, 74, 31, 123, -28],
    [474, 64, 24, 98, 7],
  ]) {
    spire(b, p, a, v, w, h, k)
  }
  for (const [u, top, w, depth] of [
    [399, 77, 53, 21],
    [453, 63, 36, 48],
    [491, 40, 61, 85],
    [549, 33, 90, 68],
    [618, 2, 44, 116],
    [664, 18, 58, 98],
    [728, 5, 46, 92],
  ]) {
    const tip = u + w * 0.37
    hull(b, stone, [
      [u, top],
      [u + w, top - 12],
      [u + w, top + depth * 0.61],
      [tip, top + depth],
      [u, top + depth * 0.52],
    ])
    hull(b, p.mid, [
      [u, top],
      [u + w * 0.35, top + 7],
      [tip, top + depth],
      [u, top + depth * 0.52],
    ])
    hull(b, p.near, [
      [u + w * 0.35, top + 7],
      [u + w, top - 12],
      [u + w * 0.58, top + depth * 0.52],
    ])
  }
  const water = blend(p.far, p.rim, 0.49)
  for (const [v, w] of [
    [-77, 36],
    [89, 54],
  ]) {
    b.disk(p.mid, 689, v + 4, w, 9)
    b.disk(water, 689, v, w, 6)
    b.disk(p.far, 689, v, w - 6, 4)
  }
  const source = 369
  hull(b, p.light + '41', [
    [source - 5, -219],
    [source + 5, -219],
    [x + 7, y],
    [x - 4, y],
  ])
  b.line(p.light + 'a8', x, y, source, -219)
  const colors = ['#ffae97', '#ffe7af', '#92eadc', '#9dc6fa', '#c0afff']
  move((b, t) => {
    waterfall(b, p, 665, -76, 89, 48, t)
    halo(b.ctx, source, -219, 25, p.light)
    b.line(p.light, source, -225, source, -213)
    b.line(p.light, source - 4, -219, source + 4, -219)
    const angle = sin(t * 0.56)
    for (const [i, c] of colors.entries()) {
      const v = -76 + i * 17 + angle * 6
      const end = 680 + i * 6
      hull(b, c + '55', [
        [x, y - 1],
        [end, v - 4],
        [end, v + 4],
        [x, y + 1],
      ])
      b.line(c + 'b0', x, y, end, v)
      b.disk(c + '69', end, v, 5, 2)
      const u = 0.5 + 0.5 * sin(t * 0.82 + i)
      const a = x + u * (end - x),
        h = y + u * (v - y)
      b.d(c, a - 2, h, 5)
      b.d(c, a, h - 2, 1, 5)
    }
    halo(b.ctx, x, y, 37, p.light)
    b.disk(p.light, x, y, 3 + round(angle))
  })
}

function landing(b, p, x, y, u) {
  const colors = [p.light, p.rim, '#ade5fa']
  for (let i = 0; i < 10; i++) {
    const side = i % 2 ? 1 : -1
    const z = speck(i, y)
    const v = round(4 * u * (1 - u) * (4 + z * 11))
    b.d(colors[i % 3], x + side * (4 + u * (12 + z * 25)), y - v, 1, round(3 * (1 - u)))
  }
  halo(b.ctx, x, y + 4, round(18 * (1 - u)) + 1, p.light)
}
export const prism = { ribs, shelf, scenery, landing, overlook }
