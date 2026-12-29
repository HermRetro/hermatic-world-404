import { join } from 'node:path'
import { existsSync, readdirSync } from 'node:fs'
import { routeHistory } from './walk-imports.mjs'
import { walkArea, walkFrame } from './walk.mjs'
import { changeWalk } from './walk-patch.mjs'
import { references } from './walk-state.mjs'
import { walkSession } from './walk-session.mjs'
import { camera } from './offline.mjs'

// These game modules are optional on checkouts predating the walking map.
// Only a headless test needs them. Never attach storage to a Studio test.
export async function testWalk(item, camera, settings) {
  if (!item.walk) return
  const [routes, walking] = await Promise.all([
    import('../../src/explore/routes.js'),
    import('../../src/explore/walk.js'),
  ])
  const traversal = [...routes.districts.values()].some((site) => site.wheel || site.school)
    ? await import('../../src/explore/traversal.js')
    : undefined
  const rooms = new URL('../../src/explore/inside/rooms.js', import.meta.url)
  if (existsSync(rooms)) {
    const { doors = [] } = await import(rooms)
    for (const door of doors) references(routes).addDoor(door)
  }
  return walkSession(routes, walking, camera, item, settings, traversal)
}

export function trackSources(host) {
  if (host.watch) {
    for (const dir of ['src', 'assets', 'tools/atlas']) {
      const root = join(host.root, dir)
      for (const file of readdirSync(root, { recursive: true, withFileTypes: true }))
        if (file.isFile()) host.watch(join(file.parentPath, file.name))
    }
    host.watch(join(host.root, '404.html'))
  }
}
export function walkPoint(ProjectError, item, x, y) {
  const length = item.knots?.at(-1)[0] ?? ((item.profile?.length ?? 0) + 1) * 160
  const inside = item.profile && x >= item.origin && x <= item.origin + length
  if (!item.walk || (!inside && Math.abs(x - item.x) > 1920) || Math.abs(y) > 3000)
    throw new ProjectError('Choose a nearby walking district, e.g. walk/sunset-lake')
  // The old sheet bounds describe the named view. A free pick is
  // projected through walkFrame at the new center instead.
  return { ...item, bounds: undefined, id: item.scope + '@' + x + ',' + y, x, y }
}
export function inspectWalk(area, item) {
  const lines = []
  if (item.profile) {
    const total = item.parts ? item.knots.length - 2 : item.profile.length
    // Local detail stays short even when a district spans many screens.
    const offset = item.x - item.origin
    const at = (i) => item.knots?.[i][0] ?? i * 160
    let nearest = 1
    for (let i = 2; i <= total; i++)
      if (Math.abs(at(i) - offset) < Math.abs(at(nearest) - offset)) nearest = i
    const start = Math.max(1, Math.min(nearest - 7, total - 15))
    const end = Math.min(start + 15, total)
    const range = start + '–' + end + (total > 16 ? ' of ' + total + ' (move x,y for more)' : '')
    const entries = item.knots
      ? 'local x:y ' +
        item.knots
          .slice(start, end + 1)
          .map((p) => p.join(':'))
          .join(' ')
      : 'every 160px ' + item.profile.slice(start - 1, end)
    lines.push(
      'Terrain from x=' +
        item.origin +
        ' · heights ' +
        range +
        ' · ' +
        entries +
        ' · patch {heights:[[index,value]]}',
    )
    if (item.parts) {
      const { base, end: limit, source } = item.parts
      const ranges = []
      if (base > 1 && start < base) ranges.push('1–' + (base - 1) + ' road')
      if (source && limit > base + 1 && start < limit && base < end)
        ranges.push(base + 1 + '–' + (limit - 1) + ' ' + source)
      lines.push(ranges.length ? 'Editable ' + ranges.join(' · ') : 'Source only')
    }
    const adjusted = item.adjusted?.filter(([i]) => i >= start && i <= end)
    if (adjusted?.length)
      lines.push('Built floor differs at index:y ' + adjusted.map((p) => p.join(':')).join(' '))
  }

  if (item.kind) lines.push(item.kind)
  if (item.links?.length) lines.push('→ ' + item.links.join(' '))
  const dist = (p) => Math.hypot(p.x - item.x, p.y - item.y)
  const near = area.objects.filter(
    (p) =>
      p !== item &&
      p.scope === item.scope &&
      Math.abs(item.x - p.x) < 320 &&
      Math.abs(item.y - p.y) < 160,
  )
  for (const p of near.sort((a, b) => dist(a) - dist(b)))
    lines.push(p.id + ' ' + p.kind + ' ' + p.x + ',' + p.y)
  return lines
}

export async function walkingAtlas(host, prior) {
  const history = prior ?? routeHistory(host)
  const area = await walkArea(host, history)
  if (!area) return
  if (!prior) trackSources(host)
  const ids = new Set([area.id, ...area.views.map((v) => v.id), ...area.objects.map((p) => p.id)])
  return {
    title: 'World 4-04',
    session: testWalk,
    groups: [area],
    handles: ({ at, mode, save }) =>
      !!save ||
      (mode !== 'find' &&
        [at].flat().every((id) => ids.has(id) || id?.startsWith(area.sheet.ref + '/'))),
    open: () => camera(host, 'walk'),
    frame: walkFrame,
    point: (_, item, x, y) => walkPoint(host.ProjectError, item, x, y),
    inspect: (item) => inspectWalk(area, item),
    edit(item, patch) {
      const change = changeWalk(host, item, patch)
      if (history.allows(change.source))
        change.refresh = (accept) => {
          accept(change.source.path, change.source.after)
          return walkingAtlas(host, history)
        }
      return change
    },
  }
}
