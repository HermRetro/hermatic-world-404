import { hull, limb } from '../lands/kit/behind/marks.js'
import { drift } from '../lands/kit/paint/raster.js'
import { blend } from './scenery/palettes.js'
import { block, rooftop } from './outcrops.js'
import { overWater } from './footings.js'
import { pennant } from './scenery/near/workshop.js'
import { windpine } from './scenery/pinewood.js'
import { bark, cedar, sprig } from './scenery/boughs.js'

const { round, ceil } = Math
const ink = '#101327'
const stone = new Set(['twilight-ruins', 'observatory', 'edge', 'overflow'])
// A trunk is rooted in the bank. Each entry names where that same stem
// passes through the next walk, and the ends of its two supporting limbs.
// The gap between the trees in the Canopy stays open all the way up.
// prettier-ignore
const groves = {
  canopy: [
    [538, [754, 416, 926], [947, 784, 1092], [1051, 1026, 1094]],
    [1384, [1340, 1064, 1726], [1206, 1098, 1464], [1135, 1073, 1203]],
  ],
  'whispering-pines': [[468, [481, 414, 543]], [606, [608, 516, 841]]],
  ember: [[261, [349, 203, 487]], [807, [669, 554, 864]]],
}

// Fit a smooth line through the forks. The first and last points are the
// actual attachments and the intervening width follows the grain.
function curve(path) {
  const points = []
  for (let j = 1; j < path.length; j++) {
    const a = path[j - 2] ?? path[0],
      b = path[j - 1],
      c = path[j],
      d = path[j + 1] ?? c
    for (let i = 0; i < 5; i++) {
      const t = i / 5
      points.push(
        b.map(
          (v, k) =>
            v +
            (c[k] - v) * t * t * (3 - 2 * t) +
            0.5 * t * (1 - t) * ((c[k] - a[k]) * (1 - t) - (d[k] - v) * t),
        ),
      )
    }
  }
  points.push(path.at(-1))
  return points
}

// A flight is a single forked limb. Trace it from the actual trunk to
// the contact at each step. Shared elbows carry more than one twig.
function fork(wood, stem, flight, west) {
  const { deck, steps, side } = flight
  const trunk = curve(stem).reverse()
  const joint = (x, y, w) => [west + x, y, w]
  const start = (y, w) => {
    const [x, v] = trunk.find(([, v]) => v >= y) ?? trunk.at(-1)
    return [x, v, w]
  }
  function shoot(i, ...elbows) {
    const step = steps[i]
    const x = (step.left + step.right) / 2
    const y = round(step.top) + 6
    const width = step.right - step.left
    wood([...elbows, [x, y, 4], [x + side * (width * 0.4), y - 1, 1]])
  }
  switch (deck.trail) {
    case 'Bough Walk': {
      const shoulder = joint(463, -76, 21)
      const wrist = joint(365, -112, 16)
      const fork = joint(306, -106, 13)
      shoot(2, start(-42, 23), shoulder, wrist, fork, joint(245, -127, 7))
      shoot(3, fork, joint(257, -84, 11), joint(202, -79, 7), joint(170, -72, 4))
      shoot(1, wrist, joint(332, -136, 12), joint(323, -156, 8), joint(305, -165, 6))
      shoot(0, shoulder, joint(428, -129, 16), joint(417, -177, 12), joint(367, -202, 6))
      break
    }
    case 'Crown Crossing': {
      // The return route rises from the eastern trunk, over the
      // far end of the bough. All three tips share one curved limb.
      const elbow = joint(1419, -383, 15)
      const fork = joint(1510, -374, 11)
      shoot(2, start(-352, 18), joint(1363, -367, 16), elbow, fork, joint(1592, -368, 8))
      shoot(1, fork, joint(1547, -389, 8), joint(1573, -402, 6))
      shoot(0, elbow, joint(1451, -398, 11), joint(1486, -427, 8))
      break
    }
    case 'Treetop Landing':
      shoot(2, start(-481, 12), joint(910, -485, 9), joint(894, -494, 6))
      shoot(1, start(-507, 11), joint(960, -518, 8), joint(943, -541, 6))
      shoot(0, start(-557, 9), joint(998, -566, 8), joint(997, -581, 6))
      break
    case 'Pine Crown': {
      const bend = joint(759, 12, 16)
      shoot(1, start(38, 22), joint(682, 14, 19), bend, joint(834, -14, 13), joint(940, -9, 7))
      shoot(0, bend, joint(813, -37, 11), joint(858, -49, 8), joint(883, -66, 5))
      break
    }
    case 'Cinder Ridge': {
      const elbow = joint(224, 17, 13)
      shoot(1, start(31, 15), elbow, joint(180, 21, 10), joint(128, -2, 6))
      shoot(0, elbow, joint(209, -24, 10), joint(180, -53, 7))
      break
    }
  }
}

export function trees(b, p, site) {
  if (!groves[site.id]) return
  const { left, floor, walks } = site
  const pine = site.stops.find((s) => s.kind === 'vineway' && s === s.climb.bottom)
  const c = cedar(p)
  const paths = []
  function wood(knots) {
    const path = curve(knots)
    limb(b, ink, path, 2)
    paths.push(path)
  }
  for (const [index, [base, ...levels]] of groves[site.id].entries()) {
    let x = left + base
    let y = round(floor.surface(x))
    const highPine = pine && Math.abs(pine.x - x) < 35
    let width = highPine ? 35 : levels.length > 1 ? 26 : 17
    for (const dir of [-1, 1]) {
      const root = x + dir * (highPine ? 98 : 42)
      wood([
        [x, y - 26, width * 0.72],
        [x + dir * width, floor.surface(x + dir * width) - 11, highPine ? 16 : 10],
        [root, floor.surface(root) - 1, 2],
      ])
    }
    for (const [i, [stem, a, z]] of levels.entries()) {
      const tier = walks[i]
      const u = left + stem,
        v = round(tier.surface(u)) + 7
      const dx = u - x
      const height = y - v
      const last = i === levels.length - 1
      const next = last ? 4 : width * 0.71
      const forkX = x + dx * 0.68
      const forkY = v + height * 0.4
      const path = [
        [x, y, width],
        [x + dx * 0.22, y - height * 0.34, width * 0.87],
        [forkX, forkY, width * 0.78],
        [u - dx * 0.13, v + height * 0.15, width * 0.67],
        [u, v, next],
      ]
      wood(path)
      for (const tip of [left + a, left + z]) {
        if (Math.abs(tip - u) < width * 2.4) continue
        const reach = Math.sign(tip - u) * Math.min(144, Math.abs(tip - u))
        const join = (t, depth, radius) => {
          const at = u + reach * t
          return [at, tier.surface(at) + depth, radius]
        }
        wood([
          [forkX, forkY, width * 0.67],
          join(0.21, 34, width * 0.57),
          join(0.52, 21, width * 0.37),
          join(1, 9, 3),
        ])
      }
      for (const flight of site.steps)
        if (flight.deck === tier && flight.side === (index === 0 ? -1 : 1))
          fork(wood, path, flight, left)
      x = u
      y = v
      width = next
    }
  }
  // Fill all the forks together. No circular cap where two limbs join.
  for (const path of paths) limb(b, c.shade, path)
  for (const path of paths) {
    limb(
      b,
      c.wood,
      path.map(([x, y, r]) => [x - r * 0.33, y - r * 0.29, r * 0.41]),
    )
    for (let j = 1; j < path.length; j++) {
      const [x, y, r] = path[j - 1],
        [u, v, end] = path[j]
      const length = Math.hypot(x - u, y - v)
      if (length < 7) continue
      for (let n = 0; n < r * 0.16; n++) {
        const side = b.rnd() * 1.54 - 0.81
        const at = (t) => {
          const w = r + (end - r) * t
          return [
            x + (u - x) * t + (side * w * (y - v)) / length,
            y + (v - y) * t + (side * w * (u - x)) / length,
          ]
        }
        const start = b.rnd() * 0.75
        b.line(n % 3 ? c.grain : ink, ...at(start), ...at(start + 0.14 + b.rnd() * 0.21))
      }
    }
  }
  if (pine) windpine(b, () => p, pine.climb, true)
}

function bough(b, p, w, top) {
  const level = w.site.walks.indexOf(w) + 1
  const stems = groves[p.id].map((tree) => tree[level][0] + w.site.left)
  const depth = (x) => {
    const distance = Math.min(...stems.map((u) => Math.abs(x - u)))
    const tip = Math.min(1, (x - w.left) / 63, (w.right - x) / 63)
    return 6 + tip * (6 + 6 * drift(x / 42, level, 17) + 17 * Math.max(0, 1 - distance / 140))
  }
  for (const stem of stems) {
    for (const side of [-1, 1]) {
      const x = stem + side * round(69 + b.rnd() * 113)
      if (x > w.left + 22 && x < w.right - 22)
        sprig(b, cedar(p), x, top(x) + depth(x) - 6, side, 0.59 + b.rnd() * 0.44)
    }
  }
  bark(b, p, w.left, w.right, top, depth, w.left)
}

// Breaks between tilted beds let the distant range show through the pass.
// Each face follows the two actual routes above and below it.
function ridge(b, p, w, top, base) {
  const { d, rnd } = b
  const ice = p.id === 'frost'
  const basin = p.id === 'basin'
  const stripe = blend(p.near, p.far, ice ? 0.49 : 0.27)
  const shadow = blend(p.near, ink, 0.64)
  const face = blend(p.near, p.mid, 0.43)
  const width = w.right - w.left
  const arches = ceil(width / 440)
  const span = width / arches
  for (let x = w.left; x <= w.right; x++) {
    const v = top(x)
    const h = base(x) - v
    const striation = drift(x * 0.045, 1, p.seed)
    const i = (x - w.left) / span
    const u = i - Math.floor(i)
    const n = drift(x * 0.011, 5, p.seed)
    const gap = Math.abs(u - (0.51 + 0.04 * Math.sin(i * 1.74))) / (0.28 + 0.042 * n)
    const cap = 14 + 12 * striation
    const depth = gap >= 1 ? h : round(cap + (h - cap) * (0.08 + gap ** 3 * 0.92))
    d(shadow, x, v, 1, depth)
    if (basin && depth === h) foundation(b, p, w, x, base(x), 1)
    // Interleaved lighter wedges are under the snowy overhang.
    const grain = Math.abs((Math.abs(x + 5 * n) % 68) / 34 - 1)
    const peak = Math.abs((Math.abs(x + 25 * n) % 129) / 64.5 - 1)
    const high = 8 + grain * 53 + peak * 25
    d(face, x, v, 1, Math.min(depth - 3, high))
    d(p.near, x, v, 1, Math.min(depth - 1, high * (0.31 + n * 0.43)))
    if (depth > 86) {
      const scree = Math.min(depth - 1, 12 + 47 * n)
      d(ink + '78', x, v + depth - scree, 1, scree)
    }
    if (x % 17 === 0 && rnd() > 0.28) d(stripe, x, v + 6, 1, Math.min(depth - 12, 12 + 33 * n))
    d(stripe, x, v, 1, 8 + 5 * striation)
    d(p.mid, x, v + 4, 1, rnd() * 6)
    d(p.rim, x, v, 1, 2 + striation * 3)
    d(p.light, x, v)
    if (basin) {
      const seam = round(10 + 12 * drift(x / 72, 15))
      if (seam + 3 < depth) {
        d(shadow, x, v + seam, 1, 3)
        if (striation > 0.52) d(stripe, x, v + seam)
      }
    }
    if (ice && x % 17 === 0) {
      const length = 12 + rnd() * 20
      hull(b, stripe, [
        [x - 2, v + 7],
        [x + 3, v + 7],
        [x, v + length],
      ])
    }
  }
}

// The low road sometimes crosses the same void. Carry its taller pier
// through the gap to the valley floor instead of balancing it on planks.
function foundation(b, p, w, x, y, width) {
  const { site, support } = w
  if (support !== site.floor || !overWater(w, x)) return
  b.d(ink, x, y + 8, width, site.depth - y)
  if (width > 3) b.d(p.near, x + 1, y + 9, width - 2, site.depth - y)
}

function viaduct(b, p, w, top, base) {
  const { d } = b
  const count = round((w.right - w.left) / 183)
  const span = (w.right - w.left - 36) / count
  const stone = blend(p.near, ink, 0.42)
  for (let x = w.left; x <= w.right; x++) {
    const u = (x - w.left - 18) / span
    const width = Math.abs(u - round(u)) * span
    const pier = width < 14
    const a = Math.max(0, 1 - (width - 14) / (span / 2 - 14))
    const y = top(x)
    const depth = pier ? base(x) - y : 16 + round(63 * (1 - Math.sqrt(Math.max(0, 1 - a * a))))
    d(ink, x, y + 6, 1, depth - 6)
    d(stone, x, y + 6, 1, depth - 11)
    d(p.mid, x, y + depth - 5)
    if (pier) {
      foundation(b, p, w, x, base(x), 1)
      if (width > 8) d(p.near, x, y + 8, 1, depth - 9)
      if (width > 11) d(p.mid, x, y + 8, 1, depth - 9)
      for (let i = 20; i < depth; i += 13) d(ink, x, y + i)
      d(ink, x, y + 70, 1, 7)
      d(p.mid, x, y + 70, 1, 2)
    } else if (x % 19 === 0) d(ink, x, y + 9, 1, depth - 12)
  }
}

// Share exact window positions between the carriage bodies and their moving views.
const trains = new WeakMap()
export function carriages(deck) {
  if (!trains.has(deck)) {
    const length = deck.right - deck.left
    const count = ceil(length / 235)
    const span = Math.floor(length / count) - 5
    const train = Array.from({ length: count }, (_, i) => {
      const x = round(deck.left + (length * i) / count)
      const windows = []
      for (let n = 0; n < span - 36; n += 31) windows.push(x + 12 + n)
      return { x, span, windows }
    })
    trains.set(deck, train)
  }
  return trains.get(deck)
}

// A single sheet folded into a deep truss. Only the outer pleats reach
// the ground, leaving an open window on the paper sea from the low path.
function pleats(b, p, w, top, base) {
  const { d, line } = b
  const ridge = blend(p.mid, p.rim, 0.28)
  const edge = blend(ink, p.mid, 0.42)
  const bend = round((w.left + w.right) / 2)
  for (const dir of [-1, 1]) {
    const x = dir < 0 ? w.left : w.right
    const pier = x + dir * -13
    const hem = x - dir * 33
    const anchor = [pier, base(pier)]
    const nose = [x, top(x) + 3]
    const pin = [hem, top(hem) + 27]
    const fold = [x - dir * 90, top(x - dir * 90) + 11]
    hull(b, ink, [nose, [pier - dir * 7, base(pier)], anchor, fold])
    hull(b, p.near, [nose, anchor, pin])
    hull(b, edge, [pin, anchor, fold])
    line(p.mid, ...pin, ...anchor)
    line(ridge, ...nose, ...pin)
    // The legs meet the actual bed or pass under its timber rim.
    for (let u = pier - 5; u <= pier + 5; u++) {
      d(ink, u, base(u) - 10, 1, 10)
      d(p.mid, u, base(u) - 9, 1, 3)
      foundation(b, p, w, u, base(u), 1)
    }
    const step = (bend - x) / 4
    for (let i = 0; i < 4; i++) {
      const a = round(x + step * i),
        z = round(x + step * (i + 1))
      const tip = [z, top(z) + 27 - i * 3]
      hull(b, ink, [[a, top(a) + 3], [z, top(z) + 3], tip, [a, top(a) + 27 - i * 3]])
      hull(b, i % 2 ? edge : p.mid, [[a, top(a) + 7], [z, top(z) + 7], tip])
      line(ridge, a, top(a) + 8, ...tip)
    }
  }
}

function suspended(b, p, w, top, base) {
  const { d, line, disk } = b
  const bays = ceil((w.right - w.left) / 235)
  for (let i = 0; i <= bays; i++) {
    const x = round(w.left + 15 + ((w.right - w.left - 30) * i) / bays)
    const y = top(x)
    const lattice = p.id === 'deadair' || p.id === 'clockwork'
    const width = lattice ? 13 : 5
    const bottom = base(x)
    if (lattice) {
      for (let v = y + 8; v < bottom - 25; v += 25) {
        line(ink, x - width, v, x + width, v + 25, 3)
        line(p.near, x + width, v, x - width, v + 25, 2)
      }
    }
    for (const side of [-1, 1]) {
      const end = x + side * 36
      if (end > w.left && end < w.right) {
        line(ink, x + side * width, y + 40, end, top(end) + 5, 5)
        line(p.mid, x + side * width, y + 40, end, top(end) + 5)
      }
      const u = x + side * width
      for (let a = u - 3; a <= u + 3; a++) {
        d(a === u - 1 ? p.mid : ink, a, top(a) + 5, 1, base(a) - top(a) - 5)
        foundation(b, p, w, a, base(a), 1)
      }
    }
    d(ink, x - width - 5, y + 6, 2 * width + 11, 7)
  }
  if (p.id === 'frames') {
    // A length of damaged film pulled taut across a pair of guide rollers.
    for (let x = w.left; x <= w.right; x++) {
      const i = x - w.left
      d(ink, x, top(x) + 3, 1, 15)
      if (i % 16 > 3 && i % 16 < 12) d(p.far, x, top(x) + 9, 1, 5)
      d(p.mid, x, top(x) + 17)
    }
    for (const x of [w.left + 16, w.right - 16]) {
      const y = top(x) + 26
      disk(ink, x, y, 16)
      disk(p.mid, x, y, 13)
      disk(ink, x, y, 9)
      disk(p.far, x, y, 4)
      disk(p.rim, x, y, 1)
    }
  }
  if (p.id === 'sleeper') {
    const y = top(w.left)
    d(ink, w.left, y + 60, w.right - w.left, 8)
    d(p.mid, w.left, y + 60, w.right - w.left, 2)
    for (const { x, span, windows } of carriages(w)) {
      for (const dx of [15, 32, span - 32, span - 15]) {
        disk(ink, x + dx, y + 54, 7)
        disk(p.mid, x + dx, y + 54, 4)
        disk(p.near, x + dx, y + 54, 2)
      }
      d(ink, x, y + 4, span, 48)
      d(p.near, x + 3, y + 7, span - 6, 43)
      d(p.mid, x + 3, y + 40, span - 6, 2)
      for (const u of windows) {
        d(ink, u, y + 12, 23, 25)
        d(p.mid, u, y + 10, 22, 3)
        d(p.far, u - 1, y + 35, 25, 2)
      }
    }
  }
}

// Garden on the other side of the water. The same bright turf line
// curves along the underside of the turf and the lamps grow down.
function ceiling(b, p, w, top) {
  const { d, disk } = b
  const rock = blend(p.near, ink, 0.31),
    moss = blend(p.mid, p.rim, 0.38)
  for (let x = w.left; x <= w.right; x++) {
    const u = x - w.left
    const y = top(x)
    const h = round(16 + drift(u * 0.032, 7) * 12 + drift(u * 0.014, 2) ** 2 * 37)
    d(ink, x, y - h, 1, h)
    d(rock, x, y - h + 6, 1, h - 7)
    if (b.rnd() < 0.12) d(p.mid, x, y - h, 1, 7)
    d(moss, x, y - 5 - b.rnd() * 5, 1, 5)
    d(p.mid, x, y - 6, 1, 4)
    d(p.rim, x, y - 2, 1, 3)
    if (b.rnd() < 0.14) d(moss, x, y + 1, 1, b.rnd() * 5)
  }
  for (const x of [w.left + 12, w.right - 12]) {
    const y = top(x)
    d(ink, x - 9, y - 12, 18, 55)
    d(p.mid, x - 4, y, 6, 38)
    d(p.rim, x - 6, y, 2, 31)
    disk(ink, x, y + 39, 12)
    disk(p.mid, x, y + 39, 8)
    disk(p.light, x, y + 39, 4)
  }
  for (const x of [w.left + 152, w.left + 699, w.right - 209]) {
    const y = top(x)
    d(ink, x - 4, y + 1, 9, 53)
    d(p.mid, x - 2, y + 2, 3, 49)
    d(ink, x - 10, y + 43, 21, 24)
    d(blend(p.light, p.mid, 0.24), x - 6, y + 48, 13, 13)
    d(p.mid, x - 2, y + 48, 3, 13)
    disk(ink, x, y + 65, 6)
  }
}

function city(b, p, w, top) {
  // Surviving apartment roofs meet on thin maintenance bridges.
  const widths = p.id === 'undercroft' ? [88, 55, 93, 64, 73, 91] : [77, 92, 66, 81, 106]
  const span = (w.right - w.left) / widths.length
  for (const [i, width] of widths.entries()) {
    const x = round(w.left + span * (i + 0.5) - width / 2)
    // Each building meets a level cornice. Struts carry the sloping
    // gangway above it between buildings of different heights.
    const y = Math.max(top(x), top(x + width))
    rooftop(b, p, w.support, x, width, y)
    for (let u = x; u <= x + width; u++) {
      const v = top(u)
      if (y <= v) continue
      b.d(ink, u, v, 1, y - v + 1)
      if ((u - x) % 8 < 2) b.d(p.near, u, v, 1, y - v)
    }
    for (const side of [-1, 1]) {
      const a = x + (side === 1 ? width : 0)
      const end = a + side * 27
      if (end < w.left || end > w.right) continue
      b.line(ink, a, y + 30, end, top(end) + 4, 4)
      b.line(p.near, a, y + 29, end, top(end) + 5)
    }
  }
}

// A few storeys of the room survive at their full scale. The missing
// walls between them open onto the miniature town or the flooded library.
function stacks(b, p, w, top, base) {
  const length = w.right - w.left
  const book = p.id === 'seam'
  const radius = book ? 27 : 32
  const bays = book ? 5 : Math.max(1, round(length / (2 * radius)) - 1)
  for (let k = 0; k <= bays; k++) {
    const x = round(w.left + radius + ((length - 2 * radius) * k) / bays)
    const y = Math.max(top(x - radius), top(x + radius), top(x))
    block(b, p, { site: w.site, left: x - radius, right: x + radius, top: y }, w.support, false)
    for (let u = x - radius; u <= x + radius; u++) {
      const v = top(u)
      b.d(p.near, u, v + 3, 1, y - v + 5)
    }
    for (const side of [-1, 1]) {
      const u = x + side * (radius + 45)
      if (u < w.left || u > w.right) continue
      if (book) {
        const start = x + side * (radius - 5)
        const joint = Math.min(y + 49, base(start) - 7)
        b.line(ink, start, joint, u, top(u) + 3, 5)
        b.line(p.mid, start, joint, u, top(u) + 4)
      } else {
        // Each square corbel meets the sloping deck along its upper
        // edge. The steps below it get finer along with the pillars.
        const size = 14 - round((8 * k) / bays)
        const steps = Math.floor(44 / size)
        const shade = blend(ink, p.mid, 0.26)
        for (let n = 0; n < size * steps; n++) {
          const start = x + side * radius
          const a = start + side * n
          const v = top(a) + 5
          const depth = size * (steps - Math.floor(n / size))
          const end = Math.min(base(a), top(start) + depth + 4)
          if (end <= v) continue
          b.d(ink, a, v, 1, end - v)
          b.d(shade, a, v, 1, (end - v) * 0.67)
        }
      }
    }
  }
}

function timbers(b, p, w, top, base) {
  const { d, line } = b
  const marsh = p.id === 'marsh'
  const rail = p.id === 'rail'
  const half = marsh ? 4 : 7
  const count = Math.ceil((w.right - w.left) / (marsh ? 190 : 164))
  const bearing = blend(p.mid, p.rim, 0.26)
  for (let i = 0; i <= count; i++) {
    const x = round(w.left + 12 + (i * (w.right - w.left - 24)) / count)
    const y = top(x)
    for (let u = x - half; u <= x + half; u++) {
      d(u === x - half + 2 ? p.mid : ink, u, top(u), 1, base(u) - top(u))
      foundation(b, p, w, u, base(u), 1)
    }
    for (const dir of [-1, 1]) {
      const end = x + dir * (marsh ? 38 : 54)
      if (end < w.left || end > w.right) continue
      const start = y + (marsh ? 29 : 51)
      line(ink, x - 2, start, end, top(end) + 3, 6)
      line(p.mid, x, start + 1, end, top(end) + 5)
    }
    for (const v of [y + 9, base(x) - 14]) {
      d(ink, x - half - 3, v, half * 2 + 7, 7)
      d(bearing, x - half - 2, v + 1, half * 2 + 4, 2)
      if (!rail) d(p.mid, x - half - 2, v + 4, half * 2 + 4)
    }
    if (rail && i % 2 === 0 && i < count) {
      const v = y + 20
      d(ink, x - 31, v, 63, 43)
      d(p.near, x - 27, v + 3, 54, 35)
      for (let j = -2; j <= 2; j++) {
        d(ink, x + j * 10 - 4, v + 7, 9, 17)
        d(j % 3 ? p.far : bearing, x + j * 10 - 3, v + 8, 6, 13)
      }
      d(p.mid, x - 31, v + 27, 62, 2)
    }
  }
}

function pier(b, p, w, top, base, move) {
  const { d, line } = b
  const landing = w.site.stops.find((s) => s.ground === w && s.climb)?.climb.ledges[0]
  const bays = 4
  const span = (w.right - w.left - 40) / bays
  for (let i = 0; i <= bays; i++) {
    const x = round(w.left + 20 + i * span)
    const high = top(x)
    for (let a = x - 6; a <= x + 6; a++) {
      d(a === x - 3 ? p.mid : ink, a, top(a) + 3, 1, base(a) - top(a) - 3)
      foundation(b, p, w, a, base(a), 1)
    }
    for (const side of [-1, 1]) {
      const end = x + side * 54
      if (end < w.left || end > w.right) continue
      line(ink, x, high + 42, end, top(end) + 4, 4)
      line(p.mid, x, high + 43, end, top(end) + 6)
    }
    if (i === 0 || i === bays) continue
    // Give the first jump a clear silhouette between the two masts.
    if (landing && x + 67 >= landing.left && x - 67 <= landing.right) continue
    d(ink, x - 2, high - 67, 5, 73)
    d(p.mid, x - 1, high - 67, 2, 68)
    d(p.rim, x - 3, high - 69, 7, 3)
    pennant(move, p, x + 2, high - 64, 34, 12)
    for (const side of [-1, 1]) line(p.near, x, high - 43, x + side * 67, top(x + side * 67))
  }
}

// Vitreous pillars rise out of the sand. The siding is bolted to
// their sawn tops, leaving the road between them open to the sunset.
function kiln(b, p, w, top, base) {
  const { d, line } = b
  const face = blend(p.near, p.mid, 0.46)
  const cut = blend(p.mid, p.rim, 0.25)
  const shadow = blend(p.near, ink, 0.55)
  for (const [x, r, lean] of [
    [w.left + 24, 21, 15],
    [w.left + 121, 16, -12],
    [w.right - 24, 21, -19],
  ]) {
    const y = top(x),
      h = base(x) - y
    for (let v = 0; v <= h + 45; v++) {
      const n = v / h
      const center = x + round(n * lean)
      const radius = round(r * (1 - 0.28 * n) + Math.max(0, n - 0.7) * 41)
      for (let i = -radius; i <= radius; i++) {
        const u = center + i
        if (y + v >= base(u)) continue
        const split = i / radius + 0.69 * n
        d(Math.abs(i) === radius ? ink : split < -0.37 ? face : split < 0.64 ? p.near : shadow, u, y + v)
        if (i === -radius + 3 && v < h * 0.51) d(p.mid, u, y + v)
      }
    }
    line(p.mid, x + 11, y + 8, x + lean * 0.58 - 4, y + h * 0.58)
    for (const lift of [7, 17]) {
      d(ink, x - r - 3, y + lift, 2 * r + 7, 6)
      d(cut, x - r - 1, y + lift + 1, 2 * r + 2, 1)
      d(p.mid, x - r + 1, y + lift + 2, 4, 2)
    }
  }
  for (let x = w.left; x < w.right; x++) {
    const y = top(x)
    d(ink, x, y + 4, 1, 11)
    d(p.mid, x, y + 12, 1, 2)
    if ((x - w.left) % 16 < 3) d(face, x, y + 7, 1, 5)
  }
}

export function upperWalk(b, p, w, deck, move) {
  const top = (x) => round(w.surface(x))
  const base = (x) => round(w.support.surface(x))
  // The grain conveyor rests on the lodge roof, not on posts through
  // its rooms. The supporting truss follows the pitch of the ridge.
  if (w.trail === 'Abbey Walk' && w.site.id === 'sunset-lake') {
    const { d, line } = b
    // The transfer boat needs a clear span under the abbey viaduct.
    // Masonry piers frame the far ends of the sling's travel.
    const start = w.site.journey.left
    const piers = [0, 356, 1044, 1424, 1744, 1920]
    for (let n = 1; n < piers.length; n++) {
      const a = start + piers[n - 1],
        z = start + piers[n]
      for (let x = a; x < z; x++) {
        const f = ((x - a) / (z - a)) * 2 - 1
        const h = round(21 + 94 * (1 - Math.sqrt(1 - f * f)))
        const v = top(x)
        d('#17152a', x, v + 5, 1, h)
        d(p.near, x, v + 7, 1, h - 6)
        if (x % 18 > 2) d(p.mid, x, v + h - 4, 1, 3)
      }
      const y = top(a) + 12
      d('#17152a', a - 15, y, 31, base(a) - y)
      d(p.near, a - 11, y, 23, base(a) - y)
      for (let u = y + 19; u < base(a) - 8; u += 32) d('#17152a', a - 15, u, 31, 4)
    }
    for (let x = w.left + 22; x < start - 12; x += 46) {
      const u = x - 6900 - w.site.left
      const y =
        u < 0 || u > 600
          ? base(x)
          : -247 + round(Math.max(0, (177 - u) * 0.49, (u - 393) * 0.19) + 5 * Math.cos(u / 165))
      const h = top(x)
      d('#17152a', x - 4, h, 9, y - h + 2)
      d(p.near, x - 1, h, 4, y - h + 2)
      line('#221a31', x, h + 22, x + 18, top(x + 18), 3)
    }
    deck(b, p, w, w.left, w.right, true)
    return
  }
  if (w.inverted) return ceiling(b, p, w, top)
  if (groves[p.id] && !w.reach) return bough(b, p, w, top)
  if (
    ['frost', 'moonlit-heights', 'basin'].includes(p.id) ||
    (w.reach && ['root', 'rainwell'].includes(p.id))
  )
    return ridge(b, p, w, top, base)
  if (p.id === 'glass') kiln(b, p, w, top, base)
  else if (w.reach && p.id === 'drowned') viaduct(b, p, w, top, base)
  else if (p.id === 'drowned' || p.id === 'undercroft') city(b, p, w, top)
  else if (p.id === 'seam' || p.id === 'thumbnail') stacks(b, p, w, top, base)
  else if (groves[p.id] || ['amber', 'marsh', 'rail', 'harbour', 'sunset-lake'].includes(p.id))
    timbers(b, p, w, top, base)
  else if (p.id === 'unfinished') pleats(b, p, w, top, base)
  else if (p.id === 'cloud') pier(b, p, w, top, base, move)
  else if (stone.has(p.id)) viaduct(b, p, w, top, base)
  else suspended(b, p, w, top, base)
  deck(b, p, w, w.left, w.right, true)
}
