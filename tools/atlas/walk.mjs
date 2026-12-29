import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { importRoutes, reachInputs } from './walk-imports.mjs'
import { surveyParts } from './walk-parts.mjs'
import { origins } from './walk-source.mjs'
import { floorCameras } from './walk-cameras.mjs'
import { terrainProfile } from './walk-profile.mjs'
import { ascentId } from './walk-session.mjs'
import { climbViews, platforms } from './walk-views.mjs'

// The fast Studio layout and both Atlas indexes must preserve the camera
// space, even when the path below shares the same world coordinates.
export const walkFrame = ({ walk, ascent, x, y, group }) => ({
  walk,
  ascent,
  x,
  y,
  group,
  width: 640,
  height: 320,
})

// A stationary camera sees its own platforms and terrain at the seams.
// Transport paints only the local berth. A climb paints both roads, so
// include both ends and any shaft looking out onto an affected upper road.
function terrainViews(site, routes) {
  const affected = new Set()
  function include(center) {
    for (const other of center.path.sites)
      if (other.right >= center.left && other.left <= center.right) affected.add(other.id)
  }
  include(site)
  for (const stop of site.stops) if (stop.climb) include(stop.to.site)
  for (const { top, bottom } of routes.ascents ?? [])
    if (affected.has(top.site.id)) affected.add(bottom.site.id)
  return affected
}

// The walking map has its own coordinate space. Rows can overlap in both
// axes, so the district is always part of the address.
export async function walkArea({ root, track }, history) {
  const source = 'src/explore/routes.js'
  const file = join(root, source)
  // A guarded undo rewrites the module with a new inode. Its bytes
  // determine the route graph and the import key below.
  track?.(file, { content: true })
  if (!existsSync(file)) return
  const code = readFileSync(file, 'utf8')
  const extensions = reachInputs({ root, track })
  const { routes, files } = await importRoutes(file, code, extensions)
  history?.record(file, code, extensions)
  const { districts } = routes
  const origin = origins(code, source)
  const parts = surveyParts({ files }, code, districts, history?.declarations)

  const centers = [],
    edges = [],
    banks = [],
    trails = [],
    objects = []
  for (const site of districts.values()) {
    const id = 'walk/' + site.id
    const base = { walk: site.id, scope: id, source: origin('district', site.id) }
    const terrain = terrainProfile(site)
    const split = parts(site)
    if (split && terrain) terrain.parts = split
    const affected = terrainViews(site, routes)
    function view(suffix, name, ground, x, center) {
      // Frame the playable side of the path, including upside-down trails.
      const y = center ?? Math.round(ground.surface(x)) + (ground.inverted ? 64 : -64)
      return {
        ...base,
        id: id + suffix,
        ...(ground === site.floor && terrain && { ...terrain, affected }),
        name,
        caption: name.replace(/^Walk /, ''),
        layout: [
          x,
          site.path.row * 1550 +
            (ground === site.floor
              ? 0
              : (ground.below ? 1 : -1) * (site.walks.indexOf(ground) + 1) * 350),
        ],
        label: !suffix ? site.name : ground.trail,
        x,
        y,
        bounds: { left: x - 320, right: x + 320, top: y - 160, bottom: y + 160 },
      }
    }
    const name = 'Walk ' + site.name
    for (const { x, y, key } of floorCameras(site)) {
      const suffix = key ? '/' + key : ''
      const label = key ? name + ' ' + key.replace('bank-', 'bank ') : name
      const frames = !key ? centers : key.startsWith('bank-') ? banks : edges
      frames.push(view(suffix, label, site.floor, x, y))
    }
    const middle = (site.left + site.right) / 2
    // Keep collision vertices as data so a pixel near either end still
    // resolves to the district's editable floor.
    objects.push({
      ...base,
      id: id + '/floor',
      kind: 'terrain',
      name: site.name + ' floor',
      links: [id],
      hitLine: site.floor.points,
      ...terrain,
      affected,
      x: middle,
      y: Math.round(site.floor.surface(middle)),
    })
    for (const [i, path] of site.walks.entries()) {
      const length = path.right - path.left
      const frames = Math.ceil(length / 640)
      for (let j = 0; j < frames; j++) {
        const x = path.left + Math.round(((j + 0.5) * length) / frames)
        const spot = view('/trail-' + (i + 1) + '-' + (j + 1), path.trail + ' ' + (j + 1), path, x)
        spot.source = origin('walk', site.id, path.trail)
        trails.push(spot)
      }
    }
    const ceiling = site.ceiling?.deck
    objects.push(...platforms(site, base, ceiling && origin('walk', site.id, ceiling.trail)))
    for (const [i, stop] of site.stops.entries()) {
      const { name, kind, x, y, to } = stop
      const links = to ? ['walk/' + to.site.id + '/stop-' + (to.site.stops.indexOf(to) + 1)] : []
      if (stop.climb) links.push(ascentId(stop.climb))
      objects.push({
        ...base,
        id: id + '/stop-' + (i + 1),
        name,
        kind,
        x: Math.round(x),
        y: Math.round(y),
        links,
      })
    }
  }
  const climbs = climbViews(routes, origin)
  return {
    id: 'walk',
    name: 'Walk',
    views: [...centers, ...edges, ...trails, ...climbs.views, ...banks],
    objects: [...objects, ...climbs.objects],
    sample: centers.find((v) => v.walk === 'sunset-lake') ?? centers[0],
    source,
  }
}
