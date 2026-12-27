import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

// The walking map has its own coordinate space. Rows can overlap in both
// axes, so the district is always part of the address.
export async function walkArea({ root, track }) {
  const source = 'src/explore/routes.js'
  const file = join(root, source)
  if (!existsSync(file)) return
  track?.(file)
  const { districts } = await import(pathToFileURL(file))
  const lines = readFileSync(file, 'utf8').split('\n')
  function origin(call, id, trail) {
    const at = lines.findIndex(
      (line) => line.includes(call + "('" + id + "'") && (!trail || line.includes("'" + trail + "'")),
    )
    return at < 0 ? source : source + ':' + (at + 1)
  }

  const centers = [],
    edges = [],
    trails = [],
    objects = []
  for (const site of districts.values()) {
    const id = 'walk/' + site.id
    const base = { walk: site.id, scope: id, source: origin('district', site.id) }
    function view(suffix, name, ground, x) {
      const y = Math.round(ground.surface(x)) - 64
      return {
        ...base,
        id: id + suffix,
        name,
        x,
        y,
        bounds: { left: x - 320, right: x + 320, top: y - 160, bottom: y + 160 },
      }
    }
    const name = 'Walk ' + site.name
    centers.push(view('', name, site.floor, (site.left + site.right) / 2))
    edges.push(
      view('/west', name + ' west', site.floor, site.left + 320),
      view('/east', name + ' east', site.floor, site.right - 320),
    )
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
    for (const [i, stop] of site.stops.entries()) {
      const { name, kind, x, y, to } = stop
      objects.push({
        ...base,
        id: id + '/stop-' + (i + 1),
        name,
        kind,
        x: Math.round(x),
        y: Math.round(y),
        links: to ? ['walk/' + to.site.id + '/stop-' + (to.site.stops.indexOf(to) + 1)] : [],
      })
    }
  }
  return {
    id: 'walk',
    name: 'Walk',
    views: [...centers, ...edges, ...trails],
    objects,
    sample: centers.find((v) => v.walk === 'sunset-lake') ?? centers[0],
    source,
  }
}
