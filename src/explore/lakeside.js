import { brush } from '../art/brush.js'
import { hull } from '../lands/kit/behind/marks.js'
import { smoke } from './scenery/craft.js'
import { halo } from './scenery/light.js'
import { blend, palette } from './scenery/palettes.js'
import { woodcut } from './scenery/woodcut.js'

const shelter = 556
const windpump = 4040

const { sin, cos, round, PI } = Math
const gold = '#ffbf70'
const amber = '#db7947'
const glass = '#ffdf91'
const ink = '#14142d'

function stains(p) {
  const wash = (c) => (p.night ? blend(c, p.mid, 0.52) : c)
  return {
    shade: wash('#342437'),
    cedar: wash('#633946'),
    trim: wash('#a35c50'),
    tile: wash('#ae4644'),
    clay: wash('#db7453'),
    sun: wash('#f49b66'),
    stone: wash('#95605a'),
    plaster: wash('#d28f73'),
    canvas: wash('#ecbd86'),
  }
}

function windowLight(b, p, x, y) {
  const { d } = b
  d(ink, x - 10, y - 13, 21, 27)
  d(p.trim, x - 8, y - 11, 17, 21)
  d(p.cedar, x - 7, y - 10, 15, 20)
  d(amber, x - 6, y - 9, 13, 18)
  d(gold, x - 6, y - 8, 13, 13)
  d(glass, x - 6, y - 8, 13, 8)
  d(p.shade, x, y - 10, 1, 20)
  d(p.shade, x - 7, y - 3, 15, 2)
  d(p.trim, x - 11, y + 10, 23, 2)
  d(ink, x - 11, y + 12, 23, 2)
  halo(b.ctx, x, y, 26, gold)
}

// The bakery keeps the old shelter's chimney and the lean-to over the bank.
// Its enclosed porch is centred on the actual entrance, west of the ridge.
function waystation(b, p, entrance) {
  const { d, line, rnd } = b
  d(ink, 26, -69, 92, 128)
  d(p.shade, 26, -4, 89, 60)
  for (let j = 0; j < 5; j++) {
    for (let x = 10 + (j % 2) * 11; x < 103; x += 22) {
      d(p.cedar, x, 4 + j * 11, 20, 9)
      d(p.shade, x + 2, 5 + j * 11, 19, 7)
    }
  }
  for (let x = 23; x <= 115; x += 30) d(ink, x, -5, 5, 62)
  for (let i = 0; i < 8; i++) {
    const y = -58 + i * 6
    d(p.cedar, 29, y, 86, 5)
    d(p.trim, 34, y, 81, 1)
    d(p.shade, 32 + rnd() * 45, y + 3, 8 + rnd() * 31)
  }
  for (let x = 24; x <= 114; x += 30) {
    d(p.shade, x, -62, 5, 58)
    d(p.trim, x, -56, 1, 51)
  }
  for (const x of [41, 71, 101]) windowLight(b, p, x, -33)
  d(p.cedar, 31, -8, 87, 3)
  d(ink, 19, -4, 103, 6)

  // Brick flue behind the ridge.
  d(ink, 81, -127, 16, 49)
  d(p.cedar, 83, -121, 12, 42)
  for (let i = 0; i < 7; i++) {
    d(p.trim, 83, -120 + i * 5, 8, 4)
    d(p.shade, 85 + (i % 2) * 4, -120 + i * 5, 1, 4)
  }
  d(ink, 78, -129, 22, 7)
  d(p.clay, 79, -128, 20, 2)
  d(p.trim, 80, -126, 16, 3)

  for (let j = 0; j <= 41; j++) {
    const edge = round(98 + j * 0.67)
    const y = -109 + j
    d(ink, 0, y, edge + 2, 5)
    d(j % 7 === 6 ? p.cedar : p.tile, 0, y, edge)
    const row = Math.floor(j / 7)
    const r = j % 7
    for (let x = 5 + (row % 2) * 6 + round(r * 0.4); x < edge - 11; x += 12) {
      if (!r) d(rnd() > 0.25 ? p.clay : p.tile, x, y, 10)
      else if (r < 6) {
        d(p.cedar + 'aa', x, y)
        d(p.clay + '77', x + 1, y)
      }
      if (r === 5) d(p.cedar + 'a0', x + 2, y, 8)
    }
    d(p.clay, edge - 2, y, 2)
  }
  d(ink, 0, -112, 101, 5)
  d(p.sun, 0, -112, 100)
  d(p.clay, 0, -111, 99, 2)
  d(p.shade, 10, -68, 118, 6)
  d(p.trim, 11, -68, 116, 2)
  for (let x = 42; x <= 122; x += 13) d(ink, x, -65, 3, 6)

  d(ink, entrance, -112, -entrance, 52)
  d(p.tile, entrance, -109, -entrance, 44)
  for (let v = -110; v < -65; v += 7) d(p.cedar, entrance, v, -entrance)
  d(p.sun, entrance, -112, -entrance)
  d(ink, entrance - 35, -64, 64 - entrance, 70)
  for (let y = -59; y < 3; y += 7) {
    d(p.cedar, entrance - 33, y, 60 - entrance, 6)
    d(p.trim, entrance - 33, y, 60 - entrance)
  }
  d(p.shade, entrance - 33, -62, 60 - entrance, 9)
  d(p.shade, entrance - 32, -8, 58 - entrance, 6)
  b.ctx.save()
  b.ctx.translate(entrance, 0)
  // Cross gable over the porch. The eaves flare at the last few tiles.
  for (let j = 0; j <= 52; j++) {
    const w = round(2 + j * 0.64 + Math.max(0, j - 42) * 0.55)
    const y = -115 + j
    d(ink, -w - 3, y, 2 * w + 7, 5)
    d(p.trim, -w - 1, y, 2 * w + 3)
    d(p.shade, -w + 2, y, 2 * w - 3)
    if (w > 9) d(p.cedar, -w + 6, y, 2 * w - 11)
    d(p.clay, w, y, 2)
  }
  for (let i = -2; i <= 2; i++) d(p.shade, i * 9 - 1, -94 + Math.abs(i) * 12, 2, 31 - Math.abs(i) * 12)
  // A scored loaf over the lintel, matching the cooling racks inside.
  b.disk(ink, 0, -83, 14, 9)
  b.disk(p.trim, 0, -83, 13, 8)
  b.disk(p.shade, 0, -83, 12, 7)
  b.disk(amber, 0, -83, 9, 4)
  b.disk(gold, 0, -84, 8, 3)
  for (let x = -5; x <= 5; x += 5) line(p.cedar, x + 1, -87, x - 1, -83)
  for (const a of [-1, 1]) {
    line(ink, 0, -75, a * 29, -53, 4)
    line(p.trim, 0, -75, a * 29, -53, 2)
    d(ink, a * 29 - 3, -63, 7, 67)
    d(p.cedar, a * 29 - 1, -61, 3, 61)
  }
  d(p.trim, -33, -65, 67, 3)
  b.ctx.restore()
}

function pump(b, p) {
  const { d, line, rnd } = b
  // Plastered drum with short sections of brick exposed at the foot.
  for (let j = 0; j <= 133; j++) {
    const w = round(29 + j * 0.18)
    const y = j - 129
    d(ink, -w - 2, y, 2 * w + 5)
    d(p.cedar, -w, y, w * 2)
    d(p.stone, -w * 0.76, y, w * 1.69)
    d(p.plaster, -w * 0.13, y, w)
    d(p.trim, w * 0.78, y, w * 0.16)
    d(p.canvas, w * 0.64, y, 3)
    if (j % 8 === 1) {
      for (let x = -w + 4 + ((j >> 3) % 2) * 8; x < w - 13; x += 15) {
        if (j < 98 && rnd() < 0.78) continue
        d(p.cedar + '65', x, y, 14, 1)
        d(p.cedar + '65', x, y, 1, 7)
        if (rnd() > 0.48) d(p.cedar + '4a', x + 1, y + 1, 12, 6)
      }
    }
  }
  // Recessed shutters on the grinding floor.
  for (const x of [-14, -4, 6]) {
    d(p.cedar, x, -100, 8, 19)
    d(ink, x + 1, -99, 6, 17)
    for (let i = -98; i < -83; i += 4) d(p.stone, x + 1, i, 6, 2)
  }
  d(p.shade, -16, -82, 32, 4)
  d(p.trim, -16, -82, 32)
  for (const side of [-1, 1]) {
    const x = side * 34
    d(p.cedar, x - 5, -38, 11, 22)
    d(ink, x - 4, -37, 9, 19)
    d(gold, x - 2, -35, 5, 13)
    d(p.shade, x - 2, -30, 5, 2)
    halo(b.ctx, x, -31, 16, gold)
  }
  d(ink, -45, -69, 90, 7)
  d(p.trim, -44, -68, 88, 2)
  for (let x = -39; x < 40; x += 13) d(p.shade, x, -64, 4, 6)
  for (let j = 0; j < 38; j++) {
    const w = round(2 + Math.sqrt(j / 37) * 33)
    const y = j - 165
    d(ink, -w - 1, y, 2 * w + 3, 4)
    d(p.cedar, -w, y, 2 * w + 1)
    if (j % 6 !== 5) d(p.tile, -w * 0.43, y, 1.35 * w)
    d(p.clay, w * 0.7, y, 3)
  }
  d(ink, -3, -172, 7, 9)
  d(p.trim, -1, -171, 3, 6)
  d(ink, -37, -128, 75, 6)
  line(p.trim, -36, -128, 36, -128, 2)
  // A pair of drain pipes runs off the bank into the millrace.
  for (const x of [-8, 4]) {
    d(p.shade, x, -62, 7, 71)
    d(p.stone, x + 2, -62, 3, 71)
    for (const y of [-44, -18]) {
      d(ink, x - 1, y, 9, 5)
      d(p.trim, x, y + 1, 7, 2)
    }
  }
}

function sails(b, p, t) {
  // Build in the rotating frame so that the spars never separate from
  // the canvas. Keep the traveller well clear of their sweep.
  for (let i = 0; i < 4; i++) {
    const a = 0.68 + (i * PI) / 2 + t * 0.26
    const u = cos(a),
      v = sin(a)
    const at = (r, w) => [r * u - w * v, -139 + r * v + w * u]
    hull(b, p.cedar, [at(21, 1), at(75, 0), at(74, 17), at(22, 9)])
    hull(b, p.canvas, [at(23, 2), at(73, 2), at(72, 15), at(24, 8)])
    for (let n = 25; n < 76; n += 10) b.line(p.stone, ...at(n, 1), ...at(n, 5 + n * 0.14))
    b.line(ink, ...at(0, 0), ...at(77, 0), 3)
    b.line(p.trim, ...at(0, 0), ...at(77, 0))
  }
  b.disk(ink, 0, -139, 10)
  b.disk(p.trim, 0, -139, 8)
  b.disk(p.cedar, 0, -139, 6)
  b.disk(p.sun, 0, -139, 3)
}

const facades = new Map()
export function lakeside(ctx, g, ox, oy, W) {
  const site = g.site.path.sites.find((s) => s.id === 'sunset-lake')
  if (!site) return
  const t = g.reduced ? 0 : g.time
  for (const at of [shelter, windpump]) {
    const x = site.left + at
    if (x < ox - 144 || x > ox + W + 144) continue
    const y = round(site.floor.surface(x))
    if (y - oy < -60 || y - oy > ctx.canvas.height + 214) continue
    const key = at * 2 + Number(g.night)
    let face = facades.get(key)
    if (!face) {
      const paint = palette(site, g.night)
      const p = stains(paint)
      const cut = woodcut(240, 276, at, 92, 216)
      if (at === shelter) {
        const bakery = site.homes.find((home) => home.plan === 'kiln')
        waystation(cut.b, p, bakery.x - x)
      } else pump(cut.b, p)
      face = { image: cut.finish(), p, paint }
      facades.set(key, face)
    }
    ctx.save()
    ctx.translate(x - ox, y - oy)
    ctx.drawImage(face.image, -92, -216)
    const b = brush(ctx)
    if (at === shelter) {
      smoke(b, face.paint, 89, -130, t)
      b.d(ink, 93, 9, 14, 15)
      b.d(face.p.trim, 94, 10, 12, 13)
      b.d(gold, 96, 12, 8, 9)
      b.d(ink, 99, 12, 1, 9)
      b.d(ink, 96, 15, 8)
      if (g.finds.has('mail')) b.d(ink, 96, 16 + sin(t) * 2, 8, 3)
      halo(ctx, 100, 16, 17, gold)
      if (g.finds.has('shelf')) halo(ctx, 41, -33, 32, gold)
    } else sails(b, face.p, t)
    ctx.restore()
  }
}
