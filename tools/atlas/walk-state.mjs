// Checkpoints store stable references into the game's terrain. The same
// table is used for a browser rewind and an offline input test.
const tables = new WeakMap()

export function references(routes) {
  if (tables.has(routes)) return tables.get(routes)
  const names = new Map()
  const objects = new Map()
  function add(value, id) {
    if (!value || names.has(value)) return
    if (objects.has(id)) throw Error('Ambiguous walking surface ' + id)
    objects.set(id, value)
    names.set(value, id)
  }
  for (const site of routes.districts.values()) {
    const key = site.id + '/'
    add(site.floor, key + 'floor')
    for (const walk of site.walks) {
      add(walk, key + walk.trail)
      for (const [i, ramp] of walk.ramps.entries()) add(ramp, key + walk.trail + '/' + i)
    }
    for (const [i, stop] of site.stops.entries()) add(stop.ramp, key + 'slope/' + i)
    for (const [i, shelf] of (site.shelves ?? []).entries()) add(shelf, key + 'shelf/' + i)
    for (const [i, flight] of (site.steps ?? []).entries())
      for (const [j, step] of flight.steps.entries()) add(step, key + 'step/' + i + '/' + j)
  }
  for (const climb of routes.ascents ?? []) {
    const id = climb.bottom.site.id + '/climb/' + climb.name
    add(climb, id)
    add(climb.line, id + '/line')
    add(climb.cap, id + '/cap')
    add(climb.lookout, id + '/lookout')
    for (const [i, ledge] of climb.ledges.entries()) add(ledge, id + '/' + i)
  }
  const table = { names, objects }
  tables.set(routes, table)
  return table
}

function lookup(map, key) {
  if (key == null) return key
  if (!map.has(key)) throw Error('The path beneath this recording has changed')
  return map.get(key)
}

function body(value, map) {
  const result = { ...value, ground: lookup(map, value.ground) }
  if (value.takeoff) result.takeoff = lookup(map, value.takeoff)
  return result
}

export function checkpoint(routes, game, prior) {
  const { names } = references(routes)
  const { site, hero, checkpoint, seen, trip, storage, climb, landing, ...rest } = game
  return {
    ...rest,
    site: site.id,
    hero: body(hero, names),
    checkpoint: body(checkpoint, names),
    seen: [...seen],
    trip: trip && { ...trip, from: [trip.from.site.id, trip.from.site.stops.indexOf(trip.from)] },
    climb: lookup(names, climb),
    landing: landing && { ...landing, site: landing.site.id },
    prior: { ...prior },
  }
}

export function restore(routes, state) {
  const { objects } = references(routes)
  const { site, hero, checkpoint, seen, trip, climb, landing, prior, ...rest } = state
  const from = trip && routes.districts.get(trip.from[0])?.stops[trip.from[1]]
  if (trip && !from) throw Error('This crossing has changed since recording')
  return {
    ...rest,
    site: lookup(routes.districts, site),
    hero: body(hero, objects),
    checkpoint: body(checkpoint, objects),
    seen: new Set(seen),
    trip: trip && { ...trip, from },
    climb: lookup(objects, climb) ?? null,
    landing: landing ? { ...landing, site: lookup(routes.districts, landing.site) } : null,
  }
}
