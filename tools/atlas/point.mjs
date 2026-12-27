import { join } from 'node:path'
import { Worker } from 'node:worker_threads'
import { mapStore } from '../agent.mjs'
import { compile } from '../../editor/model.js'
import { limit } from '@hermretro/hermatic-engine/editor/server'

function freshRoad() {
  const worker = new Worker(new URL('./road-index.mjs', import.meta.url), { execArgv: [] })
  return new Promise((resolve, reject) => {
    worker.once('message', resolve)
    worker.once('error', reject)
    worker.once('exit', () => reject(Error('The road index stopped before returning its views')))
  })
}

// A point edit goes through the editor compiler and its existing revision
// check. The agent only sends the fields that change.
export function changePoint({ root, ProjectError }, item, patch) {
  const file = join(root, 'src/trails/design.json')
  const store = mapStore(file)
  const { document, revision } = store.read()
  if (!Object.keys(patch).length || Object.keys(patch).some((k) => k !== 'camp' && k !== 'y'))
    throw new ProjectError('A road point takes y or camp')
  const fields = () =>
    Object.fromEntries(Object.keys(patch).map((key) => [key, document.points[item.id]?.[key] ?? null]))
  const before = fields()
  const point = { ...document.points[item.id], ...patch }
  for (const key of Object.keys(patch)) if (point[key] === null) delete point[key]
  if (Object.keys(point).length) document.points[item.id] = point
  else delete document.points[item.id]
  if (Buffer.byteLength(JSON.stringify(document, null, 2) + '\n') > limit)
    throw new ProjectError('Map too large')
  let updated
  try {
    updated = compile(document).byKey.get(item.id)
  } catch (error) {
    throw new ProjectError(error.message)
  }
  return {
    revision,
    draft: { document },
    retain: (frame) => !!frame.walk,
    reverse: { patch: before, before, after: fields() },
    save: () => store.replace({ document, revision }),
    refresh: (accept) => {
      accept(file, JSON.stringify(document, null, 2) + '\n')
      // Camps change the point's status, never the terrain. Only a new
      // elevation needs fresh positions for scenery anchored to this road.
      if (updated.y === item.y) {
        item.camp = !!updated.camp
        return []
      }
      return freshRoad()
    },
  }
}
