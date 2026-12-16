import { advance, newGame, action, percent, step } from '../../src/game.js'
import { regions, totalCoins } from '../../src/atlas.js'
import { setTime } from '../../src/nature/simulation.js'

function snapshot(game, tick) {
  const h = game.away?.hero ?? game.hero
  return {
    tick,
    x: h.x,
    y: h.y,
    vx: h.vx,
    vy: h.vy,
    ground: h.ground?.key ?? h.ground?.id ?? null,
    climbing: !!h.climbing,
    swimming: !!h.swimming,
    region: game.away?.zone.id ?? regions[game.region].id,
    ...(game.away
      ? {
          mailTo: game.journey.post.destination()?.id ?? null,
          ride: game.away.ride || null,
          signals: game.journey.tales.state(game.away.zone.id),
          star:
            game.journey.puzzles.solved(game.away.zone.id) ||
            game.journey.trials.solved(game.away.zone.id),
        }
      : {}),
    trail: game.trail,
    room: game.room?.place.id ?? null,
    action: action(game),
    camp: game.checkpoint.key,
    phase: game.phase,
    coins: game.coins.size,
    progress: percent(game),
  }
}

export function replay({ route, hour }) {
  const game = newGame()
  if (hour !== undefined) setTime(game.world, { hour })
  const events = []
  const checkpoints = [snapshot(game, 0)]
  let tick = 0
  for (const { ticks, left, right, jump, up, down, use } of route) {
    const held = { left, right, held: jump, up, down }
    const press = { ...held, jump, upTap: up, drop: down, use }
    for (let i = 0; i < ticks; i++) {
      const event = advance(game, i === 0 ? press : held)
      tick++
      if (event) events.push({ tick, event })
    }
    checkpoints.push(snapshot(game, tick))
  }
  return {
    game,
    report: {
      ticksPerSecond: 1 / step,
      totalCoins,
      checkpoints,
      events,
      errands: [...game.errands],
      discoveries: [...game.discoveries],
      final: checkpoints.at(-1),
    },
  }
}
