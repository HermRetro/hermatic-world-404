import { hull, smooth } from '../../lands/kit/behind/marks.js'
import { hand } from '../scenery/hand.js'
import { nib } from '../journeys/motion.js'
import { halo } from '../scenery/light.js'
import { blend } from '../scenery/palettes.js'
import { lineOf } from '../life/craft.js'

const { round, sin, cos, PI, min } = Math
export const dryAt = 7.94

function bird(b, c, x, y, dir, beat, warm) {
  const paper = warm ? c.cloth : c.ice
  const shade = warm ? c.wood : c.steel
  const tip = round(12 + 9 * beat)
  const cut = (color, ...points) =>
    hull(
      b,
      color,
      points.map(([dx, dy]) => [x + dx * dir, y + dy]),
    )
  cut(shade, [-9, 0], [6, -tip + 4], [3, 4])
  cut(shade, [-7, 0], [-21, -5], [-10, 5], [-17, 10], [7, 3])
  cut(paper, [-12, 4], [3, 5], [12, -7], [10, -1], [15, 1], [5, 1])
  cut(paper, [-8, 2], [-14, -tip], [6, 1])
  cut(shade, [-8, 2], [-14, -tip], [-3, 0])
  b.d(c.ink, x + 9 * dir, y - 3, 1, 1)
}

// The birds leave the lip level, the way a kite does when walking off
// a page. One flock coasts down to Wrong Address. The other catches
// the existing updraft at the pencil line and lands at Vanishing Point.
export function flight(b, c, t, plan) {
  const [, edge, , y] = plan.wing
  const hem = plan.roost === 'fold-nest'
  const distance = edge + (hem ? 755 : 461)
  for (let i = 0; i < 3; i++) {
    const f = ((t * 112) / distance + i / 3 + 0.13) % 1
    const x = edge - distance * f
    const height = hem ? y + f * 221 : y + f * 142 - 100 * smooth((edge - 132 - x) / 97)
    const h = height - 20 + sin(f * PI * 6) * 7
    b.ctx.save()
    b.ctx.globalAlpha *= min(1, f * 14, (1 - f) * 16)
    bird(b, c, round(x), round(h), -1, sin(5 * t + i), i % 2 === 0)
    for (let j = 0; j < 3; j++) {
      const u = x + 28 + 14 * j,
        v = h + sin(t * 3 + j + i) * 5
      b.line(c.cloth + '8c', u, v, u + 6 - j, v - 1)
    }
    b.ctx.restore()
  }
}

function page(b, c, a, z, y, shade) {
  b.d(c.ink, a, y, z - a + 1, 10)
  b.d(shade, a + 1, y + 2, z - a - 1, 5)
  b.d(c.rim, a, y, z - a + 1, 2)
  b.d(c.cloth + '75', a + 3, y + 5, z - a - 5)
  for (let i = a + 7; i < z - 3; i += 19) b.d(c.ink, i, y + 5, 1, 3)
}

// One flock lives in two books. Only when both roosts have been found
// can the two colours carry the missing leaf between them.
function flock(b, c, g, t, plan) {
  const [, , z, y] = plan.roofs.at(-1)
  const x = z - 21
  const home = plan.roost === 'fold-nest'
  const lit = g.finds.has(plan.roost)
  if (lit) {
    for (let i = 0; i < 4; i++) {
      const f = (t * 0.27 + i * 0.25) % 1
      const a = plan.vent + sin(7 * f + i) * 21
      b.line(c.cloth, a, y + 160 - 147 * f, a + 5, y + 163 - 147 * f)
    }
  }
  const u = lit ? -37 + round(6 * sin(t * 1.9)) : -5
  bird(b, c, x, y + u, -1, lit ? sin(t * 4) : 0, home)
  const [, left, right, top] = plan.wing
  if (!g.finds.has('paper-flight')) {
    // A folded corner to match the one in the other book.
    if (lit) {
      hull(b, home ? c.ice : c.grain, [
        [right + 8, top + 16],
        [right + 23, top + 11],
        [right + 17, top + 23],
      ])
      for (let i = 0; i < 4; i++) b.d(c.cloth + 'aa', right - 7 * i, top + 18, 2)
    }
    return
  }
  const a = left + 39,
    v = right - 39
  for (const [i, center] of [a, v].entries()) {
    const rise = round(sin(t * 1.8 + i) * 3)
    for (const offset of [-32, 32]) {
      b.line(c.ink, center + offset, top, center, top - 47 + rise, 2)
      b.line(c.grain, center + offset, top, center, top - 47 + rise)
    }
    bird(b, c, center, top - 50 + rise, i ? 1 : -1, sin(t * 4 + i), i === 0)
  }
  const mid = round((left + right) / 2)
  hull(b, c.dark, [
    [left, top + 3],
    [mid, top + 4],
    [mid, top + 32],
    [left + 22, top + 18],
  ])
  hull(b, c.iron, [
    [right, top + 3],
    [mid, top + 4],
    [mid, top + 32],
    [right - 22, top + 18],
  ])
  if (home) {
    for (let i = 0; i < 3; i++)
      for (const dir of [-1, 1]) b.line(c.steel, mid, top + 14 + i * 5, mid + dir * 51, top + 7 + i * 4)
  } else {
    // An origami hull on the blue page, bound signatures on the warm one.
    hull(b, c.steel, [
      [left + 6, top + 5],
      [mid - 5, top + 6],
      [mid, top + 29],
    ])
    hull(b, c.ice, [
      [right - 6, top + 5],
      [mid + 5, top + 6],
      [mid, top + 29],
    ])
    hull(b, c.iron, [
      [mid, top + 22],
      [mid - 27, top + 8],
      [mid + 27, top + 8],
    ])
  }
  page(b, c, left, right, top, home ? c.wood : c.steel)
  b.disk(c.ink, mid, top + 23, 9)
  b.disk(c.light, mid, top + 23, 5)
  halo(b.ctx, mid, top + 23, 22, c.light)
}

function windowLight(b, c, x, y, lit) {
  b.d(c.ink, x - 6, y - 10, 13, 23)
  b.disk(c.ink, x, y - 10, 6)
  const glass = lit ? c.cloth : c.steel
  b.disk(glass, x, y - 10, 4)
  b.d(glass, x - 4, y - 10, 9, 19)
  b.d(c.ink, x, y - 12, 1, 22)
  b.d(c.ink, x - 5, y - 6, 11, 2)
  b.d(c.shade, x - 8, y + 9, 17, 3)
  if (lit) halo(b.ctx, x, y, 19, c.grain)
}

// The warm side is a hanging concertina book. The spine is lashed to the
// far end of the loom. As each fold opens, a street stands up between its
// facing pages. The bright walking edge appears only after the last fold.
export function city(b, c, g, t, plan, f) {
  const { d, line, disk } = b
  const open = g.finds.has(plan.key)
  const loom = g.finds.has('use-loom')
  const lift = smooth(f)
  const spine = 735
  const first = plan.roofs[0][3]
  line(c.ink, spine - 4, -306, spine - 4, first - 4, 9)
  line(c.wood, spine - 2, -307, spine - 2, first - 2, 4)
  if (loom) lineOf(b, c.grain, spine, first + 8, 801, -288, 21 - 17 * lift, 2)
  disk(c.ink, spine, first + 8, 8)
  disk(loom ? c.grain : c.wood, spine, first + 8, 5)
  disk(c.dark, spine, first + 8, 2)
  // The closed volume hangs vertically from the brass pivot.
  if (!lift) {
    d(c.ink, spine - 14, first + 12, 21, 104)
    d(c.shade, spine - 12, first + 14, 17, 100)
    for (let k = 0; k < 4; k++) d(k % 2 ? c.wood : c.grain, spine - 10 + k * 3, first + 17, 2, 92)
    for (const dy of [24, 96]) d(c.wood, spine - 14, first + dy, 21, 7)
  }
  const edge = spine - round(482 * lift)
  // Folded gussets under the paper, alternating in and out.
  for (let i = 0; lift && i < 12; i++) {
    const a = round(edge + ((spine - edge) * i) / 12),
      z = round(edge + ((spine - edge) * (i + 1)) / 12)
    const y = -229 + round((i - 6) * 4 * lift)
    const left = y + (i % 2 ? 16 : 0),
      right = y + (i % 2 ? 0 : 16)
    hull(b, i % 2 ? c.shade : c.dark, [
      [a, -314],
      [z, -314],
      [z, right],
      [a, left],
    ])
    line(c.ink, a, -314, a, left, 2)
    line(c.ink, a, left, z, right, 3)
    line(i % 2 ? c.grain : c.wood, a, left - 2, z, right - 2)
    if (z - a > 11)
      for (let j = 0; j < 4; j++) line(c.wood + '96', a + 2, left - 8 - j * 6, z - 2, right - 8 - j * 6)
  }
  for (let i = 2; lift && i >= 0; i--) {
    const [, a, z, y] = plan.roofs[i]
    const l = spine + round((a - spine) * lift),
      r = spine + round((z - spine) * lift)
    const top = round(first + (y - first) * lift + 37 * (1 - lift))
    const base = round(-234 + (1 - i) * 18 * lift)
    if (i < 2) {
      const next = spine + round((plan.roofs[i + 1][2] - spine) * lift)
      hull(b, c.ink, [
        [l, top + 4],
        [next, top - 33 * lift],
        [next, base - 3],
        [l, base],
      ])
      if (l - next > 11) line(c.wood, next + 4, top - 19 * lift, l - 5, top + 13)
    }
    const binding = i === 0 ? c.red : i === 1 ? c.iron : c.wood
    d(c.ink, l - 6, top - 2, r - l + 12, base - top)
    d(blend(binding, c.dark, 0.5), l - 3, top + 4, r - l + 6, base - top - 9)
    if (r - l < 32) continue
    const mid = round((l + r) / 2)
    d(c.dark, mid, top + 6, r - mid + 2, base - top - 10)
    for (let x = l + 7; x < r - 4; x += 10) d(c.ink + '65', x, top + 6, 1, base - top - 13)
    for (let n = 0; n < (i === 2 ? 2 : 1); n++)
      for (let u = 0; u < 4; u++) {
        if (i === 1 && (u === 1 || u === 2)) continue
        const x = l + round(((r - l) * (u + 0.5)) / 4)
        if (r - l > 84 && top + 50 + n * 39 < base)
          windowLight(b, c, x, top + 33 + n * 39, open && (g.finds.has(plan.roost) || u === i))
      }
    if (r - l > 84) {
      // Shell folds sit below the deck, never above the usable rim.
      for (const side of [l + 1, r - 7]) {
        d(binding, side, top + 9, 6, base - top - 19)
        d(c.wood, side, top + 9, 1, base - top - 19)
        for (const dy of [11, base - top - 16]) d(c.ink, side - 1, top + dy, 8, 4)
      }
      if (i === 0) {
        for (let k = 0; k < 9; k++) {
          const a = l + 8 + round(((r - l - 16) * k) / 9),
            z = l + 8 + round(((r - l - 16) * (k + 1)) / 9)
          hull(b, k % 2 ? c.shade : c.red, [
            [a, top + 49],
            [z, top + 49],
            [z - 1, top + 57],
            [(a + z) / 2, top + 61],
            [a, top + 57],
          ])
        }
        d(c.ink, l + 7, top + 46, r - l - 13, 3)
      } else if (i === 2) {
        const on = g.finds.has(plan.roost)
        for (let k = 0; k < 3; k++) {
          const x = mid + 37 * (k - 1)
          disk(c.ink, x, top + 112, 13)
          disk(c.shade, x, top + 112, 11)
          disk(c.dark, x, top + 112, 8)
          if (on && k !== 1) bird(b, c, x, top + 115, k === 2 ? 1 : -1, -0.8, k === 0)
        }
        d(c.ink, l + 9, top + 123, r - l - 17, 5)
        d(c.wood, l + 10, top + 124, r - l - 19, 2)
      }
    }
    if (i === 1 && r - l > 90) {
      disk(c.ink, mid, top + 47, 30)
      disk(c.wood, mid, top + 47, 27)
      disk(c.dark, mid, top + 47, 24)
      for (let k = 0; k < 12; k++)
        disk(c.grain, mid + 20 * cos((k * PI) / 6), top + 47 + 20 * sin((k * PI) / 6), 1)
      line(c.cloth, mid, top + 47, mid + 16 * cos(t * 0.14), top + 47 + 16 * sin(t * 0.14), 2)
      line(c.cloth, mid, top + 47, mid - 7, top + 40, 2)
      disk(c.grain, mid, top + 47, 3)
    }
    if (open) page(b, c, l, r, top, binding)
  }
  if (open) flock(b, c, g, t, plan)
  else if (loom) {
    const x = spine - 22 + round(9 * sin(t * 1.8))
    bird(b, c, x, first - 15 + 4 * sin(t * 2), -1, sin(t * 4), true)
    halo(b.ctx, spine, first + 8, 23, c.grain)
  }
}

// The other half is drawn in plan on blue paper. The pen first lays the
// existing span, then lifts to rule two terraces in a single return stroke.
function pencil(b, c, t, plan, dry) {
  const clock = t % 9
  const move = 5.85
  if (clock < 4.4) return [481 + 348 * nib(t), -28, 0]
  const [, a, z, y] = plan.roofs[0]
  const [, l, r, h] = plan.roofs[1]
  if (clock < move) {
    const u = smooth((clock - 4.4) / (move - 4.4))
    return [829 + (z - 829) * u, -28 + (y + 28) * u - 31 * sin(PI * u), 4 * sin(PI * u)]
  }
  const line = [
    [z, y],
    [a, y],
    [r, h],
    [l, h],
  ]
  const q = (clock - move) / (dryAt - move)
  const lengths = [0, z - a, z - a + 54, z - a + 54 + r - l]
  const distance = min(1, q) * lengths[3]
  for (let i = 1; i < line.length; i++) {
    const [x, v] = line[i - 1]
    const f = min(1, (distance - lengths[i - 1]) / (lengths[i] - lengths[i - 1]))
    const ox = x + (line[i][0] - x) * f,
      oy = v + (line[i][1] - v) * f
    if (!dry) b.line(c.ice, x, v, ox, oy)
    if (f < 1) return [ox, oy, 0]
  }
  const u = smooth((clock - dryAt) / (9 - dryAt))
  return [l + (481 - l) * u, h + (-28 - h) * u - 25 * sin(PI * u), 4 * sin(PI * u)]
}

export function folio(b, c, g, t, plan) {
  const { d, disk, line } = b
  const dry = g.finds.has(plan.key)
  const [, a, z, y] = plan.roofs[0]
  const [, l, r, h] = plan.roofs[1]
  const mid = round((l + r) / 2)
  const shine = blend(c.steel, c.ice, 0.6)
  const stroke = dry ? shine : c.steel + 'a0'
  // A half-erased belfry nested in the valley of the previous folds.
  if (dry) {
    hull(b, c.iron, [
      [l + 8, h],
      [r - 7, h],
      [a + 4, y],
      [z - 4, y],
      [z - 45, y + 29],
      [r - 6, y + 31],
      [r - 29, y + 55],
      [l + 15, y + 23],
    ])
    hull(b, c.dark, [
      [l + 9, h],
      [mid, h],
      [mid, y + 42],
      [l + 9, y + 24],
    ])
    hull(b, blend(c.iron, c.steel, 0.27), [
      [r - 12, h],
      [a + 4, y],
      [z - 5, y],
      [z - 48, y + 22],
      [r - 12, y + 22],
    ])
    for (let i = 0; i < 11; i++) line(c.steel + '5a', l + 10 + i * 6, y + 9, l + 22 + i * 6, y + 21)
    disk(c.ink, mid, h + 35, 23)
    disk(c.steel, mid, h + 35, 20)
    disk(c.dark, mid, h + 35, 17)
    disk(c.ice, mid, h + 33, 10, 11)
    disk(c.dark, mid + 5, h + 29, 9)
    if (g.finds.has(plan.roost)) halo(b.ctx, mid, h + 35, 34, c.light)
    for (let i = 0; i < 3; i++) d(c.ice, a + 5 + 14 * i, y + 12, 6, 9)
  }
  for (const [x, v, end] of [
    [l + 8, h + 5, y + 24],
    [r - 7, h + 5, y + 27],
    [z - 5, y + 4, y + 14],
  ]) {
    line(stroke, x, v, x, end)
    if (!dry) {
      line(stroke, x - 6, v, x + 6, v)
      line(stroke, x, v - 6, x, v + 6)
    }
  }
  if (!dry) {
    for (const [, start, end, top] of plan.roofs)
      for (let x = start; x < end; x += 9) d(c.steel, x, top, 3)
    line(stroke, l + 8, y + 24, r - 7, y + 27)
    for (let k = 0; k < 44; k++)
      d(stroke, mid + cos((k * PI) / 22) * 22, h + 35 + sin((k * PI) / 22) * 22)
  }
  if (!g.finds.has('ink-bridge')) d(c.steel, 481, -28, 348 * nib(t))
  const [x, v, tilt] = pencil(b, c, t, plan, dry)
  hand(b.ctx, round(x), round(v), round(tilt))
  halo(b.ctx, x, v, 22, c.light)
  if (dry) {
    for (const [, start, end, top] of plan.roofs) page(b, c, start, end, top, c.steel)
    flock(b, c, g, t, plan)
  }
}
