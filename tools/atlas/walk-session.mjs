import { heroSize } from '@hermretro/hermatic-engine/physics/collision'
import { checkpoint, restore } from './walk-state.mjs'

const limit = (min, x, max) => Math.max(min, Math.min(x, max))

export function ascentId(route) {
  return 'walk/' + route.bottom.site.id + '/climb'
}

export function ascentAt(routes, frame) {
  if (!frame.ascent) return
  const route = routes.ascents.find((r) => r.name === frame.ascent && r.bottom.site.id === frame.walk)
  if (!route) throw Error('Unknown climb')
  return route
}

function findClimb(route, camera) {
  const { x, y } = camera
  const site = route.bottom.site
  if (route.line && Math.abs(x - route.bottom.x) <= 24)
    return {
      site,
      x,
      y: limit(route.cap.top + 1, y, route.bottom.y - 1),
      ground: route.line,
    }
  // Start on the nearest real ledge, including on the axis of a shaft.
  let best,
    distance = Infinity
  for (const ground of [...route.perches, route.lookout]) {
    const u = limit(ground.left + 4, x, ground.right - 4)
    const v = ground.surface(u)
    const d = Math.hypot(x - u, y - v)
    if (d < distance) {
      best = { site, ground, x: u, y: v }
      distance = d
    }
  }
  return best
}

function findRoad(routes, camera, frame, approach) {
  const { path } = routes.districts.get(frame.walk)
  const x = limit(path.left + 62, camera.x - (approach ? 100 : 0), path.right - 62)
  const site = routes.districtAt(path, x)
  const surfaces = [
    site.floor,
    ...site.walks,
    ...(site.town?.decks.filter((w) => !w.secret) ?? []),
    ...(site.platforms ?? []),
    ...(site.homes ?? []).flatMap((p) => [p.balcony, ...(p.stoop ?? [])]),
    ...(site.buildings ?? []).flatMap((hall) => hall.floors.slice(1)),
    ...(site.shelves ?? []),
    ...(site.steps ?? []).flatMap((flight) => flight.steps),
    ...(site.obstacles ?? []).flatMap((ridge) => ridge.pieces),
  ]
  const candidates = surfaces.filter((w) => {
    const margin = w.solid ? heroSize.half - 0.001 : 0
    return x >= w.left - margin && x <= w.right + margin
  })
  const distance = (w) => Math.abs(w.surface(x) - camera.y)
  // Keep the full boot clear of solid crests, including at a seam. A
  // lower gallery remains selectable beneath the bottom of the wall.
  let ground = candidates.reduce((a, b) => (distance(a) <= distance(b) ? a : b), site.floor)
  for (const w of candidates) {
    if (!w.solid) continue
    const y = ground.surface(x)
    if (w.surface(x) < y && y - heroSize.height < w.bottom) ground = w
  }
  let on = x
  if (ground === site.ceiling?.deck) on = limit(site.ceiling.left, x, site.ceiling.right)
  else if (ground.below) on = limit(ground.left + 12, x, ground.right - 12)
  return { site, ground, x: on, y: ground.surface(on) }
}

function position(game, routes, camera, frame, mode) {
  if (mode === 'beginning') return
  const route = ascentAt(routes, frame)
  const { site, ground, x, y } = route
    ? findClimb(route, camera)
    : findRoad(routes, camera, frame, mode === 'approach')
  Object.assign(game.hero, { x, y, lastFloor: y, ground })
  game.checkpoint = { ground, x, y }
  game.site = site
  game.seen = new Set([site.id])
  game.trail = ground.trail ?? ''
  game.climb = route ?? null
  game.night = camera.hour >= 18 || camera.hour < 6
}

export function walkSession(routes, walking, camera, frame, settings = {}, traversal) {
  let game = walking.wander()
  game.started = true
  game.reduced = !!settings.reduced
  position(game, routes, camera, frame, settings.mode)
  let prior = {}
  return {
    rate: walking.rate,
    get game() {
      return game
    },
    climbs: () => true,
    step(input) {
      const event = walking.step(game, {
        ...input,
        upTap: input.up && !prior.up,
        drop: input.down && !prior.down,
      })
      prior.up = !!input.up
      prior.down = !!input.down
      return event
    },
    save: () => checkpoint(routes, game, prior),
    load(value) {
      game = restore(routes, value, traversal)
      prior = { ...value.prior }
    },
    location() {
      const at = game.climb ? ascentId(game.climb) : 'walk/' + game.site.id
      return { at, x: game.hero.x, y: game.hero.y }
    },
    prompt() {
      if (walking.prompt) {
        const action = walking.prompt(game)
        return { text: action ? action.key + ' · ' + action.name : '' }
      }
      const stop = walking.contact(game)
      return { text: stop ? 'E · ' + stop.name : '' }
    },
  }
}
