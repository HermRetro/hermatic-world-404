import { advance, newGame } from '../../src/game/index.js'
import { hourOf, setTime } from '../../src/nature/simulation.js'
import { lands, landPack } from '../../src/stream/rules.js'
import { places } from '../../src/interiors/places.js'
import { sanctuaries } from '../../src/nature/secrets.js'
import { enter } from '../../src/interiors/visit.js'
import { floorAt, left, right, nearest, regionAt } from '../../src/trails/atlas.js'
import { study } from '../agent/frontier.mjs'
import { foundOf } from '../lands/gear.mjs'
import { setAt } from '../lands/setting.mjs'

function begin(frame, camera, settings) {
  const game = newGame()
  game.started = true
  const w = lands().wake(game, { found: [...(settings.flags ?? []), ...foundOf(settings.items ?? [])] })
  if (settings.mode === 'beginning') return game
  setTime(game.world, { hour: camera.hour, weather: camera.weather })
  const x = Math.round(camera.x) - (settings.mode === 'approach' ? 100 : 0)
  const y = Math.round(camera.y)
  if (frame.zone) study(game, { id: frame.zone, x: Math.max(1, Math.min(1439, x)) })
  else if (frame.floor) {
    const place = [...places, ...sanctuaries].find((p) => p.id === frame.place)
    const floor = place.floors.find((f) => f.id === frame.floor)
    enter(game, { ...place.doors[0], place, floor, x: Math.max(floor.left, Math.min(floor.right, x)) })
  } else if (frame.group === 'road') {
    const u = Math.max(left + 10, Math.min(right - 10, x))
    game.region = regionAt(u)
    const v = floorAt(u)
    Object.assign(game.hero, { x: u, y: v, lastFloor: v, ground: nearest(u) })
    game.warp++
  } else {
    const land = frame.group === 'paths' ? 'between' : frame.group
    if (!w.lands.has(land)) {
      const pack = landPack(land)
      if (!pack) throw Error('Choose a playable land')
      w.raise(pack.default)
    }
    lands().visit(game, { land, x, y })
    setAt(w, game.hero, x, y)
  }
  return game
}

function location(game) {
  const { x, y } = game.away?.hero ?? game.hero
  const place = { x, y, hour: hourOf(game.world) }
  if (game.away) return { ...place, at: 'voyage/' + game.away.zone.id }
  if (game.room) return { ...place, at: 'inside/' + game.room.floor.id }
  return { ...place, group: game.land === 'between' ? 'paths' : game.land || 'road' }
}

function outcome(game) {
  const { vx = 0, vy = 0 } = game.away?.hero ?? game.hero
  const result = { ...location(game), vx, vy }
  // Keep subpixel motion, while allowing tiny differences between JS engines.
  for (const key of ['x', 'y', 'vx', 'vy', 'hour']) result[key] = Math.round(result[key] * 1e6) / 1e6
  return {
    ...result,
    phase: game.phase,
    bells: game.bells,
    carts: [...game.carts],
    fires: [...game.fires],
    discoveries: [...game.discoveries],
    errands: [...game.errands],
    found: [...game.wild.found],
  }
}

const keys = [
  'left',
  'right',
  'held',
  'up',
  'down',
  'jump',
  'use',
  'cast',
  'next',
  'holdUse',
  'holdTool',
]
const bits = (input) => keys.reduce((mask, k, i) => (input[k] ? mask | (1 << i) : mask), 0)
const buttons = (mask) => Object.fromEntries(keys.map((k, i) => [k, !!(mask & (1 << i))]))

// The road simulation predates the serializable walking map. Retain a
// run-length encoded sequence of inputs, never the player's journal.
export function roadSession(frame, camera, settings = {}) {
  let game, previous, event, runs
  function reset() {
    game = begin(frame, camera, settings)
    previous = {}
    event = null
    runs = []
  }
  function tick(input) {
    const next = {
      ...input,
      tool: input.cast,
      upTap: input.up && !previous.up,
      drop: input.down && !previous.down,
    }
    previous = next
    event = advance(game, next) ?? event
  }
  reset()
  return {
    rate: 120,
    climbs: () => true,
    hasTools: true,
    get game() {
      return game
    },
    // A replay may follow the same inputs and still land on a different
    // ledge after an edit. Check motion and progress alongside the route.
    save: () => ({ runs: runs.slice(), result: outcome(game) }),
    load(state) {
      let count = 0
      if (!Array.isArray(state.runs) || state.runs.length % 2) throw Error('Invalid route')
      for (let n = 0; n < state.runs.length; n += 2) {
        const [length, mask] = [state.runs[n], state.runs[n + 1]]
        if (
          !Number.isSafeInteger(length) ||
          length < 1 ||
          !Number.isInteger(mask) ||
          mask < 0 ||
          mask >= 2 ** keys.length ||
          (count += length) > 432000
        )
          throw Error('Invalid route or more than one hour of road history')
      }
      if (runs.length) reset()
      runs = state.runs.slice()
      for (let n = 0; n < runs.length; n += 2) {
        const input = buttons(runs[n + 1])
        for (let j = 0; j < runs[n]; j++) tick(input)
      }
    },
    step(input) {
      const mask = bits(input)
      if (runs.at(-1) === mask) runs[runs.length - 2]++
      else runs.push(1, mask)
      tick(input)
    },
    takeEvent() {
      const value = event
      event = null
      return value
    },
    location() {
      return location(game)
    },
    prompt: () => ({ text: game.duration ? game.notice : '' }),
  }
}
