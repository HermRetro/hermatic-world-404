import { contour } from '@hermretro/hermatic-engine/physics/collision'
import { remember, ringHits } from '../adventure/tools.js'
import { flywheel, ventilator } from './brass.js'

// The brake bell, fitted glass and the load on the output shaft are
// separate discoveries. An early departure leaves every foothold in place.
const brake = 'braked-wheel'
const lens = 'relay-glass'
const current = 'line-current'
export const keys = [brake, lens, current]
const center = 5944
const axle = 34
const gong = 118

// The lugs swing out of the housing in two banks. Their pivots stay
// recessed until the brake is engaged, so the low road stays continuous.
const lugs = [
  ['Governor', -34, 34, 146, brake],
  ['Ratchet', -112, -51, 100, brake],
  ['Inspection Cradle', -132, -72, 55, brake],
  ['Glass Bridge', -46, 16, 8, lens],
  ['Stop Pin', 39, 102, -39, lens],
  ['Cuckoo Roost', -47, 9, -85, lens],
]

export function build(districts) {
  const site = districts.get('clockwork')
  const x = site.left + center
  const pins = lugs.map(([trail, a, z, y, secret]) => {
    const w = contour(
      [
        [x + a, y],
        [x + z, y],
      ],
      {
        id: 'walk-' + trail,
        site,
        trail,
        secret,
        support: site.floor,
        skin: 'brass',
        living: true,
        fascia: Infinity,
        opens: trail === 'Cuckoo Roost' ? current : null,
      },
    )
    site.path.geometry.push(w)
    site.journey.decks.push(w)
    return w
  })
  site.escapement = { x, pins, axle, gong }
  // One line drives the local exhaust and the intake under the mine's
  // Blind Seam. The returning player can sail straight up to the drum.
  for (const [s, at, top] of [
    [site, 6098, -156],
    [districts.get('mines'), 8606, -270],
  ]) {
    const fan = {
      id: s.id,
      x: at,
      bottom: s.floor.surface(s.left + at),
      top,
      r: 39,
      needs: current,
      living: true,
    }
    s.breezes.push(fan)
    s.exhaust = fan
  }
}

export function update(g) {
  const works = g.site.escapement
  if (!works || g.room || g.under || g.hollow || g.finds.has(current)) return
  const { x } = works
  const { echo, beam } = g
  if (!g.finds.has(brake)) {
    if (echo?.id === g.site.id && echo.at === g.time && ringHits(x, gong, echo)) remember(g, brake)
    return
  }
  // Respect the real beam end, including obstructions, direction and
  // casts in mid-jump. A lingering beam can't bypass the closed shutter.
  if (!g.finds.has(lens) && beam?.id === g.site.id && beam.at === g.time) {
    const u = Math.max(0, Math.min((x - beam.x) * beam.dir, Math.abs(beam.end - beam.x)))
    if (Math.hypot(beam.x + beam.dir * u - x, beam.y - axle) <= 13) remember(g, lens)
  }
}

export function back(ctx, g, site, ox, oy, W, t) {
  const fan = site.exhaust
  if (!fan) return
  const works = site.escapement
  const x = site.left + fan.x
  const live = g.finds.has(current)
  const age = !live ? 0 : g.reduced ? Infinity : g.time - (g.foundAt[current] ?? -Infinity)
  const flight = age < 3 ? age * (94 + 64 * age) : 0
  const reach = Math.max(181, 60 + flight)
  if (works && works.x - reach <= ox + W && works.x + 182 >= ox) {
    flywheel(ctx, site, ox, oy, g.night, t, {
      braked: g.finds.has(brake),
      focused: g.finds.has(lens),
      live,
      age,
      flight,
      at: g.foundAt[brake],
    })
  }
  if (x - 72 <= ox + W && x + 72 >= ox) ventilator(ctx, site, ox, oy, g.night, t, live)
}
