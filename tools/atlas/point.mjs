import { join } from 'node:path'
import { mapStore } from '../agent.mjs'
import { compile } from '../../editor/model.js'
import { limit } from '@hermretro/hermatic-engine/editor/server'

// A point edit goes through the editor compiler and its existing revision
// check. The agent only sends the fields that change.
export function changePoint({ root, ProjectError }, item, patch) {
  const store = mapStore(join(root, 'src/trails/design.json'))
  const { document, revision } = store.read()
  if (!Object.keys(patch).length || Object.keys(patch).some((k) => k !== 'camp' && k !== 'y'))
    throw new ProjectError('A road point takes y or camp')
  document.points[item.id] = { ...document.points[item.id], ...patch }
  if (Buffer.byteLength(JSON.stringify(document, null, 2) + '\n') > limit)
    throw new ProjectError('Map too large')
  try {
    compile(document)
  } catch (error) {
    throw new ProjectError(error.message)
  }
  return { revision, draft: { document }, save: () => store.replace({ document, revision }) }
}
