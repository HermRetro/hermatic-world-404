import * as warren from '../living/warren.js'
import { clipSlope } from '../scenery/paths.js'
import { strata, exposure } from './strata.js'
import { roadside, mole } from '../hollows/echoes.js'
import { frontage, openingArt } from '../hollows/marks.js'
import { brush } from '../../art/brush.js'
import { hull } from '../../lands/kit/behind/marks.js'
import { halo } from '../scenery/light.js'
import { jewel, traces } from '../adventure/pocket.js'
import { signatures } from './cuts.js'
import { current, open, waterHeight } from './under.js'
import { vault, mouse, seal } from './vaults.js'
const { sin, cos, round, max, min, abs } = Math
// Reflected light is local. Even the railway has no visible surface sky.
const tones = {
  flour: ['#221929', '#432637', '#734047', '#b36747', '#ffb863', '#ffedaf'],
  rookery: ['#151d32', '#19313c', '#295052', '#538470', '#a7d497', '#fff2a8'],
  nursery: ['#211b37', '#302140', '#543454', '#8c5265', '#e3a568', '#ffdc98'],
  lung: ['#241c30', '#402739', '#743e40', '#ae6650', '#e59751', '#ffdb8a'],
  whale: ['#101533', '#14284a', '#1d465f', '#367283', '#60c2ca', '#b1ffee'],
  tide: ['#111932', '#1c2844', '#244356', '#386876', '#76bab5', '#ffdc8a'],
  choir: ['#181639', '#302458', '#513979', '#825998', '#e39cda', '#fff5c2'],
  ice: ['#171d40', '#242e58', '#35507c', '#537da8', '#97d1e7', '#e1ffff'],
  hush: ['#15152c', '#24213b', '#433753', '#675573', '#c58b78', '#ffe797'],
  margin: ['#0e1937', '#152950', '#1c3e6e', '#346198', '#85b7e5', '#fff7d3'],
  weft: ['#1e193c', '#31234e', '#4e3767', '#834963', '#f2877e', '#ffd4a9'],
  orchard: ['#25182b', '#492137', '#773442', '#b85841', '#ed8534', '#fff286'],
  zero: ['#181531', '#2d2346', '#533358', '#8d506a', '#d88a6d', '#ffec9b'],
}
function color(id) {
  const [ink, deep, stone, face, glow, lamp] = tones[id]
  return { ink, deep, stone, face, glow, lamp }
}
function grating(b, c, p, g, t) {
  const { d, line, disk } = b,
    { x, ground, cut } = p,
    y = round(p.y)
  const lit = open(g, cut, p)
  const face = lit ? c.lamp : c.face
  if (p.lock === 'zero')
    for (const [i, id] of signatures.entries())
      seal(b, id, x - 23 + i * 23, y - 18, c, g.finds.has('seal-' + id))
  if (!lit) {
    if (p.lock === 'house' || p.lock === 'prism') jewel(b, x, y - 12, 7)
    if (p.lock === 'bell') {
      disk(c.ink, x, y - 7, 7)
      disk(c.glow, x, y - 8, 5)
      d(c.lamp, x - 7, y - 5, 15, 2)
      d(c.lamp, x - 1, y - 15, 3, 2)
    }
    if (p.lock === 'bird') {
      for (let i = 0; i < 5; i++)
        line(c.stone, x - 14 + i * 7, y, x - 18 + i * 9, y - 12 - 7 * sin(i), 2)
    }
  }
  if (cut.id === 'flour') {
    const a = sin(t * 1.4),
      u = x - 37 + 34 * a
    if (a < 0.94) mouse(b, c, u, ground.surface(u), cos(t * 1.4) < 0 ? -1 : 1, t)
  }
  for (let i = -19; i <= 19; i++) {
    const v = round(ground.surface(x + i))
    if (['rookery', 'ice', 'orchard', 'nursery', 'whale'].includes(cut.id)) {
      const edge = 1 - Math.abs(i) / 20
      d(c.ink, x + i, v, 1, 3 + edge * 9)
      d(i % 5 === 0 ? c.face : face, x + i, v, 1, 2)
      if (i % 6 === 0) d(c.stone, x + i, v + 3, 1, edge * 5)
      continue
    }
    d(c.ink, x + i, v, 1, 7)
    d((i + 20) % 6 < 2 ? c.stone : face, x + i, v, 1, 2)
    if ((i + 20) % 6 < 2) d(c.face, x + i, v + 2, 1, 4)
  }
  if (lit && cut.id === 'rookery') {
    for (const dir of [-1, 1]) {
      const u = x + 24 * dir,
        v = ground.surface(u)
      b.disk(c.glow, u, v + 3, 4, 2)
      for (const j of [-1, 0, 1]) b.line(c.glow, u, v + 2, u + dir * (4 + j * 3), v - 3 + j)
    }
  }
  if (lit) {
    halo(b.ctx, x, y + 6, 29, c.glow)
    for (let i = 0; i < 5; i++) d(c.lamp, x + 11 * sin(i * 36 + t), y + 2 - ((t * 12 + i * 6) % 30))
  }
}

function shaft(b, c, p, bed, g, t) {
  const { d, line } = b,
    x = p.x,
    low = round(bed.surface(x)),
    top = round(p.y) + 2
  d(c.ink, x - 31, top, 63, low - top)
  d(c.deep, x - 23, top, 47, low - top)
  d(c.ink, x - 13, top, 27, low - top)
  for (const dir of [-1, 1]) {
    const u = x + dir * 18
    d(c.face, u, top, 1, low - top)
    d(c.stone, u - dir * 2, top, 1, low - top)
    d(c.deep, x + dir * 29, top, 2, low - top)
    for (let i = top + 8; i < low - 22; i += 43) {
      d(c.stone, u - 4, i, 9, 5)
      d(c.glow, u - 1, i, 3, 2)
      if (Math.abs(g.hero.y - i) < 23) d(c.lamp, u - 1, i, 3, 2)
      line(c.stone, u, i, u + dir * 10, i + 9, 2)
    }
  }
  const active = g.shaft && current(g).mouths[g.shaft.index] === p
  const y = active ? g.hero.y : low
  for (const side of [-1, 1]) {
    const u = x + side * 18
    d(c.ink, u - 5, y - 14, 11, 21)
    d(c.face, u - 3, y - 12, 7, 14)
    d(c.glow, u - 1, y - 11, 3, 10)
    b.disk(c.ink, u, y - 5, 5)
    b.disk(c.stone, u, y - 5, 3)
    b.disk(c.lamp, u, y - 5, 1)
    line(c.ink, u, y + 5, x, y + 14, 3)
    line(c.face, u, y + 5, x, y + 14)
  }
  d(c.ink, x - 25, y, 51, 9)
  d(c.lamp, x - 23, y, 47, 2)
  d(c.face, x - 23, y + 2, 47, 3)
  halo(b.ctx, x, y - 10, 42, c.glow)
  for (let i = 0; i < 10; i++) d(c.glow, x + 11 * sin(i * 14 + t), low - ((i * 11 + t * 23) % 103), 1, 3)
}

function ledge(b, c, w, bed, id) {
  const { line, d } = b,
    x = w.left,
    r = w.right,
    y = w.top
  if (w.solid) {
    d(c.ink, x, y, r - x, w.bottom - y)
    for (let i = 0; i < 7; i++) {
      d(c.stone, x + 1 + i * 10, y + 2, 9, 39)
      d(c.face, x + 1 + i * 10, y + 3, 2, 33)
    }
    d(c.glow, x, y, r - x, 2)
    return
  }
  if (['flour', 'tide', 'hush', 'zero', 'lung'].includes(id)) {
    for (const u of [x + 12, r - 13]) {
      const h = bed.surface(u) - y
      d(c.ink, u - 3, y, 7, h)
      d(c.stone, u - 1, y, 2, h)
      line(c.ink, u, y + 25, u + (u < r - 13 ? 20 : -20), y + 4, 4)
    }
    d(c.ink, x, y, r - x, 10)
    d(c.stone, x, y + 2, r - x, 4)
    for (let i = x; i < r - 5; i += 17) d(c.face, i, y + 2, 2, 4)
  } else if (id === 'margin' || id === 'weft') {
    for (let i = x; i < r; i += 20) {
      hull(b, c.stone, [
        [i, y],
        [min(r, i + 10), y + 13],
        [min(r, i + 20), y],
      ])
      line(c.glow, i, y, min(r, i + 10), y + 12)
    }
  } else {
    const m = round((x + r) / 2)
    hull(b, c.ink, [
      [x, y],
      [r, y],
      [r - 9, y + 13],
      [m + 6, y + 26],
      [x + 8, y + 10],
    ])
    hull(b, c.stone, [
      [x, y],
      [r, y],
      [m, y + 11],
      [x + 7, y + 6],
    ])
    line(c.face, x + 4, y + 3, r - 5, y + 3, 2)
    for (let i = x + 14; i < r - 10; i += 11) {
      const h = 6 + abs(12 * sin(i))
      d(c.stone, i, y + 5, 2, h)
      d(c.face, i, y + 3, 1, h)
    }
  }
  d(c.lamp, x, y, r - x, 2)
}
function pool(b, c, cut, g, t, l, r, yMax) {
  const y = round(waterHeight(g, cut)),
    { d } = b
  for (let i = l; i < r; i++) {
    const bed = cut.bed.surface(i)
    if (bed < y) continue
    const h = min(bed, yMax) - y
    if (h < 0) continue
    d('#1759917c', i, y, 1, h)
    d(c.glow, i, y + sin(t + i * 0.04), 1, 2)
    const f = sin(i * 0.17 - t) + cos(i * 0.082 + t)
    if (f > 1) d(c.lamp, i, y + 3)
    if (f < -0.96) d(c.glow + '88', i, y + 14 + 3 * sin(i * 0.04 + t))
  }
  for (let i = 0; i < 23; i++) {
    const x = cut.pool.from + i * 11 + 3 * cos(i + t),
      v = y + ((((i * 31 - 17 * t) % 77) + 77) % 77)
    if (v < cut.bed.surface(x)) d(c.lamp, x, v, 1, 2)
  }
}

// Keep the ceiling clear of every optional shelf. The walls close around
// the ends so the player never sees a second street through the earth.
function gallery(b, c, cut, g, t, ox, oy, W, H) {
  const { ctx, d } = b,
    { start, datum, bed, id, left, right, mouths } = cut
  const l = max(ox, left),
    r = min(ox + W, right)
  const lo = oy + H
  // During the winch ride the street stays above its own entrance.
  const p = g.shaft ? mouths[g.shaft.index] : null
  const floor = oy - 9
  ctx.save()
  if (p) {
    // Keep the banks, cuttings and neighbouring roofs intact until
    // the camera is below them. Follow the whole cross-section.
    clipSlope(ctx, ox, ox + W, lo, (i) => round(p.ground.surface(i)) + 8, 2, true)
  }
  d(c.ink, ox, oy, W, H)
  strata(b, c, cut, ox, oy, W, H)
  ctx.save()
  ctx.beginPath()
  ctx.rect(l, oy, r - l, H)
  ctx.clip()
  d(c.deep, l, floor + 8, r - l, lo - floor)
  for (let i = l; i < r; i += 3) {
    const y = bed.surface(i) - 142 + 17 * cos(i * 0.017)
    d(c.stone + '69', i, y, 3, 412)
    const j = i - start
    if (sin(j * 0.09) + sin(j * 0.043) > 0.86) d(c.stone, i, y + 43, 3, 201)
  }
  ctx.save()
  ctx.translate(start, datum)
  vault(b, c, t, g, cut, l - start, r - start)
  ctx.restore()
  d(c.deep + '44', l, oy, r - l, H)
  if (id === 'nursery') warren.backBelow(b, g, cut, c, t)
  for (let i = l; i < r; i++) {
    const y = round(bed.surface(i)),
      u = i - start
    let roof = y - 177
    if (id === 'ice') roof -= Math.max(0, 161 - Math.abs(u - 606) * 0.47)
    if (id === 'orchard') roof -= 72
    for (const w of cut.steps)
      if (w.index > 0) roof = min(roof, w.top - 149 + max(w.left - i, 0, i - w.right) * 0.6)
    const side = max(0, 45 - min(i - left, right - i))
    roof = round(
      min(
        y + 8,
        roof +
          side * side * 0.16 +
          14 * sin(u * 0.037) +
          8 * sin(u * 0.081) +
          3 * cos(u * 0.351) +
          sin(1.5 * i),
      ),
    )
    const lip = round(3 + 2 * sin(i * 0.16) + 2 * cos(i * 0.07))
    const wall = round(11 + 13 * cos(u * 0.05) + 6 * sin(u * 0.13))
    d(c.stone, i, floor + 8, 1, roof - floor + 8 + lip)
    d(c.ink, i, floor + 8, 1, roof - floor)
    if (wall > 16) d(c.face, i, roof + 4, 1, wall - 11)
    // Bands of shale, with small seams of ore in the long shafts.
    for (let h = roof - 42; h > oy - 24; h -= 94) {
      const v = h + 19 * sin(0.021 * i) + 2 * cos(0.25 * i)
      d(c.deep + '79', i, v, 1, 8 + lip * 2)
      if (sin(0.071 * i + h) > 0.81) d(c.stone, i, v + 2, 1, 2)
    }
    d(c.ink, i, y, 1, max(1, lo - y))
    if (sin(0.081 * i) > 0.72) d(c.deep, i, y + 59 + 14 * cos(i * 0.32), 1, 2)
    d(c.deep, i, y, 1, 21 + lip + 15 * sin(u * 0.061))
    d(c.stone, i, y, 1, 4 + lip)
    d(c.face, i, y, 1, 4)
    d(c.lamp, i, y, 1, 2)
    if (sin(u * 0.63) > 0.8) d(c.glow, i, y - 1, 1, 3)
  }
  for (const w of cut.steps)
    if (
      !w.living &&
      (!w.secret || g.finds.has(w.secret)) &&
      w.index &&
      w.right >= l &&
      w.left < r &&
      (w.solid || w.top < waterHeight(g, cut))
    )
      ledge(b, c, w, bed, id)
  if (id === 'nursery') warren.drawBelow(b, g, cut, c, t)
  if (cut.id === 'nursery') mole(b, g, t, start + 1814, datum + 144)
  for (const s of g.site.path.sites)
    for (const gate of s.apertures)
      if (
        gate.outside.cut === cut &&
        g.finds.has(gate.needs) &&
        gate.at > l - frontage &&
        gate.at < r + frontage
      )
        openingArt(b, gate, g, t)
  if (cut.pool) pool(b, c, cut, g, t, l, r, lo)
  for (const p of mouths) if (p.x > l - 35 && p.x < r + 35) shaft(b, c, p, bed, g, t)
  if (signatures.includes(id)) {
    const x = start + cut.mark
    const lit = g.finds.has('seal-' + id)
    const y = bed.surface(x) - 23
    d(c.ink, x - 2, y, 5, 21)
    if (id === 'margin' && !lit) jewel(b, x, y, 9)
    else if (id === 'choir' && !lit) {
      d(c.glow, x - 9, y, 19, 4)
      b.disk(c.glow, x, y - 4, 6, 8)
      b.disk(c.lamp, x, y + 6, 2)
    } else seal(b, id, x, y, c, lit)
  }
  ctx.restore()
  for (const mouth of mouths)
    if (abs(mouth.x - ox - W / 2) < W / 2 + 191) exposure(b, c, cut, mouth, t, oy, H)
  ctx.restore()
  if (cut.pool && g.hero.y >= waterHeight(g, cut) && !g.reduced) {
    const h = g.hero
    for (let i = 0; i < 6; i++) {
      const y = h.y - 18 - ((t * 25 + i * 9) % 52)
      if (y >= waterHeight(g, cut))
        b.disk(c.lamp + 'aa', h.x + 10 * h.dir + 4 * sin(i + 3 * t), y, 1 + (i % 2))
    }
  }
  if (p) {
    // The carrier meets the very top of the street cut.
    const v = round(g.hero.y)
    d(c.lamp, p.x - 20, v, 41, 2)
  }
  traces(b, g, t)
}
export function wilds(ctx, g, ox, oy, W, H, t, pier = null) {
  ctx.save()
  ctx.translate(-ox, -oy)
  const b = brush(ctx)
  const cut = current(g)
  if (cut) gallery(b, color(cut.id), cut, g, t, ox, oy, W, H)
  for (const s of g.site.path.sites) {
    if (s.right < ox - 80 || s.left > ox + W + 80) continue
    if (!cut && !pier) roadside(b, g, s, t, ox, ox + W)
    for (const gate of s.apertures)
      if (
        (!pier || gate.outside === pier) &&
        !cut &&
        gate.outside.bay &&
        gate.at > ox - frontage &&
        gate.at < ox + W + frontage
      )
        openingArt(b, gate, g, t)
    if (s.id === 'frames' && !cut && !g.finds.has('splice')) {
      const x = s.left + 2586
      jewel(b, x, s.floor.surface(x) - 20, 8)
    }
    for (const p of s.mouths) {
      if (pier && p.ground !== pier) continue
      if (p.x < ox - 80 || p.x > ox + W + 80 || p.y < oy - 18 || p.y > oy + H + 42) continue
      if (!cut || (g.shaft && cut === p.cut)) grating(b, color(p.cut.id), p, g, t)
    }
  }
  ctx.restore()
}
