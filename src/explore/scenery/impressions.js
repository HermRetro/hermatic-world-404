import { brush } from '../../art/brush.js'
import { hull } from '../../lands/kit/behind/marks.js'
import { speck } from '../../lands/kit/paint/raster.js'
import { palette } from './palettes.js'
import { halo } from './light.js'
const { sin, cos, round, PI } = Math

// The print of a foot folds up, then flies out of the sheet. Keep it
// behind the path. It has no standing edge, even when it passes a ledge.
function paperFlight(b, p, foot, age) {
  if (!foot || age > 3) return
  const { dir } = foot
  for (let i = 0; i < 3; i++) {
    const t = (age - i * 0.16) / 2.6
    if (t < 0 || t > 1) continue
    const fold = Math.min(1, t * 7)
    const x = round(foot.x + dir * (t * (375 - i * 67) - 11 * i))
    const y = round(foot.y - t * 215 - 42 * sin(t * PI * 2) + i * 6)
    const w = dir * (14 - i * 3)
    const v = round(cos(t * 10) * 4)
    const tip = [x + w, y - v]
    b.ctx.globalAlpha = 0.88 * fold * Math.min(1, (1 - t) * 6)
    hull(b, p.light, [[x - w, y - 6], tip, [x - w * 0.4, y + 2]])
    hull(b, p.mid, [[x - w * 0.4, y + 2], tip, [x - w * 0.63, y + 9 * fold]])
    hull(b, p.rim, [[x - w * 0.63, y + 9 * fold], tip, [x + 1, y + 4]])
    b.line(p.near, x - w * 0.4, y + 2, ...tip)
  }
  b.ctx.globalAlpha = 1
}

// Rain rises into the hanging garden. A landing sends a second wave of
// beads along the curve of the ceiling instead of through the valley.
function upsideRain(b, p, deck, foot, age, ox, width, t) {
  const from = Math.max(deck.left + 32, ox - 8)
  const end = Math.min(deck.right - 32, ox + width + 8)
  for (let x = deck.left + 34; x < end; x += 19) {
    if (x < from) continue
    const u = (speck(x, 134) + t * (0.36 + 0.31 * speck(x, 6))) % 1
    const y = deck.surface(x)
    if (u < 0.83) {
      const v = round(y + 58 * (1 - (u / 0.83) ** 2))
      b.d(p.rim + '86', x, v, 1, 1 + u * 5)
      b.d(p.rim + '55', x + 1, v + 1, 1, 2)
    } else {
      const w = (u - 0.83) * 31
      b.d(p.rim + 'a6', x - w, y + 2, w * 2)
    }
  }
  if (!foot?.inverted || age > 1.1) return
  for (const dir of [-1, 1])
    for (let n = 0; n < 20; n++) {
      const phase = (age - n * 0.019) / 0.72
      if (phase < 0 || phase > 1) continue
      const x = round(foot.x + dir * (98 * phase + n * 1.7))
      if (x < from || x > end) continue
      const y = round(deck.surface(x) + sin(phase * PI) * (2 + (n % 6)) * 2)
      b.d(p.rim + 'a6', x, y, 2, 2)
      if (n === 0) halo(b.ctx, x, y, 16, p.rim)
    }
}

export function impressions(ctx, g, ox, oy, width) {
  const { site, landing } = g
  if (g.reduced || g.trip || (site.id !== 'underside' && site.id !== 'blank')) return
  const touch = landing?.site === site ? landing : null
  const age = touch ? g.time - touch.at : Infinity
  const p = palette(site, g.night)
  ctx.save()
  ctx.translate(-ox, -oy)
  const b = brush(ctx)
  if (site.id === 'underside') upsideRain(b, p, site.ceiling.deck, touch, age, ox, width, g.time)
  else paperFlight(b, p, touch, age)
  ctx.restore()
}
