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
    add(site.cable, key + 'cable')
    add(site.spring, key + 'spring')
    for (const ridge of site.obstacles ?? [])
      for (const piece of ridge.pieces) add(piece, key + 'ridge/' + piece.left + '/' + piece.right)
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

// A moving tray is recreated every tick. The hero and the last safe
// landing can be on different trays at different phases of the same wheel.
function encodeBody(value, names) {
  const foot = value.ground
  const ground =
    foot?.id === 'bucket'
      ? { site: foot.site.id, index: foot.index, time: foot.time }
      : lookup(names, foot)
  const result = { ...value, ground }
  if (value.takeoff) result.takeoff = lookup(names, value.takeoff)
  return result
}

function decodeBody(value, routes, rotation, traversal) {
  const { objects } = references(routes)
  const foot = value.ground
  let ground
  if (foot && typeof foot === 'object') {
    const site = lookup(routes.districts, foot.site)
    // Older games kept the phase on the owning checkpoint. Newer ones
    // retain the takeoff tray itself while the wheel continues turning.
    const saved = { foot: 'bucket', index: foot.index, rotation: foot.time ?? rotation }
    ground = traversal?.restoreBucket(site, saved, value.x)
    if (!ground) throw Error('The platform beneath this recording has changed')
  } else ground = lookup(objects, foot)
  const result = { ...value, ground }
  if (value.takeoff) result.takeoff = lookup(objects, value.takeoff)
  return result
}

// The handle keeps a reference to the same cable while rolling back
// after a dismount. Keep both phases independent of the route graph.
function motionRefs({ cable, reel, bounce }, table) {
  return {
    ...(cable && { cable: { ...cable, line: lookup(table, cable.line) } }),
    ...(reel && { reel: { ...reel, line: lookup(table, reel.line) } }),
    ...(bounce && { bounce: { ...bounce, pad: lookup(table, bounce.pad) } }),
  }
}

export function checkpoint(routes, game, prior) {
  const { names } = references(routes)
  const { site, hero, checkpoint, seen, trip, storage, climb, landing, ...rest } = game
  return {
    ...rest,
    site: site.id,
    hero: encodeBody(hero, names),
    checkpoint: encodeBody(checkpoint, names),
    ...motionRefs(game, names),
    seen: [...seen],
    trip: trip && { ...trip, from: [trip.from.site.id, trip.from.site.stops.indexOf(trip.from)] },
    climb: lookup(names, climb),
    landing: landing && { ...landing, site: landing.site.id },
    prior: { ...prior },
  }
}

export function restore(routes, state, traversal) {
  const { objects } = references(routes)
  const { site, hero, checkpoint, seen, trip, climb, landing, prior, ...rest } = state
  const from = trip && routes.districts.get(trip.from[0])?.stops[trip.from[1]]
  if (trip && !from) throw Error('This crossing has changed since recording')
  return {
    ...rest,
    site: lookup(routes.districts, site),
    hero: decodeBody(hero, routes, state.rotation, traversal),
    checkpoint: decodeBody(checkpoint, routes, checkpoint.rotation, traversal),
    ...motionRefs(state, objects),
    seen: new Set(seen),
    trip: trip && { ...trip, from },
    climb: lookup(objects, climb) ?? null,
    landing: landing ? { ...landing, site: lookup(routes.districts, landing.site) } : null,
  }
}
