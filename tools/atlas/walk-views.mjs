import { ascentId } from './walk-session.mjs'

function middle(surface) {
  const x = Math.round((surface.left + surface.right) / 2)
  return { x, y: Math.round(surface.surface(x)) }
}

export function platforms(site, base, ceilingSource) {
  const items = []
  const add = (surface, id, kind, name, source = base.source) =>
    items.push({
      ...base,
      source,
      id: 'walk/' + site.id + '/' + id,
      kind,
      name,
      links: ['walk/' + site.id],
      hitLine: surface.points,
      ...middle(surface),
    })
  for (const hall of site.buildings ?? []) {
    // The ground floor is already the road or a separately indexed walk.
    for (const [index, floor] of hall.floors.entries())
      if (index)
        add(
          floor,
          'hall/' + hall.id + '/' + index,
          'platform',
          hall.name + ' ledge ' + index,
          'src/explore/inside/rooms.js',
        )
  }
  if (site.ceiling) {
    const { deck } = site.ceiling
    add(deck, 'ceiling', 'ceiling', deck.trail, ceilingSource)
  }
  for (const [i, shelf] of (site.shelves ?? []).entries())
    add(shelf, 'shelf-' + (i + 1), 'shelf', site.name + ' ledge ' + (i + 1))
  for (const [i, flight] of (site.steps ?? []).entries())
    for (const [j, step] of flight.steps.entries())
      add(
        step,
        'stairs-' + (i + 1) + '-' + (j + 1),
        'step',
        (flight.gallery ?? flight.deck).trail + ' step ' + (j + 1),
      )
  for (const [i, ridge] of (site.obstacles ?? []).entries())
    for (const [j, piece] of ridge.pieces.entries()) {
      add(
        piece,
        'ridge-' + (i + 1) + '-' + (j + 1),
        piece.id,
        site.name + ' ' + piece.material + ' ' + piece.id,
        'src/explore/obstacles.js',
      )
    }

  const home = 'walk/' + site.id
  const place = (kind, name, x, y, links = [home]) =>
    items.push({
      ...base,
      source: 'src/explore/traversal.js',
      id: home + '/' + kind,
      kind,
      name,
      x: Math.round(x),
      y: Math.round(y),
      links,
    })
  if (site.spring)
    place(
      'spring',
      site.spring.kind + ' spring',
      site.spring.x,
      site.spring.ground.surface(site.spring.x),
    )
  if (site.wheel) place('wheel', site.name + ' wheel', site.wheel.x, site.floor.surface(site.wheel.x))
  if (site.cable) {
    const { name, x, y, to } = site.cable
    place('cable', name, x, y, [home + '/landing', home])
    place('landing', name + ' landing', to.x, to.y, [home + '/cable', home])
  }
  return items
}

// A climb connects two roads whose world coordinates overlap. Give the
// shaft its own camera space, expressed in the lower road's coordinates.
export function climbViews(routes, origin) {
  const views = [],
    objects = []
  if (!routes.ascents?.length) return { views, objects }
  const right = Math.max(...routes.roads.map((r) => r.right))
  for (const [i, route] of routes.ascents.entries()) {
    const id = ascentId(route)
    const { bottom, top, lookout } = route
    const source = origin('ascent', route.name)
    const base = { walk: bottom.site.id, ascent: route.name, scope: id, source }
    const address = (stop) => 'walk/' + stop.site.id + '/stop-' + (stop.site.stops.indexOf(stop) + 1)
    const links = [address(bottom), address(top)]
    if (route.line)
      objects.push({
        ...base,
        id: id + '/line',
        kind: 'climb',
        name: route.name + ' line',
        x: bottom.x,
        y: Math.round((bottom.y + route.cap.top) / 2),
        links,
        hitLine: [
          [bottom.x, bottom.y],
          [bottom.x, route.cap.top],
        ],
      })
    const view = (suffix, caption, x, y) => {
      x = Math.round(x)
      y = Math.round(y)
      views.push({
        ...base,
        id: id + suffix,
        name: route.name + ' ' + caption,
        caption: route.name + ' ' + caption,
        label: route.name,
        x,
        y,
        links,
        layout: [right + 1100 + i * 1420 + x - bottom.x, y - bottom.y],
        bounds: { left: x - 320, right: x + 320, top: y - 160, bottom: y + 160 },
      })
    }
    const count = Math.ceil(route.height / 320)
    for (let j = 0; j < count; j++)
      view(
        j ? '/' + (j + 1) : '',
        j + 1 + '/' + count,
        bottom.x,
        bottom.y - (route.height * (j + 0.5)) / count,
      )
    const point = middle(lookout)
    view('/lookout', 'lookout', point.x, point.y)
    if (!route.line)
      objects.push({
        ...base,
        ...point,
        kind: 'lookout',
        hitLine: lookout.points,
        links: [id, id + '/lookout'],
        id: id + '/overlook',
        name: route.name + ' overlook',
      })
    for (const [j, surface] of route.perches.entries())
      objects.push({
        ...base,
        ...middle(surface),
        kind: 'perch',
        hitLine: surface.points,
        links: [id, ...(surface === lookout.resting ? [id + '/lookout'] : [])],
        id: id + '/ledge-' + (j + 1),
        name: route.name + ' ledge ' + (j + 1),
      })
  }
  return { views, objects }
}
