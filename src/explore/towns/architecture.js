import { siding, lights } from './cladding.js'
import { roofs, shopSign, industry, frontageDetail } from '../expansions/workplaces.js'
import { shopkeeper } from '../life/shopkeepers.js'
import { runningShop, shopfront } from './trades.js'
import { residents } from '../life/people.js'
import { blend } from '../scenery/palettes.js'
import { halo } from '../scenery/light.js'
import {
  wheel,
  lamp,
  flame,
  bag,
  crate,
  lineOf,
  kiteFlag,
  bookcase,
  note,
  flowers,
} from '../life/craft.js'
import { buildLevels, liftCar, cutaway } from '../life/joinery.js'
import { brush } from '../../art/brush.js'

const { round, abs, sin, cos, sqrt, max } = Math

// Eave, ridge, roof material and roof profile. A house has to contain both
// sills, including the rear door displaced along the upstairs street.
const designs = {
  ...roofs,
  dye: [122, 52, 'pine', 'salt'],
  sail: [101, 82, 'red', 'gable'],
  dispatch: [126, 51, 'red', 'hip'],
  hangar: [116, 82, 'iron', 'dome'],
  seed: [131, 59, 'red', 'cap'],
  pit: [98, 45, 'pine', 'arch'],
  cistern: [115, 39, 'steel', 'bowl'],
  belfry: [91, 89, 'pine', 'bell'],
  wool: [130, 74, 'wood', 'barn'],
  foundry: [110, 46, 'iron', 'teeth'],
  winder: [95, 60, 'shade', 'clock'],
  charcoal: [111, 87, 'pine', 'gable'],
  fold: [121, 66, 'steel', 'pages'],
  binding: [101, 65, 'red', 'books'],
}

function pane(b, c, x, y, w, h, lit = true) {
  const { d } = b
  d(c.ink, x - w / 2 - 3, y - h - 3, w + 6, h + 7)
  d(c.wood, x - w / 2 - 2, y - h - 2, w + 4, h + 4)
  d(c.ink, x - w / 2 - 1, y - h - 1, w + 2, h + 2)
  d(lit ? c.grain : c.iron, x - w / 2, y - h, w, h)
  d(lit ? c.light : c.steel, x - w / 2, y - h, w, h * 0.59)
  d(c.dark, x - 1, y - h, 2, h)
  d(c.dark, x - w / 2, y - h * 0.41, w, 2)
  d(c.ink, x - w / 2 - 6, y + 3, w + 12, 5)
  d(c.grain, x - w / 2 - 5, y + 3, w + 10, 2)
}

function crown(style, v) {
  const a = abs(v)
  switch (style) {
    case 'marquee':
      return a < 0.27 ? 1 : a < 0.59 ? 0.75 : a < 0.8 ? 0.5 : 0.24
    case 'coach':
      return (1 - v ** 6) ** 0.54
    case 'cocoon':
      return 0.3 * (1 - a) + 0.7 * Math.sqrt(1 - a * a)
    case 'reed':
      return (1 - a) ** 1.4
    case 'lantern':
      return a < 0.18 ? 1 : (1 - a) * 0.59
    case 'keel':
      return Math.min(1, (1 - a) ** 0.66 * 1.12)
    case 'kiln':
      return a < 0.23 ? 1 : 0.67 * (1 - a * a)
    case 'cap':
    case 'dome':
    case 'arch':
      return sqrt(max(0, 1 - v * v))
    case 'salt':
      return v < -0.4 ? (v + 1) / 0.6 : (1 - v) / 1.4
    case 'hip':
      return Math.min(1, (1 - a) * 1.7)
    case 'bell':
      return 0.25 * (1 - a) + 0.75 * (1 - a) ** 4
    case 'barn':
      return Math.min(1 - a * 0.68, (1 - a) * 1.62)
    case 'bowl':
      return 0.4 + 0.6 * a * a
    case 'teeth':
      return 0.35 + (((v + 1) * 1.5) % 1) * 0.65
    case 'pages':
      return 0.12 + 0.88 * abs(sin(v * 3.3)) ** 0.7
    case 'books':
      return v < -0.62 ? 0.73 : v < -0.2 ? 0.92 : v < 0.37 ? 0.59 : 0.84
    case 'clock':
      return a < 0.64 ? sqrt(1 - (v / 0.64) ** 2) * 0.68 + 0.32 : 0.32
    default:
      return 1 - a
  }
}

// Weather sits on the roof profile itself. Broken-up reflected light
// keeps the ridge distinct from the continuous lip of a playable walk.
function roofSkin(b, c, p, r, h, col, style, eave, frame, wall) {
  const { d, line, disk } = b
  const { plan } = p
  const span = r + 13
  const level = (x) => eave - round(h * crown(style, x / span))
  const paint = c[col],
    shade = blend(paint, c.ink, 0.43)
  const glint = blend(paint, c.edge, 0.51)
  const light = blend(paint, c.drift, 0.41)
  const shingle = ['ticket', 'dye', 'charcoal', 'wool', 'dispatch', 'sail', 'pilot'].includes(plan)
  const metal = ['clock', 'bowl', 'teeth', 'coach', 'dome', 'bell', 'kiln'].includes(style)
  const roofing = metal ? c.stone : frame
  for (let i = -span; i <= span; i++) {
    const y = level(i),
      drop = eave - y + 6
    const lit = i < 0 ? paint : shade
    d(c.ink, i, y - 3, 1, drop + 8)
    d(i % 13 === 0 ? frame : wall, i, y, 1, drop)
    const depth = Math.min(drop, round(8 + drop * 0.59))
    d(lit, i, y, 1, depth)
    d(i > 0 ? glint : light, i, y, 1, 2)
    if (shingle) {
      const course = plan === 'charcoal' ? 9 : 7
      for (let v = y + 2; v < y + depth; v++) {
        const j = eave - v
        if (j % course === 0) d(shade, i, v)
        else if ((i + 6 * Math.floor(j / course)) % 13 === 0) d(c.ink + '60', i, v)
        else if (j % course === course - 1 && i % 4 !== 0) d(glint, i, v)
      }
    } else if (style === 'cap' || style === 'arch') {
      if ((i + span) % 21 < 3) d(shade, i, y + 4, 1, depth - 1)
      if (drop > 24 && style === 'cap' && abs(i % 37) < 6) d(c.wood, i, y + 7, 1, 4)
    } else if (style === 'cocoon') {
      d(i < 0 ? c.pine : c.recess, i, y + 2, 1, depth - 2)
      for (let j = 8; j < depth; j += 10) d(c.sage + '76', i, y + j, 1, 2)
      if (abs(i) % 21 < 2) d(c.recess, i, y + 4, 1, depth)
    } else if (style === 'marquee') {
      if ((i + span) % 21 < 4) d(c.wood, i, y + 4, 1, drop - 4)
      d(c.grain, i, y + 4)
    } else if (style === 'books') {
      if (i % 22 === 0) d(c.mortar, i, y + 2, 1, drop)
      for (const j of [5, 8, 18]) if (j < depth) d(glint, i, y + j)
    } else if (style === 'pages') {
      for (let j = 3; j < 16; j += 4) d(c.cloth, i, y + j)
    } else if (metal) {
      if ((i + span) % 24 === 0) d(roofing, i, y + 1, 2, drop)
      if ((i + span) % 24 === 2) d(glint, i, y + 2, 1, drop - 2)
      if (drop > 26) d(shade, i, y + depth, 1, 3)
    }
    if (plan === 'moon') {
      const thick = round(7 + 3 * sin(i * 0.07) + 2 * sin(i * 0.18))
      d(c.stone, i, y - 2, 1, thick + 4)
      d(c.drift, i, y - 4, 1, thick + 3)
      d(c.snow, i, y - 4, 1, thick)
    }
  }
  if (plan === 'orbit' || plan === 'hangar') {
    const band = eave - round(h * 0.29)
    const width = round(span * 0.93)
    d(c.mortar, -width, band, 2 * width, 7)
    d(c.stone, -width, band + 1, 2 * width, 4)
    for (let i = -width + 6; i < width; i += 16) d(c.edge, i, band + 2, 2, 2)
    if (plan === 'orbit') {
      disk(c.mortar, -24, eave - h, 18, 6)
      d(c.iron, -40, eave - h - 7, 33, 7)
      d(c.edge, -38, eave - h - 8, 29, 2)
    }
  }
  // Clerestories face the same way as the gauges below.
  if (style === 'teeth')
    for (let i = 0; i < 3; i++) {
      const end = round(-span + (2 * span * (i + 1)) / 3) - 4
      const y = level(end)
      for (let j = 0; j < 3; j++) {
        const x = end - 7 - j * 8
        d(c.mortar, x, y + 15, 7, 16 - j * 3)
        d(plan === 'foundry' ? c.wood : c.edge, x + 1, y + 16, 4, 13 - j * 3)
      }
    }
  if (plan === 'charcoal' || plan === 'wool') {
    for (let j = -2; j <= 2; j++) {
      const y = eave - 34 + abs(j) * 6
      d(c.mortar, j * 8 - 3, y, 6, eave - y)
      d(frame, j * 8 - 2, y + 3, 2, eave - y - 6)
    }
  }
  if (plan === 'mosaic')
    for (let x = -r + 6; x < r; x += 19) line(c.mortar, x, level(x) + 2, x * 0.82, level(x) + 13, 2)
  if (plan === 'barrel' || plan === 'belfry') {
    const roof = plan === 'belfry' ? c.pine : c.iron
    for (let i = -r; i <= r; i += 7) {
      const y = level(i)
      line(roof, i, y + 3, i + 9 * Math.sign(i), eave, 3)
    }
  }
}

export function frontage(b, c, p) {
  const { d, disk } = b
  const [r, h, col, style] = designs[p.plan]
  const upper = -round(p.levels[0].rise),
    eave = upper - 74
  const iron = ['teeth', 'clock', 'bell', 'dome', 'bowl'].includes(style)
  const trim = iron ? c.steel : c.grain,
    frame = iron ? c.iron : c.shade
  const wall = blend(c.dark, c[col], 0.29)
  const foot = (x) => max(0, round(p.site.floor.surface(p.x + x) - p.y))
  siding(b, c, p, r, upper, eave, wall, foot)
  lights(b, c, p, r, upper)
  if (style === 'salt' || style === 'gable' || style === 'teeth' || style === 'barn') {
    const x = style === 'salt' ? 68 : -r + 29
    d(c.ink, x - 11, eave - h - 14, 22, h + 31)
    d(c.shade, x - 8, eave - h - 11, 15, h + 21)
    d(c.ink, x - 14, eave - h - 22, 28, 11)
    d(c.wood, x - 12, eave - h - 20, 24, 5)
    if (iron) for (let j = 0; j < 3; j++) d(c.grain, x - 8, eave - h + j * 11, 15, 4)
  }
  roofSkin(b, c, p, r, h, col, style, eave, frame, wall)
  d(c.ink, -r - 13, eave + 6, 2 * r + 27, 9)
  d(frame, -r - 10, eave + 8, 2 * r + 21, 4)
  d(trim, -r - 11, eave + 6, 2 * r + 23)
  if (style === 'clock' || style === 'teeth' || style === 'bowl')
    wheel(b, c, 0, eave + 4, style === 'clock' ? 35 : 19)
  if (p.plan === 'dispatch') note(b, c, 0, eave - 13)
  if (p.plan === 'moon') {
    for (let i = -r + 4; i < r - 4; i += 7) {
      const height = round(12 + 5 * sin(i * 0.3) + 4 * cos(i * 0.88))
      d(c.drift, i, eave + 6, 3, height)
      d(c.snow, i, eave + 6, 1, height + 3)
    }
  }
  if (style === 'bell') {
    d(c.ink, -18, eave - 29, 36, 36)
    disk(c.grain, 0, eave - 10, 10)
    d(c.rope, -13, eave - 6, 26, 4)
    disk(c.grain, 0, eave, 3)
  }
  if (roofs[p.plan]) frontageDetail(b, c, p, r, upper)
  else shopfront(b, c, p, r, upper)
}

export function signs(b, c, p, t) {
  const y = -p.levels[0].rise - 74
  const [r, h, , style] = designs[p.plan]
  if (style === 'clock') {
    b.line(c.cloth, 0, y + 4, cos(t * 0.18) * 23, y + 4 + sin(t * 0.18) * 23, 2)
    b.line(c.light, 0, y + 4, cos(t * 0.015) * 17, y + 4 + sin(t * 0.015) * 17, 3)
  }
  if (['gable', 'teeth', 'salt', 'barn'].includes(style)) {
    for (let j = 0; j < 6; j++) {
      const k = (t * 0.19 + j / 6) % 1
      b.disk(
        c.cloth + (k < 0.54 ? '30' : '16'),
        (style === 'salt' ? 68 : -r + 29) + k * 22 + sin(7 * k + t) * 5,
        y - h - 24 - 61 * k,
        3 + 7 * k,
      )
    }
  }
  if (['dye', 'sail', 'hangar'].includes(p.plan)) {
    const x = p.plan === 'dye' ? -42 : 0
    b.d(c.ink, x - 1, y - h - 32, 3, 38)
    kiteFlag(b, c, x, y - h - 31, t)
  }
  if (p.plan === 'seed' || p.plan === 'pit') {
    for (let i = 0; i < 6; i++) {
      const x = (i - 2.5) * 29
      const f = 11 + round(sin(i * 3.2 + 4) * 6)
      b.d(c.pine, x, y + 14, 1, f)
      b.disk(c.sage, x, y + 14 + f, 3 + sin(i + t))
      b.disk(c.light, x, y + 13 + f, 1)
    }
  }
  if (p.plan === 'dispatch') lineOf(b, c.grain, -r + 5, y + 17, r - 5, y + 17, 13)
  if (p.plan === 'cistern')
    for (let j = 0; j < 3; j++) b.d(c.ice + 'ac', r + 3, -63 + ((j * 23 + t * 54) % 62), 2, 5)
  if (p.plan === 'binding' || p.plan === 'fold')
    for (let i = 0; i < 4; i++) {
      const x = r + 9 + i * 6
      b.d(i % 2 ? c.ice : c.sage, x, y + 34 + i * 38 + sin(t + i) * 4, 6 + i * 2, 3)
    }
  if (roofs[p.plan]) shopSign(b, c, p, r, -p.levels[0].rise, t)
  runningShop(b, c, p, t, false)
  if (c.night) halo(b.ctx, -r + 33, -42, 35, c.light)
}

function spindle(b, c, x, y, t) {
  wheel(b, c, x, y - 28, 26, t * 0.32)
  b.line(c.ink, x - 17, y, x, y - 28, 5)
  b.line(c.wood, x + 17, y, x, y - 28, 4)
  b.line(c.cloth, x, y - 49, x + 48, y - 62)
  b.d(c.grain, x + 46, y - 69, 4, 69)
  b.disk(c.cloth, x + 48, y - 61, 9, 14)
}

function trade(b, c, p, x, y, t) {
  if (roofs[p.plan]) return industry(b, c, p, x, y, t)
  const { d, line, disk } = b
  switch (p.plan) {
    case 'charcoal':
    case 'foundry':
      disk(c.ink, x, y - 54, 48)
      d(c.ink, x - 48, y - 54, 97, 54)
      for (let i = 0; i < 5; i++) d(c.shade, x - 44, y - 10 - i * 12, 89, 10)
      disk(c.dark, x, y - 34, 29)
      d(c.dark, x - 29, y - 34, 59, 33)
      flame(b, c, x, y - 6, t, 2)
      if (p.plan === 'foundry') wheel(b, c, x, y - 83, 23, t * 0.23)
      break
    case 'binding':
    case 'fold':
    case 'dispatch':
      bookcase(b, c, x - 48, y, 96, p.plan === 'fold' ? 91 : 68)
      if (p.plan === 'dispatch')
        for (let i = 0; i < 4; i++) note(b, c, x - 31 + 21 * i, y - 39 - (i % 2) * 16)
      else
        for (let i = 0; i < 3; i++) d(c.cloth, x - 22 + 21 * i, y - 92 - i * 6 + sin(t + i) * 4, 15, 10)
      break
    case 'cistern':
    case 'dye':
      for (let i = -1; i <= 1; i++) {
        const a = x + 34 * i
        disk(c.ink, a, y - 19, 17, 19)
        disk(c.wood, a, y - 20, 15, 18)
        d(c.ink, a - 15, y - 39, 30, 8)
        d(i === 0 ? c.sage : c.ice, a - 12, y - 37, 24, 3)
        d(c.shade, a - 14, y - 15, 28, 3)
        disk(c.ice + '70', a + sin(t + i) * 4, y - 40 - ((t * 9 + i * 27 + 73) % 33), 2)
      }
      break
    case 'wool':
    case 'sail':
      spindle(b, c, x - 19, y, t)
      break
    case 'seed':
    case 'pit':
      for (let j = 0; j < 3; j++) {
        const a = x - 32 + j * 31
        d(c.ink, a - 13, y - 22, 27, 22)
        d(c.wood, a - 11, y - 20, 23, 18)
        flowers(b, c, a, y - 21, t)
      }
      break
    case 'hangar':
      disk(c.ink, x, y - 70, 32, 48)
      disk(c.red, x, y - 71, 29, 45)
      disk(c.grain, x, y - 71, 16, 45)
      line(c.rope, x - 19, y - 37, x - 10, y - 11)
      line(c.rope, x + 19, y - 37, x + 10, y - 11)
      crate(b, c, x - 13, y, 26, 14)
      break
    case 'belfry':
    case 'winder':
      wheel(b, c, x, y - 49, 42, t * 0.12)
      wheel(b, c, x - 41, y - 98, 23, -t * 0.22)
      d(c.rope, x + 39, y - 99, 2, 99)
      disk(c.grain, x + 40, y - 43 + sin(t) * 9, 7, 16)
  }
}

export function workshop(ctx, g, p, ox, oy, c, t, door) {
  const b = brush(ctx)
  const { d } = b
  const v = -round(p.levels[0].rise)
  const side = p.side
  const open = g.finds.has(p.gate)
  const [, , col, style] = designs[p.plan]
  ctx.save()
  ctx.translate(p.x - ox, round(p.y) - oy)
  d(blend(c.dark, c[col], 0.19), -400, -550, 800, 550)
  for (let x = -384; x < 394; x += 54) {
    d(c.ink + '6a', x, -504, 6, 504)
    for (let y = 0; y > -500; y -= 22) d(c.ink + '43', x, y - 4, 54, 2)
  }
  const east = p.doors[1].x - p.x
  const high = east > 0 ? -84 : 78
  pane(b, c, high, v - 26, 52, 47, true)
  halo(ctx, high, v - 41, 65, c.light)
  for (const a of [-211, 203]) {
    d(c.ink, a - 4, -500, 15, 500)
    d(c.shade, a, -500, 7, 500)
    d(c.grain, a, -500, 1, 500)
  }
  if (style === 'cap' || style === 'gable' || style === 'salt' || style === 'barn') {
    lineOf(b, c.rope, -200, v - 84, 204, v - 84, 14)
    for (let i = -3; i <= 3; i++) {
      const x = i * 45
      d(i % 2 ? c.red : c.pine, x, v - 70 - abs(i) * 3, 11, 18 + sin(i + t) * 2)
      d(c.grain, x, v - 70 - abs(i) * 3, 11, 2)
    }
  }
  runningShop(b, c, p, t, true)
  buildLevels(b, c, p)
  cutaway(b, c, p)
  liftCar(b, c, g, p)
  for (const a of p.doors) door(b, c, p, a.x - p.x, round(a.altitude - p.y))
  trade(b, c, p, side * 107, 0, t)
  lamp(b, c, side * 191, -72)
  d(c.iron, side * 191, v - 102, 1, -v + 23)
  if (p.memory) {
    const edge = side * 246
    if (!open) {
      d(c.ink, edge, -510, side * 162, 528)
      d(c.shade, edge - 5, -100, 10, 101)
      for (let j = 0; j < 3; j++) d(c.grain, edge - 5, -12 - 31 * j, 10, 4)
      d(c.light, edge - 2, -31, 3, 21)
      d(c.light, edge - 14, -2, 28, 2)
    } else {
      d(c.ink, edge - 6, -510, 12, 414)
      d(c.wood, edge - 5, -110, 10, 14)
      d(c.ink, edge, -510, side * 141, 403)
      const u = side * 334
      const read = g.finds.has(p.record)
      crate(b, c, u - 27, 0, 54, 28)
      if (!read) halo(ctx, u, -41, 39, c.light)
      if (p.plan === 'dye')
        for (let i = 0; i < 4; i++) d(i % 2 ? c.ice : c.iron, u - 21 + i * 11, -61, 11, 31)
      else if (p.plan === 'dispatch' || p.plan === 'binding') note(b, c, u, -37)
      else if (p.plan === 'foundry' || p.plan === 'cistern') diskGauge(b, c, u, -49, read, t)
      else if (p.plan === 'wool') bag(b, c, u, -29, 14)
      else flowers(b, c, u, -29, t)
      if (read)
        for (let i = 0; i < 5; i++)
          b.disk(c.light, u + sin(i * 6.1 + t) * 21, -41 - ((t * 9 + i * 13) % 50), 1)
    }
  }
  shopkeeper(b, c, p, g, t)
  residents(b, g, p.site, t, ox, ctx.canvas.width, p)
  ctx.restore()
}
function diskGauge(b, c, x, y, lit, t) {
  b.disk(c.ink, x, y, 19)
  b.disk(lit ? c.light : c.grain, x, y, 16)
  b.line(c.dark, x, y, x + sin(t) * 11, y - 7, 2)
}
