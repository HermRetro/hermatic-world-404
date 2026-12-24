import { routes, markers, jetty } from '../../src/frontier/routes.js'
import { journey } from '../../src/frontier/journey.js'
import { onFoot, board, crossing } from '../../src/frontier/travel.js'

export function guide() {
  return {
    jetty,
    entrance: [
      { ticks: 731, right: true },
      { ticks: 1, use: true },
    ],
    regions: routes.map((zone) => ({
      id: zone.id,
      name: zone.name,
      ride: zone.ride || null,
      shortcut: zone.shortcut,
      terrain: zone.terrain.points,
      sites: markers(zone),
    })),
  }
}

// A landscape study is intentionally separate from an input replay. It
// previews the actual game painters, but makes no claim about reachability.
export function study(game, { id, x = 720, restored = false }) {
  const zone = routes.find((z) => z.id === id)
  if (!zone) throw Error('Unknown expedition region')
  game.started = true
  game.journey = journey()
  game.away = { zone, hero: onFoot(zone, x), ride: '', sites: markers(zone) }
  if (crossing(zone) && x > 394 && x < 1036) board(game.away, x)
  game.away.previewRestored = restored
}
