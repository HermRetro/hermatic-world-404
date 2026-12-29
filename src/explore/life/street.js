import { skyline } from '../wilds/skyline.js'
import { trailSigns } from '../journeys/signals.js'
import { rooftops } from '../journeys/inverted.js'
import { journey } from '../journeys/paths.js'
import { townStreets, houseLantern } from '../towns/streetscape.js'
import { fixtureOffset } from './neighbours.js'
import { moths } from './habitats.js'
import { brush } from '../../art/brush.js'
import { paint } from './craft.js'
import { animals, neighbour, population, residents } from './people.js'
import { byways, skyway } from './ways.js'
import { farBank, handcar } from './pastimes.js'
import { setting } from './objects.js'
import { facade } from './houses.js'
import { stopAt, done } from './actions.js'
import { palette } from '../scenery/palettes.js'

const { round, abs, max } = Math
export function street(ctx, g, ox, oy, W, t) {
  const b = brush(ctx)
  ctx.save()
  ctx.translate(-ox, -oy)
  if (g.finds.has('signal')) {
    const station = g.site.path.sites.find((s) => s.fair)
    if (station) skyway(b, paint(palette(station, g.night)), g, ox, W, t, station.right)
  }
  for (const s of g.site.path.sites) {
    if (s.left > ox + W + 242 || s.right < ox - 242) continue
    skyline(b, paint(palette(s, g.night)), s, g, t, ox, W)
    for (const p of s.homes ?? []) {
      if (p.x >= ox - 308 && p.x <= ox + W + 308) facade(b, g, p, t)
    }
    const c = paint(palette(s, g.night))
    byways(b, c, g, s, t, ox, W)
    for (const p of s.town?.houses ?? [])
      if (Math.abs(p.x - ox - W / 2) < W / 2 + 200) houseLantern(b, c, p, g)
    townStreets(b, c, s, g, t, ox, W)
    journey(b, c, s, g, t, ox, W)
    rooftops(b, c, g, s, t)
    for (const [at, , , action] of stopAt(s)) {
      const x = s.left + at
      if (x < ox - 185 || x > ox + W + 30) continue
      if (action === 'fish' || action === 'skip') farBank(b, c, s, x, t)
    }
  }
  ctx.restore()
}

// Residents live on the near bank. An aqueduct support can cross behind
// their pitch, but can never conceal the person the player can speak to.
export function streetLife(ctx, g, ox, oy, W, t) {
  const b = brush(ctx)
  ctx.save()
  ctx.translate(-ox, -oy)
  for (const s of g.site.path.sites) {
    if (s.left > ox + W + 242 || s.right < ox - 242) continue
    const c = paint(palette(s, g.night))
    trailSigns(b, c, g, s, t, ox, W)
    for (const scene of stopAt(s)) {
      const [at, kind, person] = scene
      const x = s.left + at
      if (x < ox - 225 || x > ox + W + 150) continue
      if (scene[3] === 'haul') {
        handcar(b, g, c, s, x, t)
        neighbour(b, g, s, scene, t)
        continue
      }
      const u = x + fixtureOffset(person)
      const y = round(s.floor.surface(u))
      const ground = (dx) => round(s.floor.surface(u + dx)) - y
      const active = g.finds.has(done(s, at)) || (kind === 'letterbox' && g.finds.has('letter'))
      ctx.save()
      ctx.translate(u, y)
      // Preserve the bright walking edge even on a steep bank.
      ctx.beginPath()
      ctx.moveTo(-124, -162)
      ctx.lineTo(124, -162)
      for (let dx = 124; dx >= -124; dx -= 2) ctx.lineTo(dx, ground(dx))
      ctx.closePath()
      ctx.clip()
      setting(
        b,
        c,
        kind,
        t,
        ground,
        active,
        ['frames', 'unfinished', 'underside', 'blank'].includes(s.id),
        s.id,
      )
      ctx.restore()
      if (
        kind === 'lamp' &&
        (g.night || ['mines', 'undercroft', 'root', 'seam', 'burrows'].includes(s.id))
      )
        moths(b, g, s, u + 21, y - 43, t, g.night)
      neighbour(b, g, s, scene, t)
    }
    residents(b, g, s, t, ox, W)
    s.population ??= population(s)
    animals(b, g, s, t, ox, W)
  }
  if (g.night && g.finds.has('firefly') && !g.room && !g.trip) {
    // The lantern fly drifts toward a postbox, then circles back as you pass.
    const h = g.hero
    const post = stopAt(g.site).find(
      ([at, kind]) => kind === 'letterbox' && abs(g.site.left + at - h.x) < 96,
    )
    let x = h.x + 22 * Math.cos(t * 0.88),
      y = h.y - 47
    if (post) {
      const to = g.site.left + post[0]
      const near = max(0, 1 - Math.hypot(to - h.x, g.site.floor.surface(to) - h.y) / 96)
      const pull = near * near * (3 - 2 * near)
      x += (to - x) * pull
      y += (g.site.floor.surface(to) - 65 - y) * pull
    }
    const u = x + 7 * Math.cos(t * 2.1),
      v = y + 4 * Math.sin(t * 3)
    b.disk('#ffcf8450', u, v, 4)
    b.disk('#ffe497', u, v, 1)
  }
  ctx.restore()
}
