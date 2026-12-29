import { paint } from '../life/craft.js'
import { booth } from '../life/pastimes.js'
import { palette } from '../scenery/palettes.js'
import { brush } from '../../art/brush.js'
import { hull } from '../../lands/kit/behind/marks.js'
import { halo } from '../scenery/light.js'
import { woodcut } from '../scenery/woodcut.js'
import { axle, basin, fair, gates, gondola, waterline } from './grounds.js'
import { lens, ringHits } from './tools.js'
import { foundations, ink, brass, copper, ivory, gold, rose, rim } from './ironwork.js'

const { sin, cos, round, abs, min, PI } = Math
const turn = 2 * PI
const teal = '#266278',
  tealLight = '#63b4af',
  sea = '#12324e',
  red = '#7c3451'

export function bell(b, x, y, s, lit = false) {
  const { d, disk } = b
  const light = lit ? ivory : gold
  disk(ink, x, y - 9 * s, s * 3)
  disk(copper, x, y - 9 * s, s * 2)
  disk(ink, x, y + 5 * s, s * 3)
  disk(light, x, y + 5 * s, s * 2)
  for (let i = -9 * s; i <= 5 * s; i++) {
    const v = i / s
    const w = round((4.6 + (v < -5 ? -((v + 5) ** 2) * 0.19 : 3 * ((v + 5) / 10) ** 3)) * s)
    d(ink, x - w - 1, y + i, 2 * w + 3, 2)
    d(lit ? gold : brass, x - w, y + i, 2 * w + 1)
    d(lit ? ivory : copper, x - w * 0.5, y + i, w * 0.9)
  }
  d(light, x - 5 * s, y - 4 * s, 10 * s, 1)
  d(light, x - 7 * s, y + 3 * s, 14 * s, s)
  d(ink, x - 7 * s, y + 6 * s, 14 * s, s)
}

function locks(b, g, t) {
  const { d, line, disk, ctx } = b
  const open = g.finds.has('sluices')
  const drop = open ? min(1, (g.time - (g.foundAt.sluices ?? -5)) * 1.6) : 0
  const raised = g.reduced ? Number(open) : drop
  const echo = g.echo
  const age = echo && echo.id === 'sunset-lake' ? g.time - echo.at : 999
  const y = round(197 - raised * 69)
  // A separate cable climbs from each bell to the two halves of the
  // ratchet. Even a single strike briefly takes up that cable's slack.
  d(ink, 2227, 126, 132, 84)
  for (let j = 0; j < 29; j++) {
    const x = 2229 + j * 4.5
    d('#24485d', x, 129, 3, 80)
    const len = 18 + 21 * sin(t * 4 + j) ** 2
    d('#61c5bf', x, 205 - len, 1, len)
  }
  for (const [i, u] of gates.entries()) {
    const side = i === 0 ? 1 : -1
    const hit = age < 1.6 && ringHits(u, 181, echo)
    const light = hit || open
    const dY = hit && !open && !g.reduced ? round(16 * sin((PI * age) / 1.6)) : 0
    const x = 2293 - 65 * side
    d('#272740', x + (i ? -65 : 0), 123, 66, y - 112 - dY)
    for (let v = 123; v < y + 11 - dY; v += 8) d('#595066', x + (i ? -64 : 1), v, 65, 2)
    d(brass, x + (i ? -64 : 1), y + 9 - dY, 65, 2)
    d(ink, u - 1, 145, 3, 27)
    const col = light ? gold : '#775970'
    line(col, u, 146, u, 89, 2)
    line(col, u, 89, 2293, 89, 2)
    disk(ink, u, 90, 6)
    disk(col, u, 90, 4)
    if (light) halo(ctx, u, 177, 35, gold)
    const xbell = u + (hit && !g.reduced ? round(4 * sin(19 * age) * (1 - age / 1.6)) : 0)
    bell(b, xbell, 181, 1.65, light)
    for (let j = 0; j < 4; j++) d(col, u + side * (24 + j * 15), 176, 2, 2)
  }
  disk(ink, 2293, 90, 15)
  disk('#784055', 2293, 90, 12)
  disk('#201730', 2293, 90, 10)
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4 + raised * PI * 0.74
    line(open ? gold : copper, 2293, 90, 2293 + 9 * cos(a), 90 + 9 * sin(a), 2)
  }
  disk(ink, 2293, 90, 5)
  disk(open ? ivory : copper, 2293, 90, 3)
  if (open) halo(ctx, 2293, 90, 38, copper)
}

function ring(b, x, y, r, color) {
  let a = x + r,
    v = y
  for (let j = 1; j <= 96; j++) {
    const u = x + r * cos((j * turn) / 96),
      w = y + r * sin((j * turn) / 96)
    b.line(color, a, v, u, w)
    a = u
    v = w
  }
}

function carriage(b, g, w, on, wet) {
  const { d, disk, ctx, line } = b
  const { index, top: y, x } = w
  const mail = index === axle.letter
  const lit = on || mail
  const col = mail ? rose : on ? '#407778' : '#25465a'
  const trim = mail ? copper : tealLight
  const bottom = y + 24
  // Each gondola hangs below its level roof as the hub turns.
  d(ink, x - 27, y + 1, 55, 23)
  d(col, x - 25, y + 4, 51, 18)
  for (let i = -2; i <= 2; i++) {
    d(ink, x + i * 9 - 4, y + 6, 9, 11)
    d(lit ? gold : '#355e6b', x + i * 9 - 3, y + 7, 7, 9)
    d(lit ? ivory : '#588489', x + i * 9 - 3, y + 7, 7, 2)
  }
  for (let i = 0; i < 7; i++) {
    const r = 31 - round(i * i * 0.33)
    d(ink, x - r, bottom - 5 + i, 2 * r + 1)
    d(col, x - r + 2, bottom - 5 + i, 2 * r - 3)
  }
  d(trim, x - 29, y + 20, 59)
  for (const s of [-1, 1]) disk(trim, x + s * 24, y + 22, 1)
  if (mail) {
    d(ink, x - 9, y + 7, 19, 13)
    d(ivory, x - 7, y + 9, 15, 9)
    line(rose, x - 7, y + 9, x, y + 14)
    line(rose, x + 7, y + 9, x, y + 14)
    if (g.finds.has('postmark')) disk(rose, x + 2, y + 12, 3)
  }
  if (lit) halo(ctx, x, y + 12, mail ? 44 : 26, mail ? gold : '#ff993c')
  d(ink, x - 33, y - 1, 67, 6)
  d(wet ? '#3e777f' : mail ? ivory : gold, x - 32, y, 65, 2)
  d(trim, x - 29, y + 3, 59)
}

function wheel(b, g, site, lineY) {
  const { x, y, radius: r } = axle
  const { line, disk, ctx } = b
  const open = g.finds.has('sluices')
  const active = g.finds.has('postmark')
  const time = open ? g.rotation : 0
  for (const n of [r - 17, r - 8, r, r + 3]) ring(b, x, y, n, n === r ? '#b58263' : ink)
  for (let i = 0; i < 16; i++) {
    const a = (i * turn) / 16 + time * 0.32
    const pt = (v, q = a) => [x + cos(q) * v, y + sin(q) * v]
    line(ink, ...pt(13), ...pt(r), 3)
    line(i % 2 ? teal : '#6c5466', ...pt(12), ...pt(r))
    line('#624557', ...pt(r - 17), ...pt(r - 1, a + turn / 32))
    line('#624557', ...pt(r - 17), ...pt(r - 1, a - turn / 32))
    if (active) {
      const [u, v] = pt(r + 2, a + turn / 32)
      disk(i % 2 ? ivory : copper, u, v, 2)
      halo(ctx, u, v, 13, gold)
    }
  }
  disk(ink, x, y, 27)
  disk(brass, x, y, 23)
  disk('#341f38', x, y, 21)
  for (let i = 0; i < 8; i++) {
    const u = (i * PI) / 4 + time * 0.32
    hull(b, i % 2 ? copper : gold, [
      [x + 4 * sin(u), y - 4 * cos(u)],
      [x + 19 * cos(u), y + 19 * sin(u)],
      [x - 4 * sin(u), y + 4 * cos(u)],
    ])
  }
  disk(ink, x, y, 6)
  disk(gold, x, y, 4)
  if (active) halo(ctx, x, y, 63, gold)
  for (let i = 0; i < axle.cabins; i++) {
    const w = gondola(site, time, i)
    carriage(b, g, w, active, !open || w.top >= lineY)
  }
}

function horse(b, x, y, scale, lit) {
  const { line, disk } = b
  const color = lit ? ivory : '#619393'
  const spot = lit ? rose : teal
  const p = (u, v) => [x + scale * u, y + scale * v]
  const stroke = (c, a, v, z, w, s) => line(c, ...p(a, v), ...p(z, w), s * scale)
  // Sea-horses from the mail boat crest, curved necks and a curled tail.
  stroke(ink, -6, 0, -10, -14, 8)
  stroke(spot, -4, 1, -8, -13, 6)
  disk(ink, ...p(0, 3), 15 * scale, 8 * scale)
  disk(color, ...p(0, 3), 13 * scale, 6 * scale)
  stroke(color, -8, -12, -6, 2, 5)
  disk(color, ...p(-10, -10), 6 * scale, 4 * scale)
  stroke(color, -16, -8, -12, -11, 4)
  stroke(color, -8, -11, -9, -16, 2)
  disk(ink, ...p(-11, -11), scale)
  disk(spot, ...p(2, 0), 6 * scale, 4 * scale)
  stroke(color, -11, 6, -16, 3, 3)
  stroke(color, -16, 3, -18, 9, 2)
  stroke(color, 6, 7, 10, 13, 3)
  stroke(color, 10, 13, 15, 14, 2)
  stroke(spot, 10, 1, 17, -2, 3)
  stroke(spot, 17, -2, 22, 5, 3)
  stroke(spot, 22, 5, 25, 6, 2)
}

function merryGoRound(b, g, t) {
  const { d, disk, line, ctx } = b
  const active = g.finds.has('carousel')
  const x = 2902
  const crown = 327
  const light = active ? gold : '#986473'
  const v = active ? t * 0.54 : 0.49
  // The canvas curtains and the horses turn on separate drums.
  d(ink, x - 100, 498, 201, 50)
  for (let i = -4; i <= 4; i++) {
    const u = x + i * 21
    d('#322038', u - 9, 505, 19, 43)
    d('#653049', u - 8, 505, 15, 36)
    d('#48253d', u - 7, 508, 13, 32)
    d('#774357', u - 6, 509, 1, 30)
    if (i % 2 === 0) {
      disk('#341e3c', u, 523, 5)
      disk(active ? gold : '#995861', u, 523, 3)
    }
  }
  d('#361e38', x - 106, 539, 213, 10)
  d('#753650', x - 105, 540, 211, 2)
  d(ink, x - 112, 492, 225, 14)
  d(red, x - 109, 492, 219, 12)
  d('#8f4450', x - 110, 492, 221, 2)
  d(brass, x - 103, 503, 207, 2)
  for (let i = -5; i <= 5; i++) d(light, x + i * 19 - 1, 497, 3, 3)
  d(ink, x - 19, 366, 38, 126)
  d(red, x - 16, 366, 32, 126)
  for (let j = 0; j < 16; j++) {
    const u = sin(v + j * 0.7)
    d('#c57959', x + u * 15, 373 + j * 7, 2, 7)
  }
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < 8; i++) {
      const a = (i * PI) / 4 + v
      if (Number(sin(a) > 0) !== pass) continue
      const u = x + 93 * cos(a)
      const y = 450 + 9 * sin(a) + 8 * cos(3 * a + t * Number(active))
      d(pass ? brass : teal, u - 1, 385, 3, 106)
      d(pass ? light : tealLight, u, 385, 1, 105)
      if (abs(sin(a)) > 0.16) horse(b, u, y, pass ? 1.02 : 0.72, active && !!pass)
    }
  }
  for (let i = -111; i <= 111; i++) {
    const a = abs(i) / 111
    const y = round(crown + 61 * a ** 0.53)
    d(ink, x + i, y - 2, 1, 405 - y)
    const height = round(388 + 10 * (1 - a * a))
    d(i % 2 ? red : '#633453', x + i, 388, 1, height - 383)
  }
  for (let i = 0; i < 12; i++) {
    const a = -111 + i * 18.5
    const pts = [[x, crown]]
    for (let j = 0; j < 9; j++) {
      const u = j / 8
      pts.push([x + (a + 18.5) * u * u, crown + 62 * u])
    }
    for (let j = 8; j >= 0; j--) {
      const u = j / 8
      pts.push([x + a * u * u, crown + 62 * u])
    }
    const tint = i % 2 ? (active ? '#de674b' : '#873e53') : active ? '#eec285' : '#b6806a'
    hull(b, tint, pts)
    disk(ink, x + a + 9, 395, 10, 10)
    disk(tint, x + a + 9, 394, 9, 8)
    disk(light, x + a + 9, 396, 2)
    if (active) halo(ctx, x + a + 9, 396, 13, gold)
  }
  d(ink, x - 113, 387, 227, 6)
  d(light, x - 111, 388, 223, 2)
  d(ink, x - 2, 287, 5, 41)
  d(brass, x - 1, 287, 2, 41)
  disk(light, x, 328, 4)
  hull(b, rose, [
    [x, 287],
    [x + 28, 292 + sin(t) * 2],
    [x + 17, 298 + sin(t) * 2],
    [x + 22, 304],
    [x, 300],
  ])
  // The lens feeds the ornamental rod down the flank of the canopy.
  line(ink, lens.x - 2, lens.y, lens.x - 2, 382, 5)
  line(active ? ivory : brass, lens.x, lens.y, lens.x, 376)
  disk(ink, lens.x, lens.y, 17)
  disk(brass, lens.x, lens.y, 14)
  disk(sea, lens.x, lens.y, 11)
  const gem = active ? ivory : '#92ebe3'
  hull(b, gem, [
    [lens.x, lens.y - 8],
    [lens.x + 7, lens.y + 6],
    [lens.x - 7, lens.y + 6],
  ])
  if (active) halo(ctx, lens.x, lens.y, 49, gold)
}

function water(b, g, t, y) {
  const { d, disk, line } = b
  const { pool, quay, bed } = basin
  const w = quay - pool
  const bottom = bed + 53
  const h = bottom - y
  if (y > bed) return
  d('#0e5e8161', pool, y, w, h)
  for (let i = 0; i < 12; i++) {
    const rise = (h * i) / 12
    d('#0b1d390c', pool, y + rise, w, h - rise)
  }
  for (let i = 0; i < 140; i++) {
    const x = pool + 2 + ((53 * i + 10 * sin(i + t * 0.46) + 13) % (w - 36))
    const v = y + ((i * 79) % 31) + 3 * cos(t * 1.2 + i)
    d(i % 4 ? '#77e6db61' : '#bffffdaa', x, v + 4, 4 + (i % 17))
  }
  d(tealLight, pool, y, w)
  d('#4bcac36e', pool, y + 1, w, 3)
  for (let i = 0; i < 56; i++) {
    const x = pool + ((13 * i + 40 + 24 * sin(i * 3 + t)) % (w - 67))
    const v = round(y + h - ((i * 34 + t * 12) % h))
    if (v >= bed || v < y + 6) continue
    if (i % 3 === 0) disk('#5fdad67f', x, v, 1)
    else d('#95d4e55a', x, v)
  }
  if (h > 95) {
    for (let i = 0; i < 13; i++) {
      const u = (i * 17 + t * 38) % (2 * w)
      const dir = u < w ? 1 : -1
      const x = pool + 22 + (abs(u - w) * (w - 52)) / w
      const v = y + h * 0.31 + 24 * sin(t + i) + (i % 3) * 6
      const s = i % 2 === 0 ? 1 : 0.7
      disk('#123750', x, v, 9 * s, 4 * s)
      hull(b, '#14354c', [
        [x + dir * 5, v],
        [x + dir * 14, v - 5],
        [x + dir * 13, v + 6],
      ])
      line(tealLight, x + dir * 6, v - 2, x - dir * 5, v - 2)
      d(ivory, x - dir * 5, v - 1)
    }
  }
}

let walls
export function fairground(ctx, g, site, ox, oy, W, t) {
  if (ox + W < basin.west || ox > basin.east || oy + ctx.canvas.height < -80) return
  if (!walls) {
    const cut = woodcut(basin.east - basin.west, 790, 792, -basin.west, 80)
    foundations(cut.b, site)
    walls = cut.finish()
  }
  ctx.save()
  ctx.translate(-ox, -oy)
  ctx.drawImage(walls, basin.west, -80)
  const b = brush(ctx)
  const y = round(waterline(g))
  if (ox < 2450) {
    locks(b, g, t)
    // A brass lip, tied to the same two bells, marks the drop from above.
    for (let x = 2226; x <= 2365; x++) {
      const v = round(site.floor.surface(x))
      b.d('#734456', x, v + 2, 1, 6)
      b.d(gold, x, v, 1, 2)
      if ((x - 2226) % 13 === 0) b.d(ink, x, v + 3, 1, 4)
    }
    for (const x of [2226, 2365]) {
      const v = round(site.floor.surface(x))
      b.d(ink, x - 3, v - 19, 7, 28)
      b.d(brass, x - 2, v - 17, 4, 17)
      b.disk(ink, x, v - 19, 6)
      b.disk(gold, x, v - 19, 4)
      b.line(brass, x, v + 9, x === 2226 ? 2176 : 2410, 86)
    }
  }
  if (ox + W > basin.pool && ox < basin.quay) {
    wheel(b, g, site, y)
    merryGoRound(b, g, t)
    // Weight-bearing edges read in front of the machinery.
    for (const w of site.platforms)
      if (w.trail === fair && w.left >= basin.pool && w.right < basin.quay)
        rim(b, w.left, w.top, w.right - w.left + 1)
    water(b, g, t, y)
  }
  if (g.finds.has('sluices') && ox < 3395 && ox + W > 3255)
    booth(b, paint(palette(site, g.night)), g, 3325, basin.lip)
  ctx.restore()
}
