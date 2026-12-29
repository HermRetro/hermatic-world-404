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
    for (const cut of site.passages ?? [])
      for (const w of cut.steps) if (w.site === site) add(w, key + 'cuts/' + w.id)
    for (const w of site.sectionFloors ?? []) add(w, key + 'sections/' + w.id)
    for (const w of site.highways ?? []) add(w, key + 'ridges/' + w.id)
    for (const [i, p] of (site.ropes ?? []).entries()) add(p, key + 'rope/' + i)
    add(site.floor, key + 'floor')
    add(site.cable, key + 'cable')
    add(site.spring, key + 'spring')
    for (const ridge of site.obstacles ?? [])
      for (const piece of ridge.pieces) add(piece, key + 'ridge/' + piece.left + '/' + piece.right)
    for (const w of site.nursery?.walls ?? []) add(w, key + 'nursery/' + w.id)
    for (const w of site.platforms ?? []) add(w, key + 'deck/' + w.id)
    for (const hall of site.buildings ?? [])
      for (const floor of hall.floors.slice(1)) add(floor, key + 'hall/' + floor.id)
    for (const w of site.ceiling?.walks.slice(1) ?? []) add(w, key + w.id)
    for (const w of site.journey?.decks ?? []) add(w, key + 'branch/' + w.id)
    for (const w of site.town?.decks ?? []) add(w, key + 'street/' + w.id)
    for (const w of site.hidden?.steps ?? []) add(w, key + 'secret/' + w.id)
    for (const p of site.homes ?? []) {
      const prefix = key + 'home/' + p.id + '/'
      add(p, prefix + 'place')
      for (const w of [p.balcony, ...(p.stoop ?? []), ...p.floors]) add(w, prefix + w.id)
      // A shared passage has one address, even when entered from its far end.
      if (p.cave?.home === p) {
        add(p.cave, prefix + 'vault')
        for (const w of [p.cave.bed, ...p.cave.ledges]) add(w, prefix + w.id)
      }
    }
    for (const walk of site.walks) add(walk, key + walk.trail)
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
    for (const [i, ledge] of climb.perches.entries()) add(ledge, id + '/' + i)
  }
  // A room may have several entrances. Its floors share one set of
  // addresses while the door remembers where to put the pin on the map.
  function addDoor(door) {
    if (names.has(door)) return
    const key = door.site.id + '/inside/'
    add(door, key + 'door/' + door.id)
    for (const [i, floor] of door.building.floors.entries()) add(floor, key + door.building.id + '/' + i)
  }
  const table = { names, objects, addDoor }
  tables.set(routes, table)
  return table
}

function lookup(map, key) {
  if (key == null) return key
  if (!map.has(key)) throw Error('The path beneath this recording has changed')
  return map.get(key)
}

// The traveller and the last safe landing can be on different moving
// platforms at different phases. Recreate each from its own time.
function encodeBody(value, names) {
  const foot = value.ground
  const ground =
    foot?.id === 'carrier' || foot?.id === 'bucket' || foot?.id === 'ray' || foot?.id === 'gondola'
      ? { id: foot.id, site: foot.site.id, index: foot.index, time: foot.time }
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
    const saved = { foot: foot.id ?? 'bucket', index: foot.index, rotation: foot.time ?? rotation }
    const platform = traversal?.restorePlatform ?? traversal?.restoreBucket
    ground = platform?.(site, saved, value.x)
    if (!ground) throw Error('The platform beneath this recording has changed')
  } else ground = lookup(objects, foot)
  const result = { ...value, ground }
  if (value.takeoff) result.takeoff = lookup(objects, value.takeoff)
  return result
}

// The handle keeps a reference to the same cable while rolling back
// after a dismount. Keep both phases independent of the route graph.
function motionRefs({ cable, reel, bounce, swing, flex }, table) {
  return {
    ...(cable && { cable: { ...cable, line: lookup(table, cable.line) } }),
    ...(reel && { reel: { ...reel, line: lookup(table, reel.line) } }),
    ...(swing && { swing: { ...swing, p: lookup(table, swing.p) } }),
    ...(flex && { flex: { ...flex, w: lookup(table, flex.w) } }),
    ...(bounce && { bounce: { ...bounce, pad: lookup(table, bounce.pad) } }),
  }
}

function roomRefs(room, table) {
  return {
    ...room,
    place: lookup(table, room.place),
    floor: lookup(table, room.floor),
    lower: lookup(table, room.lower),
  }
}

export function checkpoint(routes, game, prior) {
  const { names, addDoor } = references(routes)
  const { site, hero, checkpoint, seen, trip, storage, climb, landing, room, finds, herd, ...rest } =
    game
  if (room?.entry) addDoor(room.entry)
  return {
    ...rest,
    site: site.id,
    hero: encodeBody(hero, names),
    checkpoint: encodeBody(checkpoint, names),
    ...motionRefs(game, names),
    seen: [...seen],
    finds: [...(finds ?? [])],
    room: room?.place ? roomRefs(room, names) : room && lookup(names, room.entry),
    trip: trip && { ...trip, from: [trip.from.site.id, trip.from.site.stops.indexOf(trip.from)] },
    climb: lookup(names, climb),
    landing: landing && { ...landing, site: landing.site.id },
    prior: { ...prior },
  }
}

export function restore(routes, state, traversal) {
  const { objects } = references(routes)
  const { site, hero, checkpoint, seen, trip, climb, landing, prior, room, finds, ...rest } = state
  const entry = room?.place ? null : lookup(objects, room)
  if (entry && !entry.building) throw Error('The room beneath this recording has changed')
  const from = trip && routes.districts.get(trip.from[0])?.stops[trip.from[1]]
  if (trip && !from) throw Error('This crossing has changed since recording')
  return {
    ...rest,
    site: lookup(routes.districts, site),
    hero: decodeBody(hero, routes, state.rotation, traversal),
    checkpoint: decodeBody(checkpoint, routes, checkpoint.rotation, traversal),
    ...motionRefs(state, objects),
    seen: new Set(seen),
    finds: new Set(Array.isArray(finds) ? finds : []),
    room: room?.place ? roomRefs(room, objects) : entry ? { ...entry.building, entry } : room,
    trip: trip && { ...trip, from },
    climb: lookup(objects, climb) ?? null,
    landing: landing ? { ...landing, site: lookup(routes.districts, landing.site) } : null,
  }
}
