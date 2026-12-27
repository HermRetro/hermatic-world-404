import {
  span,
  left,
  right,
  regions,
  paths,
  ledges,
  floorAt,
  spawnX,
  start as beginning,
} from '../../src/trails/atlas.js'
import { canShape } from '../../editor/model.js'
import { sites } from '../../src/trails/districts/play.js'
import { marks, objects as fixtures, vines } from '../../src/trails/regions/lantern-hollow.js'
import { places } from '../../src/interiors/places.js'
import { localBounds, roomCenter, voyageCenter } from './local-camera.mjs'
import { sanctuaries } from '../../src/nature/secrets.js'
import { markers, routes, width } from '../../src/frontier/routes.js'
import { studyStart } from '../agent/frontier.mjs'
import between from '../../src/lands/between/index.js'
import { outside } from '../lands/world.mjs'
import { plansOf } from '../lands/read.mjs'
import { leftOf, topOf } from '../../src/lands/kit/tiles.js'

function road() {
  const source = 'src/trails/design.json'
  const views = []
  for (const region of regions) {
    const start = region.start * span,
      width = region.profile.length * span
    const n = Math.ceil(width / 640)
    for (let i = 0; i < n; i++) {
      const x = Math.round(start + (width * (i + 0.5)) / n)
      const part = i === 0 ? '' : ' ' + (i + 1)
      views.push({
        id: region.id + (i ? '/' + (i + 1) : ''),
        name: region.name + part,
        x,
        y: floorAt(x) - 72,
        source: 'src/trails/regions/' + region.id + '.js',
      })
    }
  }
  const objects = ledges.map((p) => ({
    id: p.key,
    x: p.x,
    y: p.y,
    kind: 'point',
    source,
    camp: !!p.camp,
    editable: [canShape(p, { paths }) && 'y', !p.trail && p !== beginning && !p.flag && 'camp'].filter(
      Boolean,
    ),
    links: p.door == null ? [] : [ledges[p.door].key],
  }))
  for (const { id, label, trail, x, requires } of sites)
    objects.push({
      id,
      name: label,
      kind: 'errand',
      x,
      y: floorAt(x, trail),
      source: 'src/trails/districts/play.js',
      requires,
    })
  const things = outside().lands.get('road').things
  const names = new Map()
  for (const it of things) names.set(it.id, (names.get(it.id) ?? 0) + 1)
  for (const it of things) {
    const id = names.get(it.id) > 1 ? it.id + '@' + it.homeX + ',' + it.homeY : it.id
    objects.push({
      id,
      aliases: [it.id],
      kind: 'prop',
      x: it.x ?? it.homeX,
      y: it.y ?? it.homeY,
      source: 'src/lands/road/index.js',
    })
  }
  objects.push({
    id: 'spawn',
    kind: 'start',
    x: spawnX,
    y: floorAt(spawnX),
    source: 'src/trails/atlas.js',
  })
  return {
    id: 'road',
    name: 'Old road',
    views,
    objects,
    source,
    bounds: { left, right, top: -1000, bottom: 920 },
  }
}

function pathsAndHollows() {
  const source = 'src/trails/regions/lantern-hollow.js'
  const views = []
  for (const { name, id, left, right, top, bottom } of marks) {
    const count = id === 'hollow:basin' ? 2 : 1
    for (let n = 0; n < count; n++) {
      const x = id === 'hollow:east' ? 900 : Math.round(left + ((n + 0.5) * (right - left)) / count)
      const key = id === 'hollow:crossing' ? 'lantern-hollow' : id
      views.push({
        id: key + (n ? '/2' : ''),
        aliases: [id],
        name: name + (n ? ' 2' : ''),
        x,
        y: Math.round((top + bottom) / 2),
        source,
      })
    }
  }
  const objects = fixtures.map(({ id, kind, left, right, top, bottom }) => ({
    id: id ?? 'hollow:' + kind,
    kind,
    x: (left + right) / 2,
    y: (top + bottom) / 2,
    source,
  }))
  for (const { id, kind, x, top, bottom } of vines)
    objects.push({
      id,
      kind,
      x,
      y: (top.y + bottom.y) / 2,
      source,
      links: [top.ground.key, bottom.ground.key].filter(Boolean),
    })
  for (const [name, route] of paths) {
    if (!name) continue
    const first = route[0].x,
      last = route.at(-1).x
    const count = Math.ceil((last - first + 110) / 640)
    for (let i = 0; i < count; i++) {
      const x = Math.round(first - 55 + ((last - first + 110) * (i + 0.5)) / count)
      views.push({
        id: route[0].key.split(':')[0] + (i ? '/' + (i + 1) : ''),
        name: name + (i ? ' ' + (i + 1) : ''),
        x,
        y: floorAt(x, name) - 56,
        source: 'src/trails/regions/' + regions[route[0].region].id + '.js',
      })
    }
  }
  for (const plan of plansOf(between)) {
    for (let r = 0; r < plan.rows; r += 20) {
      const cell = [plan.room.at[0], plan.room.at[1] + r / 20].join(',')
      views.push({
        id: 'between/' + cell,
        name: 'Hollow ' + cell,
        x: leftOf(plan.col) + 320,
        y: topOf(plan.row + r) + 160,
        source: 'src/lands/between/rooms.js',
      })
    }
  }
  return { id: 'paths', name: 'Trails & hollows', views, objects, source }
}

const buildings = [...places, ...sanctuaries]

// Keep pixel queries in the same coordinate system as the paused painter.
// A room camera stops at the building's edges and a voyage keeps its horizon.
export function roomBounds(id, x, lastFloor) {
  const place = buildings.find((p) => p.id === id)
  return localBounds(roomCenter(place, x, lastFloor))
}

export function voyageBounds(id, x) {
  const { hero } = studyStart(id, x)
  return localBounds(voyageCenter(hero.x))
}

function indoors() {
  const views = [],
    objects = []
  for (const place of buildings) {
    const source = place.kind ? 'src/nature/secrets.js' : 'src/interiors/places.js'
    for (const [i, part] of [...place.devices, ...place.doors].entries()) {
      const { floor, x, label, needs, unlock, outside } = part
      objects.push({
        id: 'inside/' + floor.id + '/' + i,
        name: label,
        place: place.id,
        scope: place.id,
        floor: floor.id,
        kind: outside === undefined ? 'device' : 'exit',
        x,
        y: floor.y,
        bounds: roomBounds(place.id, x, floor.y),
        source,
        requires: needs,
        unlock,
        outside,
      })
    }
    for (const floor of place.floors) {
      const x = Math.round((floor.left + floor.right) / 2)
      const links = place.links
        .filter((l) => l.top === floor || l.bottom === floor)
        .map((l) => 'inside/' + (l.top === floor ? l.bottom.id : l.top.id))
      views.push({
        id: 'inside/' + floor.id,
        name: floor.name,
        aliases: [floor.id],
        place: place.id,
        scope: place.id,
        floor: floor.id,
        x,
        y: floor.y,
        bounds: roomBounds(place.id, x, floor.y),
        links,
        source,
      })
    }
  }
  return { id: 'inside', name: 'Interiors', views, objects }
}

function voyage() {
  const source = 'src/frontier/routes.js'
  const views = routes.map(({ id, name }) => ({
    id: 'voyage/' + id,
    aliases: [id],
    name,
    zone: id,
    scope: id,
    x: width / 2,
    y: 160,
    bounds: { left: 0, top: 0, right: width, bottom: 320 },
    panorama: true,
    source,
  }))
  const objects = routes.flatMap((zone) =>
    markers(zone).map(({ x, kind }, i) => ({
      id: 'voyage/' + zone.id + '/' + i,
      zone: zone.id,
      scope: zone.id,
      kind,
      x,
      y: zone.ground(x),
      bounds: voyageBounds(zone.id, x),
      source,
    })),
  )
  return { id: 'voyage', name: 'Voyage', views, objects }
}

export function otherAreas() {
  const main = road(),
    branches = pathsAndHollows()
  const views = [...main.views, ...branches.views]
  for (const v of views) {
    const x = Math.round(v.x),
      y = Math.round(v.y)
    v.bounds = { left: x - 320, top: y - 160, right: x + 320, bottom: y + 160 }
  }
  for (const p of [...main.objects, ...branches.objects]) {
    const distance = (v) => Math.hypot(v.x - p.x, v.y - p.y)
    const nearby = views.filter((v) => Math.abs(v.x - p.x) < 318 && Math.abs(v.y - p.y) < 158)
    p.roomId = nearby.sort((a, b) => distance(a) - distance(b))[0]?.id
  }
  return [main, branches, indoors(), voyage()]
}
