import { bark, cedar } from './scenery/boughs.js'
import { overWater, riser } from './footings.js'
import { hull, limb, trailing } from '../lands/kit/behind/marks.js'
import { drift } from '../lands/kit/paint/raster.js'
import { blend } from './scenery/palettes.js'
import { block } from './outcrops.js'

const { round, min, max, abs, sin } = Math
const ink = '#101327'

// The dark, continuous face is solid. An open landing has daylight
// between its supports and can be jumped through from the path below.
function foundation(b, p, w, x, top, end, color) {
  b.d(color, x, top, 1, end - top + 4)
  const site = w.site
  if (!overWater(w, x)) return

  // Continue through the span in the same material, with gaps for
  // daylight and water between the piles. Keep lower passages clear.
  const side = min(x - w.left, w.right - 1 - x)
  const bottom = site.depth - end
  const y = end + 8
  if (!w.solid) {
    b.d(color, x, y, 1, bottom)
  } else if (w.material === 'cargo' || w.material === 'wood') {
    const post = abs(side - 10)
    const h = post <= 5 ? bottom : max(0, 22 - post)
    if (!h) return
    b.d(post === 3 ? p.mid : ink, x, y, 1, h)
    if (post <= 5) {
      b.d(p.near, x, y + 16, 1, 6)
      b.d(p.mid, x, y + 17)
    }
  } else if (w.material === 'root') {
    // On the sky bridge a single branching root returns to the bank.
    // There is no ground for a vertical pile beneath either stump.
    if (site.id === 'canopy') return
    const waviness = drift(x * 0.14, p.seed)
    const h = side > 5 + waviness * 12 ? bottom : 12 + side * 3
    b.d(waviness > 0.6 ? p.near : ink, x, y, 1, h)
    if (waviness > 0.77) b.d(p.mid, x, y, 1, h * 0.29)
    if (b.rnd() < 0.12) trailing(b, x, y, 23 + 43 * waviness, ink, p.mid)
  } else if (w.material === 'brick' || w.material === 'stone') {
    const r = (w.right - w.left) / 2 - 12
    const u = max(0, side - 12) / r
    const h = side < 12 ? bottom : round(9 + r * (1 - Math.sqrt(max(0, 1 - (1 - u) ** 2))))
    b.d(ink, x, y, 1, h)
    b.d(side === 3 ? p.mid : p.near, x, y + 2, 1, h - 5)
  } else if (['metal', 'pipe', 'film'].includes(w.material)) {
    // The housing is carried on two flanged legs, leaving the central bay open.
    const u = abs(side - 12)
    if (u < 8) {
      b.d(u === 4 ? p.mid : ink, x, y, 1, bottom)
      b.d(p.near, x, y + 14, 1, 6)
    } else if (u < 21) b.d(p.near, x, y, 1, 21 - u)
  } else {
    // Continuous bedding across adjacent cuts in the same rock.
    const bed = drift(x * 0.025, 7, p.seed)
    const grain = drift(x * 0.12, 51, p.seed)
    const seam = end - round((end - top) * 0.13)
    b.d(ink, x, seam, 1, bottom + 20)
    b.d(color, x, seam, 1, 32 + 24 * bed + 13 * grain + (end - seam))
    b.d(p.near, x, seam, 1, 3 + 14 * bed + 7 * grain)
  }
}

function hangingRoots(b, p, group, base) {
  const { left } = group.pieces.find((w) => w.solid)
  const end = group.pieces.at(-1).right
  const { wood: bark, grain } = cedar(p)
  const arms = [
    [
      [left - 35, 20, 13],
      [left + 21, 31, 17],
      [left + 62, 19, 13],
      [end - 38, 16, 8],
      [end - 7, 8, 3],
    ],
    [
      [left + 8, 11, 8],
      [left + 37, 14, 9],
      [left + 52, 39, 7],
      [end - 55, 44, 4],
      [end - 23, 23, 1],
    ],
    [
      [end - 45, 12, 6],
      [end - 60, 38, 6],
      [end - 53, 62, 4],
      [end - 31, 74, 1],
    ],
  ].map((root) => root.map(([x, y, w]) => [x, base(x) + y, w]))
  for (const stem of arms) limb(b, ink, stem, 2)
  for (const stem of arms) {
    limb(b, bark, stem)
    limb(
      b,
      grain,
      stem.map(([x, y, w]) => [x, y - w * 0.35, max(1, w * 0.24)]),
    )
    for (const [x, y] of stem.slice(1, -1)) {
      for (let j = 0; j < 3; j++) trailing(b, x + j * 3, y, 13 + b.rnd() * 28, bark, p.mid)
    }
  }
}

// Tilted beds run under the smaller footholds toward the fracture on the
// high side. The rock splays into the bank and ice breaks into thin teeth.
function crag(b, p, w, base) {
  const { d, rnd } = b
  const { left: a, right: z, material } = w
  const center = round((a + z) / 2)
  const r = (z - a) / 2
  const ice = material === 'ice'
  const clay = material === 'clay'
  const glass = ice || material === 'crystal'
  const basalt = material === 'basalt'
  const strata = clay || material === 'ballast' || p.id === 'coast'
  const shade = blend(p.near, ink, 0.58)
  const face = blend(p.near, p.mid, 0.52)
  const rim = blend(p.mid, p.rim, ice ? 0.57 : 0.24)
  const lean = sin(a * 4.3) > 0 ? 1 : -1
  const width = w.solid || basalt ? r : r * 0.54
  const spread = clay ? 23 : basalt ? 9 : 17
  for (let x = a - spread; x < z + spread; x++) {
    const i = x - center
    const u = i / r
    const top = round(w.surface(x)),
      end = base(x)
    const h = end - top
    const k = drift(x * 0.086, 2, p.seed)
    const lip = width + (w.solid ? -1 : 1) * k * 3
    const distance = abs(i) - lip
    const fraction = distance <= 0 ? 0 : Math.min(1, (distance / spread) ** 0.66)
    const cut = round(top + 2 + (h - 2) * fraction)
    if (end > cut) {
      foundation(b, p, w, x, cut, end, shade)
      const rise = Math.max(0, 0.73 - abs(u + 0.45 * lean))
      const wall = Math.min(end - cut, round(h * (0.14 + rise) + k * 8))
      d(face, x, cut, 1, wall)
      if (k > 0.33) d(p.near, x, cut + wall * 0.68, 1, wall * 0.27)
      if (k > 0.65) d(p.mid, x, cut, 1, wall * (0.25 + 0.4 * k))
      if (distance > 0) d(p.near, x, cut, 1, Math.min(end - cut, 6 + 10 * k))
      if (clay && x % 6 < 4) d(face, x, cut + (end - cut) * 0.56, 1, 3)
    }
    if (x < a || x >= z) continue
    const crust = round(min(h, 6 + (1 - abs(u)) * 8 + 4 * k))
    d(shade, x, top, 1, crust)
    d(p.mid, x, top, 1, crust * 0.68)
    if (basalt) {
      // The Rainwell's cut basalt has the same flat faces as the falls.
      const pitch = Math.round((z - a) / max(2, Math.round((z - a) / 24)))
      const v = ((x - a) % pitch) / pitch
      const rise = round(4 + min(v * 3, (1 - v) * 3, 1) * 4)
      const depth = max(0, min(h - 2, top + h - max(cut, top + rise)))
      const wall = v < 0.25 ? face : v < 0.7 ? p.near : shade
      if (depth > 0) {
        d(wall, x, top + h - depth, 1, depth)
        if (v < 0.06) d(ink, x, top + h - depth, 1, depth)
        if (v >= 0.24 && v < 0.31) d(p.mid, x, top + h - depth, 1, depth * 0.7)
      }
      d(rim, x, top + rise, 1, 1)
    }
    if (strata) {
      const turn = p.id === 'coast' ? 0.17 : clay ? -0.05 : 0.03
      const interval = clay ? 18 : 12
      const slope = round(top + turn * (x - center) + drift(x / 24, 2, p.seed) * 4)
      for (let v = slope; v < end - 3; v += interval) {
        if (v <= max(cut, top + 8)) continue
        d(shade, x, v, 1, 3)
        if (k > 0.35) d(face, x, v + 1)
        if (material === 'ballast' && (x + v) % 11 === 0) d(p.mid, x, v - 2, 2, 1)
      }
    }
    if (ice && rnd() < 0.12) d(rim, x, top, 1, crust + 5 + rnd() * 9)
    if (glass && k > 0.75) d(rim, x, top, 1, min(h, crust + 11))
  }
  if (basalt) return
  if (!strata)
    for (let j = 0; j < (w.solid ? 5 : 2); j++) {
      const x = round(center + (rnd() - 0.5) * width * 1.45)
      const y = round(w.surface(x)) + 7
      const h = min(base(x) - y, 13 + rnd() * 40)
      if (h < 10) continue
      const v = x + (rnd() - 0.5) * 13
      hull(b, j % 2 ? p.near : face, [
        [x - 6, y],
        [x + 10, y + 1],
        [v, y + h],
      ])
      if (glass) b.line(rim, x - 6, y, v, y + h)
    }
  if (w.solid)
    for (const side of [-1, 1]) {
      const foot = side === 1 ? z : a
      for (let i = 0; i < 4; i++) {
        const x = foot + side * (5 + round(rnd() * 19))
        const y = base(x)
        const h = 3 + rnd() * 7
        b.rock(x, y - 1, 4 + rnd() * 7, h, [ink, shade, p.near, p.mid])
      }
    }
}

function stump(b, p, w, base) {
  const { left: a, right: z, top } = w
  const { d, rnd } = b
  const { shade, wood, grain, cut, moss } = cedar(p)
  const r = (z - a) / 2
  const center = round(a + r)
  for (let x = a; x < z; x++) {
    const y = round(w.surface(x))
    const h = base(x) - y
    const col = drift(x * 0.081, p.seed)
    const part = min(x - a, z - x - 1)
    const wane = round(h * (0.12 + col * 0.43))
    foundation(b, p, w, x, y, base(x), part < 2 ? ink : shade)
    d(col > 0.45 ? wood : shade, x, y, 1, wane)
    if (col > 0.75) d(grain, x, y, 1, wane * 0.59)
    if (part < 3) d(ink, x, y, 1, h)
    if (rnd() < 0.14) d(cut, x, y - 2, 1, 5)
  }
  for (const side of [-1, 1]) {
    const x = round(center + side * r * 0.55)
    const toe = round(center + side * (r + 29))
    const mid = round(center + side * r)
    const y = top + 6
    const root = [
      [x, y + 9, 9],
      [x + side * 4, y + (base(mid) - y) * 0.53, 8],
      [mid, base(mid) - 12, 9],
      [toe - side * 17, base(toe - side * 17) - 6, 6],
      [toe, base(toe) - 1, 1],
    ]
    limb(b, ink, root, 2)
    limb(b, wood, root)
    limb(
      b,
      grain,
      root.map(([u, v, t]) => [u - t * 0.34, v - t * 0.57, 1]),
    )
    for (let n = 0; n < 7; n++) {
      const u = toe - side * rnd() * 30
      b.line(moss, u, base(u), u + side * 4, base(u) - 3 - rnd() * 4)
    }
  }
}

// The face stays dark under a bright sill. Relief runs into the wall,
// so even the shallowest inset reads as part of a solid climb.
function masonry(b, p, w, base) {
  const { left, right, top } = w
  const { d, disk } = b
  const center = round((left + right) / 2)
  const height = min(base(left), base(center), base(right)) - top
  const width = right - left
  const face = blend(p.near, p.mid, 0.6)
  const trim = blend(p.mid, p.rim, 0.22)
  const shadow = blend(p.near, ink, 0.77)
  d(ink, left, top + 5, width, 6)
  d(face, left + 2, top + 5, width - 4, 3)
  for (const side of [-1, 1]) {
    const x = side < 0 ? left + 3 : right - 10
    for (let y = top + 10; y < base(x) - 9; y += 12) {
      d(ink, x, y, 7, 12)
      d(side < 0 ? face : p.near, x, y, 6, 11)
      d(p.mid, x + 1, y, 5)
    }
  }
  if (p.id === 'samehill' || p.id === 'silent' || height < 65) {
    const moss = blend(p.mid, p.id === 'samehill' ? '#697352' : p.rim, 0.39)
    for (let x = left + 3; x < right - 5; x += 4) {
      const n = drift(x * 0.06, 31)
      if (n > 0.45) d(moss, x, top + 4, 5, round(9 * n - 3))
      if (n > 0.68 && b.rnd() > 0.7) trailing(b, x, top + 6, min(20, height - 11), p.near, moss)
    }
    return
  }
  const lantern = p.id === 'undercroft' || p.id === 'drowned'
  const r = lantern ? 6 : round(width * 0.21)
  const y = top + 22 + r
  if (lantern) {
    // Tall, narrow clerestories. In the flooded city they are blocked
    // with silt, with a thin wash of reflected blue on the lintels.
    const count = Math.max(1, Math.floor((width - 19) / 18))
    for (let i = 0; i < count; i++) {
      const x = round(center + (i - (count - 1) / 2) * 17)
      const h = round((height - 31) * 0.53)
      disk(face, x, y, r + 1, r + 4)
      d(face, x - r - 1, y, r * 2 + 3, h)
      disk(shadow, x, y, r - 1, r + 1)
      d(shadow, x - r + 1, y, r * 2 - 1, h - 2)
      d(p.mid, x - 3, y - 3, 2, h - 5)
      d(p.near, x - r + 1, y + 7, r * 2 - 1, 3)
      d(ink, x - r - 2, y + h, r * 2 + 5, 6)
      d(face, x - r - 1, y + h, r * 2 + 3, 2)
    }
  } else {
    // A blind rose in the bell tower and the observatory's meridian.
    disk(ink, center, y, r + 3)
    disk(trim, center, y, r)
    disk(shadow, center, y, r - 2)
    if (p.id === 'observatory') {
      disk(p.mid, center + 2, y - 3, r - 6)
      disk(shadow, center + 5, y - 6, r - 7)
      b.line(face, center - r, y + 5, center + r, y - 5, 2)
    } else {
      for (let k = 0; k < 6; k++) {
        const angle = (k * Math.PI) / 3
        disk(face, center + 7 * sin(angle), y + 7 * Math.cos(angle), 3)
      }
      disk(ink, center, y, 4)
      disk(trim, center, y, 2)
      for (let x = left + 7; x < right - 5; x += 9)
        if (b.rnd() > 0.4) trailing(b, x, top + 6, 10 + b.rnd() * 24, shadow, p.mid)
    }
  }
}

function magazine(b, p, w, base, move) {
  const { d, disk } = b
  const { left, right, top } = w
  const center = round((left + right) / 2)
  const y = top + 39
  const shine = blend(p.mid, p.rim, 0.27)
  const bottom = min(base(left), base(right))
  d(ink, left + 5, top + 6, right - left - 10, bottom - top - 10)
  disk(p.mid, center, y, 27)
  disk(p.near, center, y, 24)
  move(({ disk }, t) => {
    for (let i = 0; i < 5; i++) {
      const angle = (i * 2 * Math.PI) / 5 + t * 0.44
      const x = center + 15 * sin(angle)
      const v = y + 15 * Math.cos(angle)
      disk(p.mid, x, v + 1, 6)
      disk(ink, x, v, 6)
    }
  })
  disk(shine, center, y, 5)
  disk(ink, center, y, 3)
  for (const x of [center - 26, center + 19]) {
    d(p.near, x, y, 7, bottom - y - 4)
    for (let i = y + 5; i < bottom - 7; i += 10) d(p.mid, x + 2, i, 3, 5)
  }
  for (let v = y + 33; v < bottom - 21; v += 24) {
    d(p.near, center - 18, v, 36, 20)
    for (let j = -18; j < 18; j++) d(p.mid, center + j, v + 11 + 4 * sin(j / 8 + v), 1, 4)
  }
}

function face(b, p, w, base, move) {
  const { d, rnd } = b
  const { left: a, right: z, top: y, material } = w
  const shade = blend(p.near, ink, 0.48)
  const edge = blend(p.mid, p.rim, 0.29)
  const brick = material === 'brick' || material === 'stone'
  const straw = material === 'straw'
  const grain = straw ? blend(p.mid, p.light, 0.32) : p.near
  const iron = material === 'metal' || material === 'pipe' || material === 'film'
  const step = brick ? 12 : iron ? 44 : straw ? 17 : 8
  for (let x = a; x < z; x++) {
    const h = base(x) - y
    const i = x - a
    const width = z - a
    const rim = min(i, width - i - 1)
    foundation(b, p, w, x, y, base(x), rim < 2 ? ink : shade)
    if (rim < 2) continue
    for (let j = 3; j < h - 1; j += step) {
      const k = (i + (j % 24 < 12 ? 6 : 18)) % (iron ? 20 : 23)
      const light = brick ? (k < 2 ? ink : i < width * 0.67 ? grain : shade) : grain
      const span = min(h - j - 1, step - 1)
      d(light, x, y + j, 1, span)
      if (iron) {
        if (k === 0 || k === 2) d(shade, x, y + j, 1, span)
        if (k === 4) d(p.mid, x, y + j, 1, span)
        if (k === 6) d(edge, x, y + j + 2, 2, 2)
      } else if (straw) {
        if (i === 13 || width - i === 13) d(shade, x, y + j, 2, span)
        else if (rnd() < 0.5) d(edge, x, y + j, 1, rnd() * span)
      } else if (!brick || k > 1) {
        d(p.mid, x, y + j, 1, 1 + round(rnd()))
        if (rnd() < 0.09) d(shade, x, y + j + 2, 1, min(3, span))
      }
    }
    if (rim < 5) d(p.mid, x, y + 3, 1, h - 3)
  }
  const center = round((a + z) / 2),
    floor = base(center)
  if (brick) masonry(b, p, w, base)
  else if (material === 'film') magazine(b, p, w, base, move)
  else if (material === 'cargo') {
    const h = min(base(a), base(z)) - y
    const rows = max(1, round(h / 39))
    for (let i = 0; i < rows; i++) {
      const start = y + round((i * h) / rows),
        end = y + round(((i + 1) * h) / rows)
      for (const sign of [-1, 1]) {
        const u = sign < 0 ? a + 5 : z - 10
        const v = sign < 0 ? z - 10 : a + 5
        b.line(shade, u, start + 4, v, end - 6, 4)
        b.line(p.mid, u, start + 4, v, end - 6)
      }
      d(ink, a, start, z - a, 5)
      d(p.mid, a + 2, start + 1, z - a - 4, 2)
    }
  } else if (material === 'wood') {
    for (const x of [a + 10, z - 13]) {
      d(ink, x - 2, y + 3, 6, base(x) - y - 4)
      d(p.mid, x, y + 3, 2, base(x) - y - 4)
      d(edge, x, y + 7, 2, 2)
    }
    b.disk(shade, center + 6, y + 12, 8, 4)
    b.disk(p.mid, center + 6, y + 12, 5, 2)
  } else if (material === 'pipe' || material === 'metal') {
    const r = min(16, round((floor - y) * 0.33))
    b.disk(ink, center, y + 6 + r, r)
    b.disk(edge, center, y + 6 + r, r - 2)
    b.disk(shade, center, y + 6 + r, r - 4)
    if (material === 'pipe')
      for (let x = -r + 6; x <= r - 5; x += 5) d(p.mid, center + x, y + 10, 2, 2 * r - 8)
    else {
      // A winding crank below the stationary tread. The eccentric
      // pin drives a connecting rod down a vertical guide.
      const cy = y + 6 + r
      const seat = min(base(a), base(z)) - 19
      d(ink, center - 8, cy + r, 17, seat - cy - r + 11)
      d(p.mid, center - 5, cy + r, 2, seat - cy - r + 9)
      d(p.mid, center + 4, cy + r, 2, seat - cy - r + 9)
      b.disk(p.mid, center, cy, r - 6)
      b.disk(ink, center, cy, 4)
      move(({ line, disk, d }, t) => {
        const u = t * 1.3
        const x = center + 7 * sin(u)
        const v = cy + 7 * Math.cos(u)
        const foot = seat + 7 * Math.cos(u)
        line(ink, x - 2, v, center - 2, foot, 5)
        line(p.mid, x - 1, v, center - 1, foot, 2)
        disk(edge, x, v, 3)
        disk(ink, x, v, 1)
        d(p.mid, center - 7, foot - 3, 15, 6)
        d(edge, center - 6, foot - 2, 12)
      })
    }
  }
}

function ledge(b, p, w, base, group) {
  const { left: a, right: z, top: y, material } = w
  const { d, line } = b
  const shade = blend(p.near, ink, 0.5)
  const center = round((a + z) / 2)
  const r = (z - a) / 2
  if (material === 'root') {
    // A spreading root of the stump reaches out over the stream.
    // Its smaller forks have no separate trunk planted in the bridge.
    const dir = group.pieces[0].solid ? 1 : -1
    const trunk = dir > 0 ? group.pieces.findLast((v) => v.solid) : group.pieces.find((v) => v.solid)
    const x = dir > 0 ? trunk.right - 6 : trunk.left + 6
    const c = cedar(p)
    const fork = [
      [x, min(base(x) - 12, y + 49), 11],
      [x + (center - x) * 0.24, y + 39, 8],
      [x + (center - x) * 0.63, y + 28, 7],
      [center - dir * 9, y + 16, 6],
      [center + dir * (r - 4), y + 5, 2],
    ]
    limb(b, ink, fork, 2)
    limb(b, c.wood, fork)
    limb(
      b,
      c.grain,
      fork.map(([x, v, t]) => [x, v - 0.4 * t, max(1, t * 0.24)]),
    )
    trailing(b, z - 9, y + 5, 15, c.shade, c.pine)
  } else if (material === 'pipe' || material === 'metal') {
    riser(b, p, w, base)
  } else if (material === 'film') {
    const u = y + 16
    for (let x = center - 5; x <= center + 5; x++)
      foundation(b, p, w, x, u, base(x), x === center - 3 ? p.mid : ink)
    for (let i = a + 3; i < z - 5; i += 10) d(p.mid, i, y + 4, 5, 5)
    for (const [r, col] of [
      [12, ink],
      [10, p.mid],
      [8, shade],
      [4, p.mid],
      [2, ink],
    ])
      b.disk(col, center, u, r)
  } else if (material === 'brick' || material === 'stone') {
    // A chamfered capital steps back to a narrow shaft. The exposed
    // masonry lines up with each springing rather than a wooden brace.
    for (let x = a; x < z; x++) {
      const dx = abs(center - x)
      if (dx < 10) {
        foundation(b, p, w, x, y, base(x), dx === 9 ? ink : x < center - 3 ? p.near : shade)
        if (x === center - 6) d(p.mid, x, y, 1, base(x) - y)
        for (let v = y + 21; v < base(x); v += 15) d(ink, x, v)
      }
      const h = round(9 + 11 * (1 - min(1, dx / r)) ** 2)
      d(ink, x, y, 1, h)
      if (x > a + 2 && x < z - 3) d(p.near, x, y + 6, 1, h - 8)
      if (dx <= 12) {
        d(ink, x, y + 15, 1, 5)
        d(p.mid, x, y + 16)
      }
    }
  } else {
    const thick = 5
    for (let dx = -thick; dx <= thick; dx++) {
      const x = center + dx
      foundation(b, p, w, x, y, base(x), dx === -thick + 2 ? p.mid : abs(dx) === thick ? ink : shade)
    }
    for (const dir of [-1, 1]) {
      line(ink, center - 2, min(y + 29, base(center) - 3), center + dir * (r - 4), y + 6, 5)
      line(p.near, center, min(y + 29, base(center) - 3), center + dir * (r - 4), y + 6)
    }
  }
}

export function barriers(b, p, site, move) {
  const base = (x) => round(site.floor.surface(x))
  const edge = blend(p.rim, p.mid, 0.45)
  for (const group of site.obstacles) {
    if (site.id === 'canopy' && group.pieces[0].material === 'root') hangingRoots(b, p, group, base)
    for (const w of group.pieces) {
      const { left, right, material } = w
      if (material === 'books' || material === 'paper') block(b, p, w, site.floor)
      else if (['ice', 'basalt', 'crystal', 'ballast', 'rock', 'clay'].includes(material))
        crag(b, p, w, base)
      else if (w.solid && material === 'root') stump(b, p, w, base)
      else if (w.solid) face(b, p, w, base, move)
      else ledge(b, p, w, base, group)
      if (material === 'root') {
        const radius = (right - left) / 2
        const depth = (x) =>
          (w.solid ? 9 : 5) + (w.solid ? 7 : 11) * (1 - ((x - left - radius) / radius) ** 2)
        bark(b, p, left, right - 1, (x) => round(w.surface(x)), depth, left)
        continue
      }
      for (let x = left; x < right; x++) {
        const top = round(w.surface(x))
        const i = x - left
        if (!w.solid) b.d(ink, x, top, 1, 6)
        const living = ['clay', 'straw'].includes(material)
        if (living && b.rnd() < 0.27) b.d(edge, x, top - 2, 1, 3)
        b.d(edge, x, top, 1, living ? 4 + b.rnd() * 4 : 4)
        b.d(p.rim, x, top, 1, material === 'ice' ? 4 : 2)
        if (material === 'ice') b.d(p.light, x, top)
        if (
          !living &&
          !['rock', 'ice', 'basalt', 'ballast', 'crystal'].includes(material) &&
          i % 17 === 0
        )
          b.d(p.mid, x, top + 2, 1, 3)
      }
    }
  }
}
