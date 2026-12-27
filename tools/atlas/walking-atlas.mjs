import { join } from 'node:path'
import { readdirSync } from 'node:fs'
import { walkArea } from './walk.mjs'
import { changeWalk, walkPreview } from './walk-patch.mjs'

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
  if (!item.walk || Math.abs(x - item.x) > 1920 || Math.abs(y) > 3000)
    throw new ProjectError('Choose a nearby walking district, e.g. walk/sunset-lake')
  return { ...item, id: item.scope + '@' + x + ',' + y, x, y }
}
export function inspectWalk(area, item) {
  const lines = []
  if (item.profile)
    lines.push(
      'Terrain from x=' +
        item.origin +
        ' every 160px · heights 1–11: ' +
        item.profile +
        ' · patch {heights:[[index,value]]}',
    )

  if (item.kind) lines.push(item.kind)
  if (item.links?.length) lines.push('→ ' + item.links.join(' '))
  const dist = (p) => Math.hypot(p.x - item.x, p.y - item.y)
  const near = area.objects.filter(
    (p) =>
      p !== item && p.walk === item.walk && Math.abs(item.x - p.x) < 320 && Math.abs(item.y - p.y) < 160,
  )
  for (const p of near.sort((a, b) => dist(a) - dist(b)))
    lines.push(p.id + ' ' + p.kind + ' ' + p.x + ',' + p.y)
  return lines
}

export async function walkingAtlas(host, revision = 0) {
  const area = await walkArea(host, revision)
  if (!area) return
  if (!revision) trackSources(host)
  const ids = new Set([area.id, ...area.views.map((v) => v.id), ...area.objects.map((p) => p.id)])
  return {
    title: 'World 4-04',
    groups: [area],
    handles: ({ at, mode, save }) =>
      !!save ||
      (mode !== 'find' &&
        [at].flat().every((id) => ids.has(id) || id?.startsWith(area.sheet.ref + '/'))),
    async open() {
      const { studio } = await import('../lands/shoot.mjs')
      return studio({
        entry: '../tools/atlas/walk-only.mjs',
        preview: true,
        plugins: [walkPreview],
        viewport: { width: 640, height: 320 },
        bare: true,
      })
    },
    frame: ({ walk, x, y, group }) => ({ walk, x, y, group }),
    point: (_, item, x, y) => walkPoint(host.ProjectError, item, x, y),
    inspect: (item) => inspectWalk(area, item),
    edit(item, patch) {
      const change = changeWalk(host, item, patch)
      // Node holds imported modules until the owning Atlas worker closes.
      // Periodically rebuild rather than retaining unbounded route graphs.
      if (revision < 12)
        change.refresh = (accept) => {
          accept(change.source.path, change.source.after)
          return walkingAtlas(host, revision + 1)
        }
      return change
    },
  }
}
