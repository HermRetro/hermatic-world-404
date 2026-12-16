import { pack } from './stream/library.js'
import { settlements } from './districts/paint.js'
import { signals } from './districts/play.js'
import { marker } from './interiors/trail.js'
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
} from './atlas.js'
import { brush, ink, plum, violet, peach, rose } from './brush.js'
import { paintPiers } from './aqueduct.js'
import { lake } from './lake.js'
import { crystalWest, crystalEast } from './cave-mouths.js'
import { wildlife } from './wildlife.js'
import { sceneryWindow } from '@hermretro/hermatic-engine/core/stream'
const S = Math.sin,
  R = Math.round
// Paint in world space. Adjacent chunks draw the same overhanging silhouettes.
function hillside(a) {
  const top = Math.min(...[0, 110, 220, 330, 440].map((i) => floorAt(a + i))) - 398
  const layer = canvas(span, 990),
    ctx = layer.getContext('2d')
  ctx.translate(-a, -top)
  const art = brush(ctx, 9000 + a)
  const { d, pine, rock, rnd, tuft } = art
  paintPiers(art, a, a + span)
  for (let x = Math.max(a - 34, crystalWest); x < Math.min(a + span + 34, crystalEast); x++) {
    const y = floorAt(x)
    const depth = ramp(x, crystalWest, 4380) * (1 - ramp(x, 5680, crystalEast))
    const roof = y - R(84 + depth * 142 + 16 * S(x * 0.024) + 5 * S(x * 0.13))
    const crest = roof - R(96 + depth * 184 + 12 * S(x * 0.06))
    if (x % 35 === 0) brush(ctx, x).pine(x, crest + 5, 120 + 42 * (1 + S(x)), ink)
    if (x < a - 6 || x >= a + span + 6) continue
    d('#10152f', x, crest, 1, roof - crest + 1)
    d('#17213e', x, roof, 1, y - roof + 2)
    for (let j = 0; j < 3; j++) {
      const r = y - R(126 - j * 34 + 12 * S(x * 0.034 + j) + 6 * S(x * 0.083))
      d(['#243151', '#22435d', '#1a304c'][j], x, Math.max(roof, r), 1, 150)
    }
    d('#1e2847', x, roof - 12, 1, 19)
    d('#344469', x, roof + 4, 1, 4 + 4 * S(x * 0.38))
    if (x % 8 === 0) {
      let len = 10 + R(26 * Math.abs(S(x * 0.02)))
      for (let j = 0; j < len; j++) {
        let w = R(6 * (1 - j / len))
        d('#18203d', x - w, roof + j, 2 * w + 1)
        d('#405479', x, roof + j, w)
      }
    }
  }
  // Overlapping slabs carry the cut ends of the roof down into the banks.
  // Paint across strip seams, before the path cuts the rock to its contour.
  for (const edge of [crystalWest, crystalEast]) {
    if (edge < a - 84 || edge > a + span + 84) continue
    const dir = edge === crystalWest ? 1 : -1
    const y = floorAt(edge)
    for (const [offset, width, height] of [
      [24, 50, 165],
      [-6, 34, 196],
      [8, 27, 137],
      [-30, 27, 117],
      [-47, 25, 84],
      [36, 20, 72],
      [6, 29, 56],
      [-64, 19, 43],
    ]) {
      const x = edge + dir * offset
      const cap = y - height
      rock(x, y + 54, width, height + 54, [ink, '#202945', '#303957', '#51617c'])
      d(dir === 1 ? '#668e82' : '#9dbcd5', x - width / 2, cap, width)
      if (offset % 3) art.hanging(x - 5, cap + 1, 13 + (height % 22))
      if (dir > 0) brush(ctx, x).tuft(x + 4, cap, 5)
      else for (let j = -7; j <= 8; j += 6) d('#6988aa', x + j, cap + 1, 2, 4 + 4 * S(x + j))
    }
  }
  for (let x = a; x < a + span; x++) {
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
    if (!snow && !cave && rnd() < 0.095) tuft(x, y)
    if (rnd() < 0.022) rock(x, y + 33, 7 + rnd() * 9, 6 + rnd() * 9)
  }
  for (let x = a - 110; x <= a + span + 110; x += 110) {
    if (x < -170 || (x > 6080 && x < 8500)) {
      const snow = x > 0
      for (let j = 0; j < 4; j++) {
        const ax = x + j * 27
        pine(ax, floorAt(ax) + 2, 62 + Math.abs(S(ax * 19)) * 115, ink, snow ? '#91a8c6' : '#454569')
      }
    }
  }
  return { layer, top }
}
// Keep only the strips visible through this camera, including the wind margin.
function forest(rate, far) {
  const strips = new Map(),
    width = 640
  function strip(start) {
    const image = canvas(width, 249),
      ctx = image.getContext('2d')
    ctx.translate(-start, 0)
    const { pine } = brush(ctx, 8000 + start)
    const spacing = far ? 6 : 10
    for (let x = Math.floor((start - 80) / spacing) * spacing; x < start + width + 80; x += spacing) {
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
  return (ctx, x, y, t) => {
    const from = R(x * rate - Math.max(0, ctx.canvas.width - 460) * 0.5 * (1 - rate))
    for (const a of strips.keys())
      if (a < from - 2 * width || a > from + ctx.canvas.width + width) strips.delete(a)
    const wind = S(t * 1.5) + 0.65 * S(t * 0.71)
    for (let a = Math.floor((from - 3) / width) * width; a < from + ctx.canvas.width + 3; a += width) {
      if (!strips.has(a)) strips.set(a, strip(a))
      const image = strips.get(a)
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
}
export function landscape() {
  const cached = new Map()
  const drawSettlements = settlements()
  let paths
  const scenery = sceneryWindow([{ left: lakeOrigin, right: lakeEnd, top: 0, bottom: 510, build: lake }])
  function pathsFor({ branch, branchBounds }) {
    return sceneryWindow(
      branches.map((b) => ({
        left: b.left,
        right: b.right,
        ...branchBounds(b),
        build: () => branch(b),
      })),
    )
  }
  const far = forest(0.57, true),
    near = forest(0.79, false)
  return (ctx, g, t, x, y, W, H) => {
    const drift = R(52 * Math.tanh((y - 8) / 150))
    far(ctx, x, drift, t)
    near(ctx, x, drift * 2, t)
    for (const [a] of cached) if (a < x - 2 * span || a > x + W + span) cached.delete(a)
    for (let a = Math.floor(x / span) * span; a < x + W; a += span) {
      if (!cached.has(a)) cached.set(a, hillside(a))
      const { layer, top } = cached.get(a)
      ctx.drawImage(layer, a - x, top - y)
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
}
