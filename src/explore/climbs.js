import { brush } from '../art/brush.js'
import { hull, limb } from '../lands/kit/behind/marks.js'
import { palette, blend } from './scenery/palettes.js'
import { carriages } from './supports.js'
import { sleeper } from './scenery/sleeper.js'
import { machinery } from './machinery.js'
import { halo } from './scenery/light.js'

const ink = '#101327'
const { round, sin, cos } = Math

function tendril(b, p, s) {
  const { d, disk, line, rnd } = b
  const { x } = s
  const top = round(s.to.y),
    floor = round(s.y)
  if (s.kind === 'chain') {
    d(ink, x - 7, top - 5, 15, 9)
    d(p.mid, x - 4, top - 3, 9, 4)
    for (let y = top + 2; y < floor - 5; y += 10) {
      disk(ink, x, y, 4, 6)
      disk(p.rim, x, y, 3, 5)
      disk(p.near, x, y, 2, 3)
      d(ink, x - 1, y + 4, 3, 4)
      d(p.rim, x, y + 4, 1, 4)
    }
    d(ink, x - 5, floor - 4, 11, 5)
    return
  }
  const dark = blend(ink, p.mid, 0.39)
  const light = blend(p.rim, p.light, 0.32)
  limb(b, dark, [
    [x - 7, top + 6, 5],
    [x, top - 4, 5],
    [x + 9, top + 8, 4],
  ])
  for (let y = top; y < floor; y++) {
    const u = x + round(1.6 * sin(y * 0.13))
    d(ink, u - 4, y, 10)
    d(p.mid, u - 2, y, 5)
    d(light, u + sin(y * 0.32) * 2, y, 2)
    if ((y - top) % 17 === 4 && y < floor - 10) {
      const dx = rnd() < 0.5 ? -1 : 1
      line(dark, u, y, u + dx * 11, y - 6, 3)
      hull(b, p.rim, [
        [u + dx * 3, y],
        [u + dx * 8, y - 6],
        [u + dx * 14, y - 7],
        [u + dx * 10, y - 1],
      ])
      d(light, u + dx * 11, y - 6, 2)
    }
  }
  for (const dir of [-1, 1])
    line(dark, x, floor - 10, x + dir * 12, s.ground.surface(x + dir * 12) - 1, 3)
}

function wind(b, p, s, t) {
  const { x } = s
  const top = s.to.y
  const h = s.y - top
  for (let i = 0; i < 19; i++) {
    const u = (t * (0.35 + 0.013 * (i % 4)) + i * 0.238) % 1
    const y = s.y - u * h
    const a = x + sin(i * 31 + u * 6) * 17
    b.d(p.light + (i % 2 ? '8f' : '42'), a, y, 1, 3 + (i % 5))
    if (i % 6 === 0) {
      for (let n = 0; n < 17; n++) b.d(p.light + '73', a - 7 + n, y + sin(n * 0.25) * 1.8)
    }
  }
  for (const ground of [s.ground, s.to.ground]) {
    const inverted = ground.inverted
    for (let dx = -18; dx <= 18; dx++) {
      const v = round(ground.surface(x + dx))
      b.d(ink, x + dx, v - (inverted ? 5 : 2), 1, 8)
      b.d(dx % 6 === 0 ? p.light : p.mid, x + dx, v - (inverted ? 4 : 1), 1, 6)
      b.d(p.rim, x + dx, v)
      if (dx % 6 === 0) b.d(p.light, x + dx, v + (inverted ? 2 : -4), 1, 3)
    }
    halo(b.ctx, x, ground.surface(x) + (inverted ? 3 : -3), 14, p.rim)
  }
}

function winch(b, p, s, g) {
  const { d, disk, line } = b
  const x = s.x
  const low = round(s.y),
    high = round(s.to.y)
  const current = g.trip?.from
  const aboard = current === s || current === s.to
  const y = aboard ? round(g.hero.y) : g.trail === (s.to.ground.trail ?? '') ? high : low
  const phase = (y - high) / 11
  // Both pulleys sit outside the cage so nothing crosses its headroom.
  for (const dx of [-21, 20]) {
    d(ink, x + dx - 1, high - 14, 4, low - high + 14)
    d(p.mid, x + dx, high - 13, 2, low - high + 13)
    d(p.rim, x + dx, high - 13, 1, y - high + 13)
    d(ink, x + dx - 4, high, 10, 6)
    d(p.rim, x + dx - 3, high, 8, 2)
  }
  disk(ink, x - 21, high - 12, 6)
  disk(p.mid, x - 21, high - 12, 4)
  disk(p.rim, x - 21, high - 12, 1)
  disk(ink, x + 21, high - 14, 11)
  disk(p.mid, x + 21, high - 14, 8)
  for (let i = 0; i < 3; i++) {
    const a = phase + 2.0944 * i
    line(p.near, x + 21, high - 15, x + 21 + 6 * cos(a), high - 15 + 6 * sin(a), 2)
  }
  disk(p.rim, x + 21, high - 14, 2)
  const weight = high + 7 + (low - y) * (1 - 30 / (low - high))
  d(ink, x + 30, high - 14, 2, weight - high + 17)
  d(ink, x + 26, weight, 10, 14)
  d(p.mid, x + 28, weight + 2, 6, 9)
  d(p.rim, x + 28, weight + 2, 6, 2)
  d(ink, x - 24, y, 49, 8)
  d(p.rim, x - 22, y, 45, 2)
  d(p.mid, x - 18, y + 3, 38, 2)
  for (const dx of [-20, 18]) {
    d(p.light, x + dx, y - 5, 3, 5)
    halo(b.ctx, x + dx, y, 10, p.light)
  }
}

export function crossingArt(b, p, s, ladder) {
  if (s.to.y >= s.y || s.to.site !== s.site) return
  if (s.kind === 'ladder') ladder(b, p, s)
  else if (s.kind === 'vine' || s.kind === 'chain') tendril(b, p, s)
}

export function mechanisms(ctx, g, ox, oy, W, t) {
  machinery(ctx, g, ox, oy, W, t)
  ctx.save()
  ctx.translate(-ox, -oy)
  const b = brush(ctx)
  for (const site of g.site.path.sites) {
    if (site.id !== 'sleeper' || site.left > ox + W || site.right < ox) continue
    const p = palette(site, g.night)
    let index = 0
    for (const w of site.walks) {
      const cars = carriages(w)
      sleeper(ctx, p, cars, w, g.hero, ox, W, t, index)
      index += cars.length
    }
  }
  for (const s of g.site.path.stops) {
    if (s.x < ox - 45 || s.x > ox + W + 45 || s.to.site !== s.site || s.to.y >= s.y) continue
    const p = palette(s.site, g.night)
    if (s.kind === 'wind') wind(b, p, s, t)
    if (s.kind === 'winch') winch(b, p, s, g)
  }
  ctx.restore()
}
