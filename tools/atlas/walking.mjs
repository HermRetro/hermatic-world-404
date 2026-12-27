import { routes, walking, renderer } from './walk-scene.mjs'

// Reference surfaces by district and trail instead of copying the cyclic
// graph behind the camera into every checkpoint.
let table
function surfaces() {
  if (table) return table
  const keys = new Map(),
    roads = new Map()
  for (const site of routes.districts.values()) {
    const add = (surface, part) => {
      const id = site.id + '/' + part
      keys.set(surface, id)
      roads.set(id, surface)
    }
    add(site.floor, 'floor')
    for (const walk of site.walks) {
      add(walk, walk.trail)
      for (const [i, ramp] of walk.ramps.entries()) add(ramp, walk.trail + '/' + i)
    }
    for (const [i, stop] of site.stops.entries()) {
      if (stop.ramp && !keys.has(stop.ramp)) add(stop.ramp, 'slope/' + i)
    }
  }
  table = { keys, roads }
  return table
}

function translate(body, map) {
  const ground = body.ground ? map.get(body.ground) : null
  if (body.ground && !ground) throw Error('The path beneath this recording has changed')
  return { ...body, ground }
}

function position(game, camera, frame, mode) {
  if (mode === 'beginning') return
  const site = routes.districts.get(frame.walk)
  const { path } = site
  const x = Math.max(
    path.left + 62,
    Math.min(path.right - 62, camera.x - (mode === 'approach' ? 100 : 0)),
  )
  const here = routes.districtAt(path, x)
  const candidates = [here.floor, ...here.walks].filter((w) => x >= w.left && x <= w.right)
  const distance = (w) => Math.abs(w.surface(x) - camera.y)
  const ground = candidates.reduce((a, b) => (distance(a) <= distance(b) ? a : b), here.floor)
  const on = ground.below ? Math.max(ground.left + 12, Math.min(x, ground.right - 12)) : x
  const y = ground.surface(on)
  Object.assign(game.hero, { x: on, y, lastFloor: y, ground })
  game.checkpoint = { ground, x: on }
  game.site = here
  game.seen = new Set([here.id])
  game.trail = ground.trail ?? ''
  game.night = camera.hour >= 18 || camera.hour < 6
}

export function startWalk(camera, frame, settings) {
  let game = walking.wander()
  game.started = true
  game.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  position(game, camera, frame, settings.mode)
  const { keys, roads } = surfaces()
  const view = renderer()
  let prior = {},
    generation = 0
  return {
    rate: walking.rate,
    climbs: () => true,
    step(input) {
      walking.step(game, { ...input, upTap: input.up && !prior.up, drop: input.down && !prior.down })
      prior.up = !!input.up
      prior.down = !!input.down
    },
    save() {
      const { site, hero, checkpoint, seen, trip, storage, ...rest } = game
      const from = trip?.from
      return {
        ...rest,
        site: site.id,
        hero: translate(hero, keys),
        checkpoint: translate(checkpoint, keys),
        seen: [...seen],
        trip: trip && { ...trip, from: [from.site.id, from.site.stops.indexOf(from)] },
        prior: { ...prior },
      }
    },
    load(value) {
      const { site, hero, checkpoint, seen, trip, prior: pressed, ...rest } = value
      const here = routes.districts.get(site)
      const from = trip && routes.districts.get(trip.from[0])?.stops[trip.from[1]]
      if (!here || (trip && !from)) throw Error('This location has changed since recording')
      game = {
        ...rest,
        site: here,
        hero: translate(hero, roads),
        checkpoint: translate(checkpoint, roads),
        seen: new Set(seen),
        trip: trip && { ...trip, from },
      }
      prior = { ...pressed }
      generation++
    },
    draw(dt) {
      // Snap the camera on seek without changing the simulation's warp.
      view.paint(generation ? { ...game, warp: game.warp + 1000000 * generation } : game, dt)
      return view.image
    },
    location: () => ({ at: 'walk/' + game.site.id, x: game.hero.x, y: game.hero.y }),
    prompt() {
      const stop = walking.contact(game)
      return { text: stop ? 'E · ' + stop.name : '' }
    },
  }
}
