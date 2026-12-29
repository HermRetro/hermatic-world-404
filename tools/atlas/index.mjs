import { join } from 'node:path'
import { trackSources, walkPoint, inspectWalk, testWalk } from './walking-atlas.mjs'
import { lands } from '../../src/lands/places.js'
import { leftOf, topOf, tall, wide, size } from '../../src/lands/kit/tiles.js'
import { loadAll, plansOf } from '../lands/read.mjs'
import { open } from '../lands/world.mjs'
import { wiresOf } from '../lands/specs.mjs'
import { changeWalk } from './walk-patch.mjs'
import { camera } from './offline.mjs'
import { localFrame } from './local-frame.mjs'
import { roomAnchor } from './local-camera.mjs'
import { routeHistory } from './walk-imports.mjs'
import { walkArea, walkFrame } from './walk.mjs'
import { otherAreas, roomBounds, voyageBounds } from './areas.mjs'
import { overview } from './overview.mjs'
import { sources } from './sources.mjs'
import { changePoint } from './point.mjs'
import { changeTiles } from './tiles.mjs'
import { moveObject } from './move.mjs'

const around = ({ x, y }, { x: u, y: v }) => Math.abs(x - u) < 320 && Math.abs(y - v) < 160
const contains = ({ left, top, right, bottom }, x, y) => x >= left && x < right && y >= top && y < bottom

function country(loaded) {
  const { def } = loaded
  const { id } = def
  const bounds = lands.find((place) => place.id === id)
  const source = loaded.files && sources(loaded)
  const views = []
  for (const plan of plansOf(def)) {
    const origin = source?.room(plan)
    for (let dy = 0; dy < plan.rows; dy += tall)
      for (let dx = 0; dx < plan.cols; dx += wide) {
        const left = leftOf(plan.col + dx),
          top = topOf(plan.row + dy)
        const cell = [plan.room.at[0] + dx / wide, plan.room.at[1] + dy / tall].join(',')
        const name = plan.room.name ? plan.room.name + (dx || dy ? ' ' + cell : '') : cell
        views.push({
          id: id + '/' + cell,
          name,
          x: left + 320,
          y: top + 160,
          bounds: { left, top, right: left + 640, bottom: top + 320 },
          hasGrid: true,
          tile: [size, size],
          plan,
          dx,
          dy,
          ...origin,
        })
      }
  }
  views.sort((a, b) => a.y - b.y || a.x - b.x)
  const objects = open(def).land.things.map((it) => ({
    id: it.id,
    aliases: [it.name],
    // Moving parts and pipes can be placed by their startup code. Their
    // uninitialized home coordinates are often 0,0, far from this land.
    x: Math.round(it.x ?? it.homeX),
    y: Math.round(it.y ?? it.homeY),
    unplaced: (!it.x && !it.y && !contains(bounds, 0, 0)) || undefined,
    ...source?.thing(it),
    thing: it,
  }))
  for (const object of objects) {
    if (!object.placement) continue
    const [col, row] = object.placement.square
    const cell = Math.floor(col / wide) + ',' + Math.floor(row / tall)
    const view = views.find((v) => v.id === id + '/' + cell)
    if (view && contains(view.bounds, object.x, object.y)) object.placement.view = view
    else object.placement = undefined
  }
  const population = (v) => objects.filter((p) => around(v, p)).length
  const sample = views.reduce((a, b) => (population(a) >= population(b) ? a : b))
  return {
    id,
    def,
    loaded,
    bounds,
    sample,
    name: bounds.name,
    tint: bounds.tint,
    views,
    objects,
    source: 'src/lands/' + id + '/index.js',
  }
}

// The simulation needs the same targets but no source ASTs, room text,
// file ranges or tile edits. Read the game's already imported definitions.
async function simulationRegions() {
  const { landPack } = await import('../../src/stream/rules.js')
  return lands.flatMap(({ id }) => {
    const def = landPack(id)?.default
    return def ? [country({ def })] : []
  })
}

export async function atlas(host) {
  const { ProjectError } = host
  // The browser uses art and scene modules outside Node's import graph.
  host.track?.(join(host.root, 'src/trails/design.json'))
  if (!host.testing) trackSources(host)
  const regions = host.testing ? await simulationRegions() : (await loadAll()).map(country)
  for (const area of regions)
    for (const view of area.views) if (view.literal) host.track?.(view.literal.file.file)
  const other = otherAreas()
  const history = routeHistory(host)
  const walking = await walkArea(host, history)
  if (walking) other.push(walking)
  const groups = [...regions, ...other]
  const areaOf = (item) => groups.find((a) => a.id === item.group)
  function screen(item) {
    return item.plan
      ? item
      : areaOf(item).views.find((v) => v.plan && contains(v.bounds, item.x, item.y))
  }
  return {
    title: 'World 4-04',
    async session(item, camera, settings) {
      if (item.walk) return testWalk(item, camera, settings)
      const { roadSession } = await import('./road-session.mjs')
      return roadSession(item, camera, settings)
    },
    start: walking?.sample?.id ?? 'spawn',
    sharedPlane: true,
    groups,
    async imageInputs() {
      // Register the offline desk and its imports before deciding which
      // pictures can be reused. Live text queries keep the small index.
      await import('../lands/shoot.mjs')
      return (file) => (walking && file.startsWith('src/explore/') ? walking.id : undefined)
    },
    overview: () => overview(regions, other),
    open: () => camera(host, 'all'),
    frame(item) {
      if (item.walk) return walkFrame(item)
      const { group, x, y, zone, place, floor, panorama, local } = item
      if (!zone && !floor) return { group, x, y, width: 640, height: 320 }
      return { group, x, y, zone, place, floor, panorama, local }
    },
    studioFrame(item) {
      if (item.floor || item.zone) return localFrame(this.frame(item))
    },
    point(area, item, x, y) {
      if (area.id === 'walk') return walkPoint(ProjectError, item, x, y)
      if (area.id === 'inside') {
        if (!item.floor) throw new ProjectError('Choose an interior floor by name or ID')
        if (Math.abs(x) > 2000 || Math.abs(y) > 2000) throw new ProjectError('Outside the interior')
        const bounds = roomBounds(item.place, x, roomAnchor(y))
        return { ...item, id: 'inside/' + item.floor + '@' + x + ',' + y, x, y, local: true, bounds }
      }
      if (area.id === 'voyage') {
        if (!item.zone || x < 0 || x > 1440)
          throw new ProjectError('Choose a voyage region and x in 0–1440')
        const bounds = voyageBounds(item.zone, x)
        return { ...item, id: 'voyage/' + item.zone + '@' + x, x, y, panorama: false, bounds }
      }
      if (Math.abs(x) > 20000 || Math.abs(y) > 8000) throw new ProjectError('Outside World 4-04')
      const room = area.views.find((v) => v.bounds && contains(v.bounds, x, y))
      return {
        group: area.id,
        id: area.id + '@' + x + ',' + y,
        x,
        y,
        source: room?.source ?? area.source,
      }
    },
    inspect(item) {
      const lines = []
      const here = !item.unplaced && screen(item)
      if (here) {
        lines.push(here.id + (here.literal ? ' · editable tiles' : ' · source only'))
        const near = areaOf(item).views.filter(
          (v) => Math.abs(v.x - here.x) / 640 + Math.abs(v.y - here.y) / 320 === 1,
        )
        const direction = (v) => (v.y < here.y ? '↑' : v.y > here.y ? '↓' : v.x < here.x ? '←' : '→')
        if (near.length) lines.push(near.map((v) => direction(v) + v.id).join(' '))
      }
      if (item.walk) return inspectWalk(areaOf(item), item)
      if (item.kind) lines.push(item.kind)
      if (item.placement) {
        const [col, row] = item.placement.square
        lines.push('Tile ' + (col % wide) + ',' + (row % tall) + ' · move {by:[dx,dy]}')
      }
      if (item.definition) lines.push('Defined ' + item.definition)
      if (item.editable)
        lines.push('camp ' + item.camp + ' · editable ' + (item.editable.join(',') || 'none'))
      if (item.links?.length) lines.push('→ ' + item.links.join(' '))
      if (item.requires?.length) lines.push('Needs ' + item.requires)
      if (item.unlock) lines.push('Unlocks ' + item.unlock)
      if (item.outside !== undefined) lines.push('Exit at road x=' + item.outside)
      if (item.thing) {
        const { sets, waits } = wiresOf(item.thing)
        if (sets.length) lines.push('Sets ' + sets)
        if (waits.length) lines.push('Waits ' + waits)
      }
      if (item.unplaced) return lines
      const distance = (p) => Math.hypot(item.x - p.x, item.y - p.y)
      const pool =
        item.group === 'paths' || item.group === 'road'
          ? [...other[0].objects, ...other[1].objects]
          : (areaOf(item).objects ?? [])
      const visible = pool.filter(
        (p) =>
          !p.unplaced &&
          p !== item &&
          p.walk === item.walk &&
          p.zone === item.zone &&
          p.place === item.place &&
          (item.panorama || around(item, p)),
      )
      for (const p of visible.sort((a, b) => distance(a) - distance(b)))
        lines.push(p.id + ' ' + p.kind + ' ' + Math.round(p.x) + ',' + Math.round(p.y))
      return lines
    },
    grid(item) {
      const view = screen(item)
      if (!view) throw new ProjectError('Pick a land room for a grid')
      const { plan, dx, dy } = view
      return [
        view.id +
          (view.literal ? ' · tiles' : ' · source only') +
          ' · 16px from ' +
          view.bounds.left +
          ',' +
          view.bounds.top,
        '   0123456789012345678901234567890123456789',
        ...plan.map
          .slice(dy, dy + tall)
          .map((row, i) => String(i).padStart(2) + ' ' + row.slice(dx, dx + wide)),
      ].join('\n')
    },
    locate(areas) {
      return areas[0] ?? other[0]
    },
    edit(item, patch) {
      const area = areaOf(item)
      if (area.id === 'walk') {
        const change = changeWalk(host, item, patch)
        if (history.allows(change.source))
          change.refresh = async (accept) => {
            accept(change.source.path, change.source.after)
            const i = other.indexOf(area)
            groups[regions.length + i] = other[i] = await walkArea(host, history)
            return this
          }
        return change
      }
      if (area.id === 'road' && item.kind === 'point') {
        const change = changePoint(host, item, patch)
        return {
          ...change,
          refresh: async (accept) => {
            const updated = await change.refresh(accept)
            for (const next of updated) {
              const i = other.findIndex((g) => g.id === next.id)
              groups[regions.length + i] = other[i] = next
            }
            return this
          },
        }
      }
      const change = Object.hasOwn(patch, 'by')
        ? moveObject(host, area, item, patch)
        : changeTiles(host, area, item, patch)
      return {
        ...change,
        refresh: (accept) => {
          const i = regions.indexOf(area)
          regions[i] = groups[i] = country(change.refresh(accept))
          return this
        },
      }
    },
  }
}
