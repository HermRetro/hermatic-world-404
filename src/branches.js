import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { floorAt } from './atlas.js'
import { brush, ink, peach, plum, violet } from './brush.js'
import { ageOf } from './districts/play.js'
import { sites } from './districts/path-sites.js'
import { crown, garden } from './branches/canopy.js'
import { tower, railway } from './branches/heights.js'
import { cavern, caveEdges, roots, mirrors, crystals } from './branches/caves.js'
import { wharf } from './branches/wharf.js'
import { supports } from './branches/builders.js'

const painters = {
  'pine-crown': crown,
  'root-hollow': roots,
  'sunken-wharf': wharf,
  'bell-tower': tower,
  'mirror-grotto': mirrors,
  'crystal-deep': crystals,
  'sky-garden': garden,
  'star-rail': railway,
}

// The firs of the rope walk spread wider than its deck.
const boughs = 60
export function branchBounds({ route, left, right }) {
  const margin = route[0].style === 'pine-crown' ? boughs : 0
  const low = Math.max(...route.map((p) => p.y))
  const top = Math.min(...route.map((p) => p.y)) - 235
  const below = route[0].y > floorAt(route[0].x)
  const bottom = below ? low + 265 : Math.max(...route.map((p) => floorAt(p.x))) + 36
  return { left: left - margin, right: right + margin, top, bottom, below }
}

function surface({ d, left, right, floor, style, rnd }) {
  const wood = style === 'pine-crown' || style === 'sunken-wharf'
  const rail = style === 'star-rail'
  const moss = style === 'sky-garden' || style === 'root-hollow'
  const wet = style === 'mirror-grotto' || style === 'crystal-deep'
  for (let x = left; x <= right; x++) {
    const y = floor(x)
    const n = (x - left) % (wood ? 11 : 17)
    d(ink, x, y, 1, 15)
    d(wood ? '#703a48' : plum, x, y + 1, 1, 11)
    if (n) {
      d(wood ? '#b66051' : violet, x, y + 1, 1, 5 + rnd() * 3)
      if (n === 2) d(ink, x, y + 4, 1, 2)
    }
    if (rail) d('#b495ad', x, y + 9, 1, 2)
    d(moss ? '#48917b' : wet ? '#39889c' : '#e0926a', x, y, 1, moss ? 3 + rnd() * 5 : 3)
    d(moss ? '#c0e896' : wet ? '#a2f8ea' : peach, x, y, 1, 1 + rnd())
  }
}

export function branch({ name, route, left, right }) {
  const style = route[0].style
  const { top, bottom, below, ...edge } = branchBounds({ route, left, right })
  const image = canvas(edge.right - edge.left + 1, bottom - top)
  const ctx = image.getContext('2d')
  ctx.translate(-edge.left, -top)
  const floor = (x) => floorAt(x, name)
  const moving = []
  const site = sites.find((s) => s.trail === name)
  const art = {
    ...brush(ctx, 10670 + left),
    left,
    right,
    floor,
    style,
    route,
    top,
    bottom,
    site,
    live(x, y, radius, paint) {
      moving.push({ x, y, radius, paint })
    },
  }
  if (below) cavern(art)
  else supports(art)
  // Editor-created routes can reuse a deck style without inheriting its landmarks.
  if (route[0].key === style + ':0') painters[style](art)
  surface(art)
  // The rock closes over both ends of the walkway.
  if (below) caveEdges(art)

  // Keep animated details in the same world coordinates as their cached anchors.
  return (ctx, g, t, x, y, width = ctx.canvas.width) => {
    const elapsed = site && g.errands.has(site.id) ? ageOf(g, site.id) : 0
    ctx.drawImage(image, edge.left - x, top - y)
    ctx.save()
    ctx.translate(-x, -y)
    const b = brush(ctx)
    for (const part of moving) {
      const r = part.radius
      if (
        part.x + r < x ||
        part.x - r >= x + width ||
        part.y + r < y ||
        part.y - r >= y + ctx.canvas.height
      )
        continue
      part.paint(b, t, elapsed)
    }
    ctx.restore()
  }
}
