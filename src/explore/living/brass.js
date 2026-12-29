import { brush } from '../../art/brush.js'
import { hull } from '../../lands/kit/behind/marks.js'
import { bell } from '../adventure/fair.js'
import { jewel } from '../adventure/pocket.js'
import { paint } from '../life/craft.js'
import { halo } from '../scenery/light.js'
import { palette, blend } from '../scenery/palettes.js'

const { sin, cos, PI, round, min, max } = Math
const turn = 2 * PI

// The rim, straight spokes and copper teeth share one pivot. Two layers
// of darker iron let the stationary brake shoes read in front of it.
function rotor(b, c, y, a) {
  const { d, disk, line } = b
  const metal = blend(c.wood, c.iron, 0.5)
  disk(c.ink, 0, y, 113)
  disk(c.wood, 0, y, 110)
  disk(c.shade, 0, y, 107)
  disk(c.ink, 0, y, 97)
  disk(c.dark, 0, y, 93)
  // The inside of the drum is hollow between the ribs.
  disk(c.ink, 0, y, 80)
  disk(c.dark, 0, y, 78)
  disk(c.ink, 0, y, 49)
  disk(c.dark, 0, y, 46)
  for (let i = 0; i < 40; i++) {
    const v = a + (turn * i) / 40,
      x = cos(v),
      h = sin(v)
    const tooth = (r, u) => [x * r - h * u, y + h * r + x * u]
    hull(b, c.ink, [tooth(109, -7), tooth(121, -5), tooth(121, 5), tooth(109, 7)])
    hull(b, metal, [tooth(108, -5), tooth(119, -3), tooth(119, 3), tooth(108, 5)])
    if (h < 0) line(c.wood, ...tooth(118, -3), ...tooth(118, 3), 2)
    if (i % 2 === 0) {
      disk(c.ink, x * 102, y + h * 102, 3)
      d(c.grain, x * 102 - 1, y + h * 102 - 2, 3, 2)
    }
    if (i % 5) continue
    line(c.ink, -7, y - 7, x * 92 - 7, y + h * 92 - 7, 14)
    line(metal, -5, y - 5, x * 92 - 5, y + h * 92 - 5, 10)
    line(c.wood, -4, y - 4, x * 91 - 4, y + h * 91 - 4, 3)
    line(c.shade, x * 32 - 1, y + h * 32 - 1, x * 63 - 1, y + h * 63 - 1, 3)
    disk(c.ink, x * 74, y + h * 74, 8)
    disk(c.shade, x * 74, y + h * 74, 5)
    disk(c.grain, x * 74, y + h * 74, 2)
  }
}

// This is a gravity keeper. Its feet stay at the ends of the pin even
// as the spindle turns. Only a deployed tread has the light walking edge.
function lug(b, c, w, center) {
  const { d, disk } = b
  const x = w.left - center,
    y = w.top,
    width = w.right - w.left + 1
  const depth = min(11, w.fascia)
  d(c.ink, x - 2, y, width + 4, depth)
  d(c.wood, x, y + 2, width, 5)
  d(c.rim, x, y, width, 2)
  for (const u of [x + 6, x + width - 7]) {
    disk(c.ink, u, y + 5, 3)
    disk(c.grain, u, y + 5, 1)
  }
  d(c.dark, x + 15, y + 5, width - 30, 2)
  d(c.rope, x + 3, y, width / 3)
}

function cuckoo(b, c, x, y, t, flight) {
  const { d, disk, line } = b
  if (!flight) {
    d(c.grain, x - 6, y - 8, 2, 9)
    d(c.grain, x + 3, y - 7, 2, 8)
  }
  const flap = flight ? sin(15 * t) * 14 : 0
  y -= 12
  line(c.ink, x + 6, y + 1, x + 21, y - 4, 5)
  line(c.wood, x + 6, y + 2, x + 21, y - 2, 2)
  disk(c.ink, x, y, 13, 10)
  disk(c.grain, x, y, 11, 8)
  disk(c.ink, x - 8, y - 8, 9)
  disk(c.rope, x - 8, y - 8, 7)
  hull(b, c.grain, [
    [x - 14, y - 10],
    [x - 24, y - 6],
    [x - 14, y - 5],
  ])
  disk(c.ink, x - 11, y - 9, 3)
  d(c.light, x - 12, y - 11, 2, 2)
  const pinion = (color, r) => {
    hull(b, color, [
      [x - 2, y - r],
      [x + 16 + r, y - r + flap - 3],
      [x + 8 + r, y + 3 + r + flap * 0.5],
      [x - 2, y + 2 + r],
    ])
  }
  pinion(c.ink, 5)
  pinion(c.wood, 3)
  disk(c.ink, x + 2, y, 5)
  disk(c.rope, x + 2, y, 3)
  d(c.ink, x + 1, y - 1, 3, 2)
}

export function flywheel(ctx, site, ox, oy, night, t, state) {
  const { braked, focused, live, age, flight, at } = state
  const { x, axle, gong, pins } = site.escapement
  const c = paint(palette(site, night))
  const b = brush(ctx)
  const { d, disk, line } = b
  ctx.save()
  ctx.translate(x - ox, -oy)
  // Load-bearing legs terminate at the surveyed road. The dynamo drives
  // a second output drum even after the large winding wheel is arrested.
  for (const sign of [-1, 1]) {
    const u = sign * 91
    const foot = round(site.floor.surface(x + u))
    line(c.ink, sign * 40 - 13, axle + 11, u - 13, foot - 19, 26)
    line(c.shade, sign * 40 - 9, axle + 15, u - 9, foot - 15, 18)
    d(c.ink, u - 23, foot - 16, 47, 24)
    d(c.shade, u - 20, foot - 13, 41, 15)
    d(c.wood, u - 22, foot - 14, 45, 3)
    for (const n of [-14, 14]) {
      disk(c.ink, u + n, foot - 7, 3)
      d(c.grain, u + n - 1, foot - 8, 3)
    }
  }
  const power = live ? c.rope : c.iron
  for (const sign of [-1, 1]) {
    const low = round(site.floor.surface(x + sign * 144))
    d(c.ink, sign * 144 - 6, axle + 28, 13, low - axle - 23)
    d(c.shade, sign * 144 - 4, axle + 29, 9, low - axle - 29)
    d(power, sign * 144 - 2, axle + 28, 3, low - axle - 28)
    for (const v of [axle + 5, axle + 48]) {
      line(c.ink, -4, axle - 4, sign * 144 - 4, v - 4, 8)
      line(power, -1, axle - 1, sign * 144 - 1, v - 1, 2)
    }
    const y = round(axle + 26)
    disk(c.ink, sign * 144, y, 25)
    disk(c.shade, sign * 144, y, 22)
    disk(c.ink, sign * 144, y, 17)
    for (let j = 0; j < 5; j++) {
      const a = (j * turn) / 5 + (live ? t * 1.4 : 0)
      line(power, sign * 144 - 2, y - 2, sign * 144 + cos(a) * 13 - 2, y + sin(a) * 13 - 2, 4)
    }
    disk(c.wood, sign * 144, y, 5)
  }
  const coast = max(0, min(0.48, t - (at ?? t)))
  const clock = braked ? (at == null || !t ? 0 : at + coast * (1 - coast / 0.96)) : t
  rotor(b, c, axle, clock * 0.22)
  disk(c.ink, 0, axle, 31)
  disk(c.wood, 0, axle, 27)
  disk(c.dark, 0, axle, 23)
  if (braked) {
    halo(ctx, 0, axle, 40, focused ? c.light : c.ice)
    jewel(b, 0, axle, 14, focused)
  } else {
    for (let j = -2; j <= 2; j++) d(c.shade, -14, axle + j * 6 - 1, 29, 3)
  }
  // The bronze bell uses the same profile as the two sluices in the fair.
  d(c.ink, -3, gong - 32, 7, 24)
  d(c.grain, -1, gong - 29, 3, 18)
  bell(b, 0, gong, braked ? 1 : 2)
  if (braked)
    for (const w of pins) {
      if (w.secret === pins[0].secret || focused) lug(b, c, w, x)
    }
  if (focused) {
    const nest = pins.at(-1)
    // The bird lifts the catch when it leaves. The exposed blue pilot
    // light is repeated on the intake deep in the mine.
    const u = nest.right - x - 5
    const lift = live ? min(age * 4, 1) : 0
    const v = nest.top - 12 - lift * 10
    d(c.ink, u - 4, v, 9, nest.top - v)
    d(c.wood, u - 2, v, 4, nest.top - v)
    disk(c.ink, u, v, 7)
    disk(live ? c.ice : c.wood, u, v, 4)
    if (!live || age < 3)
      cuckoo(b, c, nest.left - x + 18 - flight, nest.top - 54 * age - 14 * age * age, t, live)
  }
  ctx.restore()
}

export function ventilator(ctx, site, ox, oy, night, t, live) {
  const c = paint(palette(site, night))
  const b = brush(ctx)
  const { d, disk } = b
  const fan = site.exhaust
  const x = site.left + fan.x
  ctx.save()
  ctx.translate(x - ox, round(fan.bottom) - oy)
  const face = live ? c.ice : c.iron
  for (let i = -fan.r; i <= fan.r; i++) {
    const end = round(site.floor.surface(x + i) - fan.bottom)
    d(c.ink, i, end - 12, 1, 17)
    d((i + fan.r) % 7 < 3 ? c.iron : face, i, end - 9, 1, 8)
    d(c.steel, i, end - 10)
    if (live && (i + fan.r) % 7 === 3) d(c.light, i, end - 9, 1, 6)
  }
  if (site.id === 'mines') {
    const u = 38
    d(c.ink, u - 6, -63, 13, 71)
    d(c.shade, u - 3, -61, 7, 62)
    disk(c.ink, u, -47, 24)
    disk(c.wood, u, -47, 21)
    disk(c.dark, u, -47, 18)
    for (let i = 0; i < 4; i++) {
      const a = (i * turn) / 4 + (live ? t * 2 : 0)
      const blade = (r, v) => [u + r * cos(a) - v * sin(a), -47 + r * sin(a) + v * cos(a)]
      hull(b, face, [blade(3, -2), blade(13, -8), blade(16, -4), blade(16, 2), blade(5, 2)])
    }
    disk(c.ink, u, -47, 7)
    disk(live ? c.ice : c.wood, u, -47, 4)
  }
  if (live) {
    halo(ctx, 0, -11, 42, c.ice)
    // Loose shavings spiral up and out of the grille before catching
    // the shaft-wide current (the usual wind marks carry on above).
    for (let i = 0; i < 9; i++) {
      const u = (i * 0.37 + t * 0.77) % 1
      const dx = ((i % 3) - 1) * 20 + sin(u * 9 + i) * 6
      const dy = round(site.floor.surface(x + dx) - fan.bottom) - 15 - u * 96
      d(c.ice + '8b', dx, dy, 1, 7)
      d(c.light, dx, dy, 2)
    }
  }
  ctx.restore()
}
