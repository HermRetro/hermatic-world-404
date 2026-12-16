import { mailbox } from '../../src/frontier/post/round.js'
import { routes, markers, jetty } from '../../src/frontier/routes.js'
import { journey } from '../../src/frontier/journey.js'
import { onFoot, board, crossing } from '../../src/frontier/travel.js'

export function guide() {
  return {
    jetty,
    entrance: [
      { ticks: 194, left: true },
      { ticks: 1, use: true },
    ],
    regions: routes.map((zone) => ({
      id: zone.id,
      name: zone.name,
      ride: zone.ride || null,
      shortcut: zone.shortcut,
      terrain: zone.terrain.points,
      sites: [...markers(zone), mailbox],
      resident: [170, 238],
      companion: [1188, 1234],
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
  if (restored) {
    game.journey.tales.act(id, 'gather')
    game.journey.tales.act(id, 'repair')
  }
}
