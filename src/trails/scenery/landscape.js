import { pack } from '../../stream/library.js'
import { settlements } from '../districts/paint.js'
import { signals } from '../districts/play.js'
import { marker } from '../../interiors/trail.js'
import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import {
  branches,
  floorAt,
  lakeOrigin,
  lakeStart,
  lakeEnd,
  regionAt,
  regions,
  ramp,
  span,
} from '../atlas.js'
import { brush, ink, plum, violet, peach, rose } from '../../art/brush.js'
import { paintPiers } from './aqueduct.js'
import { lake } from './lake.js'
import { meadow } from './grass.js'
import { crystalWest, crystalEast, crystalDepth, crystalRoof, spike } from '../cave-mouths.js'
import { wildlife } from './wildlife.js'
import { ahead, goOn } from '../../lands/kit/paint/patience.js'
import { sceneryWindow } from '@hermretro/hermatic-engine/core/stream'
const S = Math.sin,
  R = Math.round
// Each section runs from a weathered outer lip to the underside of the arch.
// The lower shoulder sits behind the old railway door. The high end narrows
// into the ridge, with the same bedding exposed on the snowy side.
function* arch(ctx, edge) {
  const { d, hanging, tuft, rnd, rock } = brush(ctx, edge)
  const west = edge === crystalWest
  const dir = west ? 1 : -1
  const y = floorAt(edge)
  const sections = [
    [-112, 18, -60],
    [-83, 57, -60],
    [-68, 61, -60],
    [-53, 109, -60],
    [-30, 115, -60],
    [-16, 157, -60],
    [-6, 161, -60],
    [8, 195, -60],
    [35, 201, -60],
    [53, 222, -36],
    [79, 225, -11],
    [88, 243, 39],
    [117, 251, 57],
    [140, 262, 69],
    [163, 285, 98],
    [180, 286, 137],
    [209, 312, 196],
    [231, 316, 247],
    [253, 334, 334],
  ]
  for (let i = 1; i < sections.length; i++) {
    const [a, top, base] = sections[i - 1]
    const [end, peak, lip] = sections[i]
    yield
    for (let u = a; u < end; u++) {
      const p = (u - a) / (end - a)
      const x = edge + dir * u
      const cap = y - R(top + (peak - top) * p + S(u * 0.47) + rnd() * 2)
      const h = y - R(base + (lip - base) * p + 3 * S(u * 0.29) + rnd() * 2) - cap
      d(ink, x, cap, 1, h)
      const slope = cap + R(h * 0.76)
      const fault = R(7 * S(u * 0.053) + 3 * S(u * 0.17) + rnd() * 2)
      d('#212742', x, cap, 1, h * 0.89 + fault)
      d('#343651', x, cap, 1, slope - cap + fault)
      d('#484966', x, cap, 1, 9 + fault)
      d(west ? '#57736a' : '#819bb6', x, cap, 1, 4 + rnd() * 4)
      d(west ? '#97af80' : '#d2e6ea', x, cap, 1, 1 + rnd())
      for (let j = 0; j < 11; j++) {
        const v = y + 7 - j * 23 - R(u * 0.38 + 5 * S(u * 0.08 + j) + 2 * S(u * 0.24))
        if (v < cap + 6 || v >= slope - 3 || S(u * 0.083 + j * 15) > 0.76) continue
        d('#292e4b', x, v, 1, 3 + 2 * S(u * 0.17))
        if (u % 9) d('#53506b', x, v)
        if (u % 27 === 0) d('#292e4b', x, v - 7, 1, 9)
      }
      if (west && u % 13 === 0) tuft(x, cap, 4)
      if (west && [-74, -45, 10, 19, 62, 133].includes(u)) hanging(x, cap + 2, 16 + rnd() * 27)
    }
  }
  for (let u = -92; u < 91; u += R(7 + rnd() * 20)) {
    const x = edge + dir * u
    rock(x, floorAt(x) + 19, 10 + rnd() * 17, 24 + rnd() * 34, [ink, '#262942', '#3d405d', '#76728b'])
  }
}

// Paint in world space. Adjacent chunks draw the same overhanging silhouettes.
function* hillside(a) {
  const grass = meadow()
  const top = Math.min(...[0, 110, 220, 330, 440].map((i) => floorAt(a + i))) - 398
  const layer = canvas(span, 990),
    ctx = layer.getContext('2d')
  ctx.translate(-a, -top)
  const art = brush(ctx, 9000 + a)
  const { d, pine, rock, rnd, tuft } = art
  paintPiers(art, a, a + span)
  yield
  const points = []
  // Start inside the solid shoulder so no vertical wall protrudes above the arch.
  for (let x = Math.max(a - 34, crystalWest + 48); x < Math.min(a + span + 34, crystalEast - 48); x++) {
    if (x % 16 === 0) yield
    const y = floorAt(x)
    const depth = crystalDepth(x)
    const roof = crystalRoof(x, y, depth)
    const crest = roof - R(96 + depth * 184 + 12 * S(x * 0.06))
    if (x % 35 === 0 && x > crystalWest + 66 && x < crystalEast - 66)
      brush(ctx, x).pine(x, crest + 5, 120 + 42 * (1 + S(x)), ink)
    if (x < a - 8 || x >= a + span + 8) continue
    d('#10152f', x, crest, 1, roof - crest + 1)
    d('#17213e', x, roof, 1, y - roof + 2)
    for (let j = 0; j < 3; j++) {
      const r = y - R(126 - j * 34 + 12 * S(x * 0.034 + j) + 6 * S(x * 0.083))
      d(['#243151', '#22435d', '#1a304c'][j], x, Math.max(roof, r), 1, 150)
    }
    d('#1e2847', x, roof - 12, 1, 19)
    d('#344469', x, roof + 4, 1, 4 + 4 * S(x * 0.38))
    if (x % 8 === 0) points.push([x, roof])
  }
  // Draw both facets after the wall, so the next column cannot erase one.
  for (const [x, roof] of points) {
    const len = spike(x)
    for (let j = 0; j < len; j++) {
      const w = R(6 * (1 - j / len) ** 1.6)
      d('#18203d', x - w, roof + j, 2 * w + 1)
      d('#405479', x, roof + j, w)
    }
  }
  for (const edge of [crystalWest, crystalEast]) {
    if (edge > a - 254 && edge < a + span + 254) yield* arch(ctx, edge)
  }
  for (let x = a; x < a + span; x++) {
    if (x % 16 === 0) yield
    const y = floorAt(x),
      terrain = regions[regionAt(x)].terrain
    if (x >= lakeStart && x < lakeEnd) {
      d(ink, x, 508, 1, 470)
      continue
    }
    const snow = terrain === 'snow',
      cave = terrain === 'cave'
    const color = snow ? '#d8ebf0' : cave ? '#93e3dc' : peach
    d(ink, x, y, 1, 604)
    d(plum, x, y, 1, 13 + S(x * 0.026) * 4)
    d(violet, x, y + 2, 1, 5 + rnd() * 3)
    if (x % 9) d('#242644', x, y + 9, 1, 5 + rnd() * 8)
    d(snow ? '#7798be' : cave ? '#478994' : rose, x, y, 1, 3 + rnd() * 2)
    d(color, x, y, 1, 1 + rnd())
    if (rnd() < 0.25) d(color, x, y - 1)
    if (!snow && !cave && rnd() < 0.095) tuft(x, y, 7, grass.plant)
    if (rnd() < 0.022) rock(x, y + 33, 7 + rnd() * 9, 6 + rnd() * 9)
  }
  for (let x = a - 110; x <= a + span + 110; x += 110) {
    if (x < -170 || (x > 6080 && x < 8500)) {
      const snow = x > 0
      for (let j = 0; j < 4; j++) {
        const ax = x + j * 27
        yield
        pine(ax, floorAt(ax) + 2, 62 + Math.abs(S(ax * 19)) * 115, ink, snow ? '#91a8c6' : '#454569')
      }
    }
  }
  return { layer, top, grass }
}
// How far to both sides of the picture its country is painted before anybody sees it.
const margin = span
// And how far the wind moves the woods.
const sway = 3
// Everything of it is painted once, and what stands far beside the camera is let go.
function kept(paint, width, far) {
  const pictures = new Map()
  return (from, to, more = 0) => {
    for (const a of pictures.keys()) if (a < from - 2 * width || a > to + far) pictures.delete(a)
    const list = []
    for (let a = Math.floor((from - more) / width) * width; a < to + more; a += width) {
      if (!pictures.has(a)) pictures.set(a, { a, job: paint(a), image: null })
      list.push(pictures.get(a))
    }
    return list
  }
}
// Keep only the strips visible through this camera, including the wind margin.
function forest(rate, far) {
  const width = 640
  function* strip(start) {
    const image = canvas(width, 249),
      ctx = image.getContext('2d')
    ctx.translate(-start, 0)
    const { pine } = brush(ctx, 8000 + start)
    const spacing = far ? 6 : 10
    for (let x = Math.floor((start - 80) / spacing) * spacing; x < start + width + 80; x += spacing) {
      yield
      const u = x - lakeOrigin * rate
      const opening = far
        ? Math.max(1 - ramp(u, 110, 218), ramp(u, 478, 573))
        : Math.max(1 - ramp(u, 132, 210), ramp(u, 574, 684))
      const scale =
        opening * (1 - ramp(x, rate * 1750, rate * 2050)) +
        0.68 * ramp(x, rate * 2400, rate * 2750) * (1 - ramp(x, rate * 6770, rate * 7170))
      if (scale > 0)
        pine(
          x,
          244,
          (far ? 100 + 54 * S(x * 3.94) : 148 + 61 * S(x * 2.27)) * scale,
          far ? '#262c4d' : '#191f3c',
          far ? '#41406a' : '#353356',
        )
    }
    return image
  }
  const strips = kept(strip, width, width)
  const start = (x, W) => R(x * rate - Math.max(0, W - 460) * 0.5 * (1 - rate))
  const about = (x, W, more) => strips(start(x, W), start(x, W) + W, more)
  const paint = (ctx, x, y, t) => {
    const from = start(x, ctx.canvas.width)
    const list = about(x, ctx.canvas.width, sway)
    // Where she was set down a moment ago the woods come up once they are painted.
    if (list.some(({ job }) => job)) return
    const wind = S(t * 1.5) + 0.65 * S(t * 0.71)
    for (const { a, image } of list) {
      // Adjacent bands usually have the same whole-pixel displacement.
      // Blit them together without changing the wind animation.
      let top = 0
      let shift = R(wind * (209 / 136))
      for (let j = 14; top < image.height; j += 14) {
        const gust = R(wind * Math.max(0, (209 - j) / 136))
        if (gust === shift && j < image.height) continue
        const height = Math.min(j, image.height) - top
        ctx.drawImage(image, 0, top, width, height, a - from + shift, top - y, width, height)
        shift = gust
        top = j
      }
    }
  }
  return { about, paint }
}
/** The country along the old road. `soon` paints it, `paint` shows it. */
export function landscape() {
  const hills = kept(hillside, span, span)
  const drawSettlements = settlements()
  let paths
  const scenery = sceneryWindow([{ left: lakeOrigin, right: lakeEnd, top: 0, bottom: 510, build: lake }])
  function pathsFor({ branch, branchBounds }) {
    return sceneryWindow(
      branches.map((b) => ({
        ...branchBounds(b),
        build: () => branch(b),
      })),
    )
  }
  const far = forest(0.57, true),
    near = forest(0.79, false)
  /** Goes on for so many milliseconds, first with what is in sight and then, if they end, with what may be next. */
  function soon(x, W, time) {
    const limit = ahead(time)
    for (const more of time === Infinity ? [sway] : [sway, margin])
      for (const it of [...hills(x, x + W, more), ...near.about(x, W, more), ...far.about(x, W, more)])
        if (!goOn(it, limit)) return
  }
  /** `behind` paints what moves between the woods and the hills she walks on. */
  function paint(ctx, g, t, x, y, W, H, behind = null) {
    const drift = R(52 * Math.tanh((y - 8) / 150))
    far.paint(ctx, x, drift, t)
    near.paint(ctx, x, drift * 2, t)
    behind?.()
    for (const it of hills(x, x + W)) {
      // She stands on them.
      goOn(it, Infinity)
      const { a } = it
      const { layer, top } = it.image
      ctx.drawImage(layer, a - x, top - y)
      it.image.grass.paint(ctx, g, x, y, W)
      // Deep shafts can carry the camera below the cached hillside.
      const bottom = Math.max(0, top - y + layer.height)
      if (bottom < H) {
        ctx.fillStyle = ink
        ctx.fillRect(a - x, bottom, span, H - bottom)
      }
    }
    for (const draw of scenery(x, x + W, y, y + H)) draw(ctx, g, t, x, y, W)
    const pathsModule = pack('paths')
    if (pathsModule) {
      paths ??= pathsFor(pathsModule)
      for (const draw of paths(x, x + W, y, y + H)) draw(ctx, g, t, x, y, W)
    }
    // Taller branch piers pass behind the buildings at street level.
    drawSettlements(ctx, g, t, x, y, W, H)
    ctx.save()
    ctx.translate(-x, -y)
    wildlife(ctx, g, t, x, y, W, H)
    signals(g, brush(ctx), x, x + W, y, y + H, t, marker)
    ctx.restore()
  }
  return { soon, paint }
}
